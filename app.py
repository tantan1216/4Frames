"""Flask backend for the web photo booth.

Run locally with:
    python app.py

The app intentionally keeps state in the browser.  Only finished JPEG strips,
individual photos and optional session videos are written to ``outputs/``.
"""

from __future__ import annotations

import logging
import os
import re
import time
import uuid
from pathlib import Path

from flask import (
    Flask,
    jsonify,
    render_template,
    request,
    send_from_directory,
    url_for,
)
from werkzeug.exceptions import RequestEntityTooLarge
from werkzeug.utils import secure_filename

from image_processing import (
    FILTERS,
    TEMPLATES,
    VIBES,
    decode_data_url,
    render_strip,
)

BASE_DIR = Path(__file__).resolve().parent
OUTPUT_DIR = BASE_DIR / "outputs"
UPLOAD_DIR = BASE_DIR / "uploads"
STATIC_DIR = BASE_DIR / "static"

for directory in (OUTPUT_DIR, UPLOAD_DIR, STATIC_DIR / "videos"):
    directory.mkdir(parents=True, exist_ok=True)

MAX_VIDEO_BYTES = 90 * 1024 * 1024
OUTPUT_NAME_RE = re.compile(r"^(?:strip|photo|session)_[A-Za-z0-9_-]+\.(?:jpg|jpeg|webm|mp4)$", re.IGNORECASE)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(levelname)-8s  %(message)s",
)
logger = logging.getLogger("photo-booth")

app = Flask(__name__)
app.config.update(
    MAX_CONTENT_LENGTH=120 * 1024 * 1024,
    JSON_SORT_KEYS=False,
)


def cleanup_old_outputs(max_age_hours: int = 24) -> None:
    """Remove stale generated files so a local demo does not grow forever."""
    cutoff = time.time() - max_age_hours * 3600
    for path in OUTPUT_DIR.iterdir():
        if not path.is_file():
            continue
        try:
            if path.stat().st_mtime < cutoff:
                path.unlink()
        except OSError:
            logger.warning("Could not clean up %s", path)


def _bool(value, default: bool = False) -> bool:
    if isinstance(value, bool):
        return value
    if isinstance(value, (int, float)):
        return bool(value)
    if isinstance(value, str):
        return value.strip().lower() in {"1", "true", "yes", "on"}
    return default


def _int(value, default: int, low: int, high: int) -> int:
    try:
        parsed = int(value)
    except (TypeError, ValueError):
        parsed = default
    return max(low, min(high, parsed))


def _clean_text(value, limit: int) -> str:
    if not isinstance(value, str):
        return ""
    cleaned = "".join(ch for ch in value if ch.isprintable()).strip()
    return cleaned[:limit]


def _output_url(filename: str, download: bool = False) -> str:
    endpoint = "download_output" if download else "serve_output"
    return url_for(endpoint, filename=filename)


@app.after_request
def add_security_headers(response):
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("Referrer-Policy", "same-origin")
    response.headers.setdefault("X-Frame-Options", "SAMEORIGIN")
    if request.path.startswith("/api/"):
        response.headers.setdefault("Cache-Control", "no-store")
    return response


@app.get("/")
def index():
    return render_template("index.html", filters=FILTERS)


@app.get("/health")
def health():
    return jsonify(status="ok", app="photo-booth")


@app.post("/api/render")
def api_render():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify(success=False, error="Expected a JSON request body."), 400

    photos = payload.get("photos")
    if not isinstance(photos, list) or len(photos) != 4:
        return jsonify(success=False, error="Exactly 4 photos are required to build a strip."), 400

    decoded = []
    for index, data_url in enumerate(photos, start=1):
        try:
            decoded.append(decode_data_url(data_url))
        except ValueError as exc:
            return jsonify(success=False, error=f"Photo {index}: {exc}"), 400
        except Exception:
            logger.exception("Unexpected image decoding error")
            return jsonify(success=False, error=f"Photo {index} could not be read."), 400

    template = payload.get("template", "classic")
    vibe = payload.get("vibe", "coquette")
    filter_name = payload.get("filter", "normal")

    template = template if template in TEMPLATES else "classic"
    vibe = vibe if vibe in VIBES else "coquette"
    filter_name = filter_name if filter_name in FILTERS else "normal"

    options = payload.get("options") if isinstance(payload.get("options"), dict) else {}
    orientation = payload.get("orientation", options.get("orientation", "vertical"))
    orientation = orientation if orientation in {"vertical", "grid"} else "vertical"
    background = options.get("background", "#F7EDE2")
    border = options.get("border", "#6A4E42")
    if not isinstance(background, str) or not re.fullmatch(r"#[0-9a-fA-F]{6}", background):
        background = "#F7EDE2"
    if not isinstance(border, str) or not re.fullmatch(r"#[0-9a-fA-F]{6}", border):
        border = "#6A4E42"

    settings = {
        "filter_name": filter_name,
        "filter_intensity": _int(payload.get("filterIntensity"), 100, 0, 100),
        "template": template,
        "vibe": vibe,
        "background": background,
        "border": border,
        "spacing": _int(options.get("spacing"), 20, 0, 60),
        "photo_scale": _int(options.get("photoScale"), 100, 60, 100),
        "orientation": orientation,
        "show_date": _bool(options.get("showDate"), True),
        "date_text": _clean_text(options.get("dateText", ""), 40),
        "caption": _clean_text(options.get("caption", ""), 72),
        "decoration": _bool(options.get("decoration"), True),
        "show_header": _bool(options.get("showHeader"), True),
    }

    job_id = uuid.uuid4().hex[:12]
    try:
        result = render_strip(decoded, output_dir=OUTPUT_DIR, job_id=job_id, **settings)
    except ValueError as exc:
        return jsonify(success=False, error=str(exc)), 400
    except Exception:
        logger.exception("Strip rendering failed")
        return jsonify(success=False, error="The photo strip could not be rendered. Please try again."), 500

    strip_filename = result["strip_filename"]
    photo_filenames = result["photo_filenames"]

    return jsonify(
        success=True,
        id=job_id,
        width=result["width"],
        height=result["height"],
        strip={
            "filename": strip_filename,
            "url": _output_url(strip_filename),
            "downloadUrl": _output_url(strip_filename, download=True),
        },
        photos=[
            {
                "filename": filename,
                "url": _output_url(filename),
                "downloadUrl": _output_url(filename, download=True),
            }
            for filename in photo_filenames
        ],
    )


@app.post("/api/video")
def api_video():
    uploaded = request.files.get("video")
    if uploaded is None or not uploaded.filename:
        return jsonify(success=False, error="No video file was received."), 400

    original_name = secure_filename(uploaded.filename)
    content_type = (uploaded.mimetype or request.content_type or "").split(";")[0].lower()
    extension = Path(original_name).suffix.lower()
    if content_type not in {"video/webm", "video/mp4"} and extension not in {".webm", ".mp4"}:
        return jsonify(success=False, error="Only WebM or MP4 recordings are accepted."), 400
    extension = ".mp4" if content_type == "video/mp4" or extension == ".mp4" else ".webm"

    filename = f"session_{uuid.uuid4().hex[:12]}{extension}"
    destination = OUTPUT_DIR / filename
    try:
        uploaded.save(destination)
    except OSError:
        logger.exception("Could not save recording")
        return jsonify(success=False, error="The recording could not be saved on the server."), 500

    if not destination.exists() or destination.stat().st_size == 0:
        destination.unlink(missing_ok=True)
        return jsonify(success=False, error="The recording was empty."), 400
    if destination.stat().st_size > MAX_VIDEO_BYTES:
        destination.unlink(missing_ok=True)
        return jsonify(success=False, error="The recording is too large (90 MB maximum)."), 400

    return jsonify(
        success=True,
        filename=filename,
        url=_output_url(filename),
        downloadUrl=_output_url(filename, download=True),
        size=destination.stat().st_size,
    )


@app.get("/media/<path:filename>")
def serve_output(filename: str):
    if not OUTPUT_NAME_RE.fullmatch(filename):
        return jsonify(success=False, error="File not found."), 404
    return send_from_directory(OUTPUT_DIR, filename, as_attachment=False, max_age=3600)


@app.get("/download/<path:filename>")
def download_output(filename: str):
    if not OUTPUT_NAME_RE.fullmatch(filename):
        return jsonify(success=False, error="File not found."), 404
    response = send_from_directory(OUTPUT_DIR, filename, as_attachment=True, max_age=0)
    response.headers["Cache-Control"] = "no-store"
    return response


@app.errorhandler(RequestEntityTooLarge)
def handle_large_request(_error):
    if request.path.startswith("/api/"):
        return jsonify(success=False, error="The upload is too large. Please record a shorter video."), 413
    return "Upload too large", 413


@app.errorhandler(404)
def handle_not_found(_error):
    if request.path.startswith("/api/") or request.path.startswith("/media/"):
        return jsonify(success=False, error="Not found."), 404
    return render_template("index.html", filters=FILTERS), 404


@app.errorhandler(500)
def handle_server_error(_error):
    if request.path.startswith("/api/"):
        return jsonify(success=False, error="An unexpected server error occurred."), 500
    return "Unexpected server error", 500


if __name__ == "__main__":
    cleanup_old_outputs()
    port = int(os.environ.get("PORT", "5000"))
    debug = os.environ.get("FLASK_DEBUG", "0") == "1"
    logger.info("Photo booth running at http://localhost:%s", port)
    app.run(host="0.0.0.0", port=port, debug=debug)
