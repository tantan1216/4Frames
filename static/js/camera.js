/* =========================================================
   Four Frames — camera, capture, customization & recording
   ========================================================= */

(() => {
  "use strict";

  /* -------------------------------------------------------
     Configuration
     ------------------------------------------------------- */

  const FILTERS = [
    {
      id: "normal",
      name: "Normal",
      css: "none",
      swatch: "linear-gradient(135deg, #f1ddcf 0%, #b58e7b 54%, #7f6257 100%)",
    },
    {
      id: "vintage",
      name: "Vintage",
      css: "sepia(0.38) contrast(0.93) saturate(0.82) brightness(1.04)",
      swatch: "linear-gradient(135deg, #d7b083 0%, #a97b52 55%, #5d4434 100%)",
    },
    {
      id: "black_white",
      name: "B & W",
      css: "grayscale(1) contrast(1.16) brightness(1.03)",
      swatch: "linear-gradient(135deg, #f7f4ef 0%, #9e9994 50%, #2f2d2c 100%)",
    },
    {
      id: "sepia",
      name: "Sepia",
      css: "sepia(0.86) contrast(1.06) brightness(1.03)",
      swatch: "linear-gradient(135deg, #f1dbb4 0%, #c49a68 53%, #7e5837 100%)",
    },
    {
      id: "warm",
      name: "Warm",
      css: "sepia(0.12) saturate(1.2) contrast(1.05) brightness(1.04)",
      swatch: "linear-gradient(135deg, #ffe0af 0%, #f2a177 52%, #c65b59 100%)",
    },
    {
      id: "cool",
      name: "Cool",
      css: "saturate(1.04) hue-rotate(7deg) brightness(1.02)",
      swatch: "linear-gradient(135deg, #d9f0ed 0%, #87b6c8 52%, #4b6f9d 100%)",
    },
    {
      id: "retro",
      name: "Retro",
      css: "sepia(0.22) saturate(0.8) contrast(0.93) hue-rotate(-8deg)",
      swatch: "linear-gradient(135deg, #f0c278 0%, #d8784e 50%, #3c776d 100%)",
    },
    {
      id: "film_grain",
      name: "Film Grain",
      css: "contrast(1.09) saturate(0.9)",
      swatch: "radial-gradient(circle at 30% 30%, #e4d6c6 0 8%, transparent 9%), repeating-radial-gradient(circle at 60% 40%, #b9a797 0 1px, #6f6259 1px 3px)",
    },
    {
      id: "soft_glow",
      name: "Soft Glow",
      css: "brightness(1.08) contrast(0.95) saturate(1.06)",
      swatch: "radial-gradient(circle at 30% 25%, #fffdf5 0%, #f7dfdb 40%, #d8acb2 100%)",
    },
    {
      id: "dreamy",
      name: "Dreamy",
      css: "brightness(1.06) saturate(0.9) sepia(0.12) hue-rotate(8deg)",
      swatch: "linear-gradient(135deg, #f6e8ff 0%, #e4b9dc 50%, #a888c8 100%)",
    },
    {
      id: "contrast",
      name: "Contrast",
      css: "contrast(1.28) saturate(1.08)",
      swatch: "linear-gradient(135deg, #fffdf6 0%, #8d8984 42%, #171515 100%)",
    },
    {
      id: "faded",
      name: "Faded",
      css: "contrast(0.82) saturate(0.68) brightness(1.1)",
      swatch: "linear-gradient(135deg, #f8f0e3 0%, #ddc6c2 52%, #b6aabc 100%)",
    },
  ];

  const FILTER_MAP = Object.fromEntries(FILTERS.map((filter) => [filter.id, filter]));

  const VIBES = [
    {
      id: "coquette",
      name: "Coquette",
      tag: "bows & blush",
      template: "polaroid",
      filter: "soft_glow",
      background: "#fbe8ed",
      border: "#d38c9e",
      caption: "so sweet of you",
      palette: ["#fbe8ed", "#d38c9e", "#fffaf4", "#7b4f59"],
      ink: "#6f3d4a",
    },
    {
      id: "y2k",
      name: "Y2K",
      tag: "chrome dreams",
      template: "retro_pink",
      filter: "cool",
      background: "#e9f6ff",
      border: "#7a68d8",
      caption: "y2k forever",
      palette: ["#e9f6ff", "#7a68d8", "#c9f2ff", "#ff9fd8"],
      ink: "#3e3a75",
    },
    {
      id: "vintage",
      name: "Vintage",
      tag: "softly aged",
      template: "vintage_film",
      filter: "vintage",
      background: "#efe1c9",
      border: "#6e5137",
      caption: "memories in sepia",
      palette: ["#efe1c9", "#6e5137", "#c9a77a", "#3d3028"],
      ink: "#51402e",
    },
    {
      id: "retro",
      name: "Retro",
      tag: "good old days",
      template: "classic",
      filter: "retro",
      background: "#f3d3a0",
      border: "#c75b3f",
      caption: "good times",
      palette: ["#f3d3a0", "#c75b3f", "#36706b", "#fbf0d8"],
      ink: "#703d2d",
    },
    {
      id: "korean_studio",
      name: "Korean Studio",
      tag: "clean & airy",
      template: "korean",
      filter: "soft_glow",
      background: "#fff9f4",
      border: "#e1bfc4",
      caption: "a little moment",
      palette: ["#fff9f4", "#e1bfc4", "#d9d4c8", "#5b4c48"],
      ink: "#5c4a46",
    },
    {
      id: "minimalist",
      name: "Minimalist",
      tag: "less, but lovely",
      template: "minimal",
      filter: "normal",
      background: "#f6f4f0",
      border: "#292321",
      caption: "less, but lovely",
      palette: ["#f6f4f0", "#292321", "#d8d2c9", "#8d8178"],
      ink: "#292321",
    },
    {
      id: "dreamy",
      name: "Dreamy",
      tag: "soft focus",
      template: "polaroid",
      filter: "dreamy",
      background: "#f1e8ff",
      border: "#b89ad9",
      caption: "sweet dreams",
      palette: ["#f1e8ff", "#b89ad9", "#f9d9e8", "#fff9f1"],
      ink: "#57476a",
    },
    {
      id: "cyberpunk",
      name: "Cyberpunk",
      tag: "after hours",
      template: "black",
      filter: "contrast",
      background: "#0d1220",
      border: "#27d7d0",
      caption: "after hours",
      palette: ["#0d1220", "#27d7d0", "#ff3aa7", "#8cffeb"],
      ink: "#bffbf5",
    },
    {
      id: "pastel",
      name: "Cute & Pastel",
      tag: "sugar rush",
      template: "pastel",
      filter: "dreamy",
      background: "#fbe6ef",
      border: "#aa99dd",
      caption: "sugar & spice",
      palette: ["#fbe6ef", "#aa99dd", "#c8edd9", "#fff5c7"],
      ink: "#584d71",
    },
    {
      id: "monochrome",
      name: "Black & White",
      tag: "noir beauty",
      template: "black",
      filter: "black_white",
      background: "#171616",
      border: "#e6e0d9",
      caption: "black, white, beautiful",
      palette: ["#171616", "#e6e0d9", "#8b8782", "#3b3938"],
      ink: "#efeae4",
    },
    {
      id: "summer",
      name: "Summer",
      tag: "sun kissed",
      template: "classic",
      filter: "warm",
      background: "#ffefc9",
      border: "#df7859",
      caption: "sun kissed",
      palette: ["#ffefc9", "#df7859", "#6cae9d", "#fff9e8"],
      ink: "#6d4b36",
    },
    {
      id: "romantic",
      name: "Romantic",
      tag: "lovestruck",
      template: "polaroid",
      filter: "soft_glow",
      background: "#ffe8e7",
      border: "#c56f7c",
      caption: "lovestruck",
      palette: ["#ffe8e7", "#c56f7c", "#f7c9ca", "#fff8f0"],
      ink: "#693f46",
    },
  ];

  const VIBE_MAP = Object.fromEntries(VIBES.map((vibe) => [vibe.id, vibe]));

  const TEMPLATES = [
    {
      id: "classic",
      name: "Classic Booth",
      bg: "#efe2d2",
      photo: "#c5a590",
      photo2: "#d5aaa1",
      photo3: "#b2bda4",
      photo4: "#b9b1cb",
      border: "#6a4e42",
      frame: "2px",
      radius: "1px",
    },
    {
      id: "minimal",
      name: "Minimalist",
      bg: "#f8f7f3",
      photo: "#d9d4cb",
      photo2: "#cfc8c2",
      photo3: "#e2ddd4",
      photo4: "#bab4ae",
      border: "#36302e",
      frame: "1px",
      radius: "0px",
    },
    {
      id: "vintage_film",
      name: "Vintage Film",
      bg: "#2c2723",
      photo: "#b28c62",
      photo2: "#9e7c5e",
      photo3: "#c5a273",
      photo4: "#80674f",
      border: "#e8d4ad",
      frame: "1px",
      radius: "0px",
    },
    {
      id: "polaroid",
      name: "Polaroid",
      bg: "#f7eee1",
      photo: "#d2aea4",
      photo2: "#b9c4ad",
      photo3: "#c8b8d1",
      photo4: "#e0bea8",
      border: "#fffaf1",
      frame: "3px",
      radius: "0px",
    },
    {
      id: "retro_pink",
      name: "Retro Pink",
      bg: "#f4d0de",
      photo: "#edb7c9",
      photo2: "#e7a0b6",
      photo3: "#f4c5d4",
      photo4: "#d98aa5",
      border: "#b64d79",
      frame: "2px",
      radius: "2px",
    },
    {
      id: "black",
      name: "Noir Black",
      bg: "#171616",
      photo: "#5f5a56",
      photo2: "#76716d",
      photo3: "#484544",
      photo4: "#8d8883",
      border: "#ede9e2",
      frame: "1px",
      radius: "0px",
    },
    {
      id: "pastel",
      name: "Pastel Dream",
      bg: "#f4e4f1",
      photo: "#d8c3e8",
      photo2: "#f3cad8",
      photo3: "#bfe2d2",
      photo4: "#f4ddad",
      border: "#a993d0",
      frame: "2px",
      radius: "3px",
    },
    {
      id: "korean",
      name: "Korean Studio",
      bg: "#fffaf4",
      photo: "#e7d5ca",
      photo2: "#d8c7c9",
      photo3: "#d0d8cd",
      photo4: "#d5d1df",
      border: "#ebd6d8",
      frame: "2px",
      radius: "1px",
    },
  ];

  const TEMPLATE_MAP = Object.fromEntries(TEMPLATES.map((template) => [template.id, template]));

  const DEFAULT_OPTIONS = {
    background: "#fbe8ed",
    border: "#d38c9e",
    spacing: 20,
    photoScale: 100,
    orientation: "vertical",
    showDate: true,
    showHeader: true,
    decoration: true,
    caption: "a little moment",
    dateText: "",
  };

  /* -------------------------------------------------------
     State & DOM
     ------------------------------------------------------- */

  const state = {
    stream: null,
    videoDevices: [],
    deviceId: null,
    facingMode: "user",
    cameraOn: false,
    cameraStarting: false,
    filter: "soft_glow",
    filterIntensity: 100,
    countdown: 3,
    mirror: true,
    capturing: false,
    captureSession: 0,
    photos: [],
    currentStrip: null,
    individualPhotos: [],
    currentVibe: "coquette",
    template: "polaroid",
    options: { ...DEFAULT_OPTIONS },
    renderTimer: null,
    renderAbort: null,
    renderToken: 0,
    mediaRecorder: null,
    recordingCanvas: null,
    recordingStream: null,
    recordingFrame: null,
    recordingChunks: [],
    recordingStartedAt: 0,
    recordingTimer: null,
    videoBlob: null,
    videoLocalUrl: null,
    videoServerDownload: null,
    countdownState: { visible: false, number: "", hint: "" },
    flashUntil: 0,
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const dom = {
    header: $(".site-header"),
    navLinks: $$(".nav-link"),
    headerCameraPill: $("#headerCameraPill"),
    headerCameraText: $("#headerCameraText"),
    cameraVideo: $("#cameraVideo"),
    cameraStage: $("#cameraStage"),
    cameraFilterLayer: $("#cameraFilterLayer"),
    cameraOff: $("#cameraOff"),
    cameraOffTitle: $("#cameraOffTitle"),
    cameraOffMessage: $("#cameraOffMessage"),
    enableCameraBtn: $("#enableCameraBtn"),
    retryCameraBtn: $("#retryCameraBtn"),
    cameraStatusText: $("#cameraStatusText"),
    cameraResolution: $("#cameraResolution"),
    cameraSelect: $("#cameraSelect"),
    cameraHelper: $("#cameraHelper"),
    switchCameraBtn: $("#switchCameraBtn"),
    headerBoothBtn: $("#headerBoothBtn"),
    startBoothBtn: $("#startBoothBtn"),
    captureBtn: $("#captureBtn"),
    captureBtnText: $("#captureBtnText"),
    retakeBtn: $("#retakeBtn"),
    captureHint: $("#captureHint"),
    captureProgressText: $("#captureProgressText"),
    thumbnailRow: $("#thumbnailRow"),
    countdownOverlay: $("#countdownOverlay"),
    countdownNumber: $("#countdownNumber"),
    countdownHint: $("#countdownHint"),
    flashOverlay: $("#flashOverlay"),
    mirrorBtn: $("#mirrorBtn"),
    mirrorBadge: $("#mirrorBadge"),
    studioFilters: $("#studioFilters"),
    customizeFilters: $("#customizeFilters"),
    currentFilterName: $("#currentFilterName"),
    filterIntensityRange: $("#filterIntensityRange"),
    filterIntensityValue: $("#filterIntensityValue"),
    vibeGrid: $("#vibeGrid"),
    templateGrid: $("#templateGrid"),
    backgroundInput: $("#backgroundInput"),
    borderInput: $("#borderInput"),
    backgroundValue: $("#backgroundValue"),
    borderValue: $("#borderValue"),
    spacingRange: $("#spacingRange"),
    photoScaleRange: $("#photoScaleRange"),
    spacingValue: $("#spacingValue"),
    photoScaleValue: $("#photoScaleValue"),
    decorationToggle: $("#decorationToggle"),
    showDateToggle: $("#showDateToggle"),
    showHeaderToggle: $("#showHeaderToggle"),
    captionInput: $("#captionInput"),
    captionCount: $("#captionCount"),
    dateInput: $("#dateInput"),
    stripStage: $("#stripStage"),
    stripPlaceholder: $("#stripPlaceholder"),
    stripLoading: $("#stripLoading"),
    stripPreview: $("#stripPreview"),
    stripMeta: $("#stripMeta"),
    stripDimensions: $("#stripDimensions"),
    stripError: $("#stripError"),
    downloadCurrentBtn: $("#downloadCurrentBtn"),
    finalizeBtn: $("#finalizeBtn"),
    resultPlaceholder: $("#resultPlaceholder"),
    resultImage: $("#resultImage"),
    downloadStripBtn: $("#downloadStripBtn"),
    resultMeta: $("#resultMeta"),
    resultCustomizeBtn: $("#resultCustomizeBtn"),
    resultRetakeBtn: $("#resultRetakeBtn"),
    individualPhotos: $("#individualPhotos"),
    startRecordBtn: $("#startRecordBtn"),
    stopRecordBtn: $("#stopRecordBtn"),
    recordCard: $("#recordCard"),
    recordingTimer: $("#recordingTimer"),
    recordingBadge: $("#recordingBadge"),
    recordingBadgeTimer: $("#recordingBadgeTimer"),
    recordingLive: $("#recordingLive"),
    recordingSupportNote: $("#recordingSupportNote"),
    resultVideo: $("#resultVideo"),
    resultVideoWrap: $("#resultVideoWrap"),
    resultVideoEmpty: $("#resultVideoEmpty"),
    videoStatus: $("#videoStatus"),
    downloadResultVideo: $("#downloadResultVideo"),
    videoUploadStatus: $("#videoUploadStatus"),
    toastStack: $("#toastStack"),
    stripPreviewWrap: $(".strip-preview-wrap"),
  };

  /* -------------------------------------------------------
     Small utilities
     ------------------------------------------------------- */

  const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

  const escapeHtml = (value) =>
    String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");

  function formatTime(milliseconds) {
    const total = Math.max(0, Math.floor(milliseconds / 1000));
    const minutes = String(Math.floor(total / 60)).padStart(2, "0");
    const seconds = String(total % 60).padStart(2, "0");
    return `${minutes}:${seconds}`;
  }

  function defaultDateText() {
    try {
      return new Intl.DateTimeFormat(undefined, {
        month: "short",
        day: "2-digit",
        year: "numeric",
      }).format(new Date());
    } catch {
      return new Date().toLocaleDateString();
    }
  }

  function showToast(message, type = "info", duration = 4200) {
    const toast = document.createElement("div");
    toast.className = `toast${type === "error" ? " is-error" : type === "success" ? " is-success" : ""}`;
    const icon = type === "error" ? "close" : type === "success" ? "check" : "heart";
    toast.innerHTML = `<span class="toast-icon"><svg><use href="#icon-${icon}"/></svg></span><span class="toast-message"></span>`;
    $(".toast-message", toast).textContent = message;
    dom.toastStack.appendChild(toast);

    window.setTimeout(() => {
      toast.classList.add("is-leaving");
      window.setTimeout(() => toast.remove(), 320);
    }, duration);
  }

  function setRangeProgress(input) {
    const min = Number(input.min) || 0;
    const max = Number(input.max) || 100;
    const value = Number(input.value);
    const progress = ((value - min) / Math.max(1, max - min)) * 100;
    input.style.setProperty("--range-progress", `${Math.max(0, Math.min(100, progress))}%`);
  }

  function setBusy(element, busy) {
    if (!element) return;
    element.setAttribute("aria-busy", busy ? "true" : "false");
  }

  async function readJsonResponse(response) {
    let data;
    try {
      data = await response.json();
    } catch {
      throw new Error(`The server returned an unexpected response (${response.status}).`);
    }
    if (!response.ok || data.success === false) {
      throw new Error(data.error || `Request failed (${response.status}).`);
    }
    return data;
  }

  function preloadImage(url) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(url);
      image.onerror = () => reject(new Error("The generated preview could not be loaded."));
      image.src = url;
    });
  }

  /* -------------------------------------------------------
     Interface construction
     ------------------------------------------------------- */

  function filterChipMarkup(filter) {
    return `
      <button class="filter-chip" type="button" role="option" data-filter="${filter.id}" aria-selected="false" title="${escapeHtml(filter.name)} filter">
        <span class="filter-swatch" style="--swatch: ${escapeHtml(filter.swatch)}"></span>
        <span class="filter-chip-name">${escapeHtml(filter.name)}</span>
        <span class="filter-check"><svg><use href="#icon-check"/></svg></span>
      </button>`;
  }

  function populateFilters() {
    const markup = FILTERS.map(filterChipMarkup).join("");
    dom.studioFilters.innerHTML = markup;
    dom.customizeFilters.innerHTML = markup;

    $$(".filter-chip").forEach((chip) => {
      chip.addEventListener("click", () => setFilter(chip.dataset.filter));
    });
  }

  function populateVibes() {
    dom.vibeGrid.innerHTML = VIBES.map(
      (vibe) => `
      <button class="vibe-card" type="button" data-vibe="${vibe.id}"
        style="--vibe-bg:${vibe.background};--vibe-accent:${vibe.border};--vibe-ink:${vibe.ink}">
        <span class="vibe-swatches" aria-hidden="true">
          ${vibe.palette.map((color) => `<i style="--c:${color}"></i>`).join("")}
        </span>
        <span class="vibe-name">${escapeHtml(vibe.name)}</span>
        <span class="vibe-tag">${escapeHtml(vibe.tag)}</span>
        <span class="vibe-check"><svg><use href="#icon-check"/></svg></span>
      </button>`
    ).join("");

    $$(".vibe-card").forEach((card) => {
      card.addEventListener("click", () => applyVibe(card.dataset.vibe));
    });
  }

  function populateTemplates() {
    dom.templateGrid.innerHTML = TEMPLATES.map(
      (template) => `
      <button class="template-card" type="button" data-template="${template.id}" title="${escapeHtml(template.name)}">
        <span class="template-thumb"
          style="--t-bg:${template.bg};--t-photo:${template.photo};--t-photo2:${template.photo2};--t-photo3:${template.photo3};--t-photo4:${template.photo4};--t-border:${template.border};--t-frame:${template.frame};--t-radius:${template.radius}">
          <span></span><span></span><span></span><span></span>
        </span>
        <span class="template-name">${escapeHtml(template.name)}</span>
      </button>`
    ).join("");

    $$(".template-card").forEach((card) => {
      card.addEventListener("click", () => selectTemplate(card.dataset.template));
    });
  }

  function updateFilterSelection() {
    $$(".filter-chip").forEach((chip) => {
      const selected = chip.dataset.filter === state.filter;
      chip.classList.toggle("is-selected", selected);
      chip.setAttribute("aria-selected", selected ? "true" : "false");
    });
    dom.currentFilterName.textContent = FILTER_MAP[state.filter]?.name || "Normal";
  }

  function updateVibeSelection() {
    $$(".vibe-card").forEach((card) => {
      card.classList.toggle("is-selected", card.dataset.vibe === state.currentVibe);
    });
  }

  function updateTemplateSelection() {
    $$(".template-card").forEach((card) => {
      card.classList.toggle("is-selected", card.dataset.template === state.template);
    });
  }

  function updateOrientationSelection() {
    $$("[data-orientation]").forEach((button) => {
      button.classList.toggle("is-selected", button.dataset.orientation === state.options.orientation);
    });
  }

  function updateRangeDisplays() {
    dom.filterIntensityValue.textContent = `${state.filterIntensity}%`;
    dom.spacingValue.textContent = String(state.options.spacing);
    dom.photoScaleValue.textContent = `${state.options.photoScale}%`;
    dom.filterIntensityRange.value = String(state.filterIntensity);
    dom.spacingRange.value = String(state.options.spacing);
    dom.photoScaleRange.value = String(state.options.photoScale);
    [dom.filterIntensityRange, dom.spacingRange, dom.photoScaleRange].forEach(setRangeProgress);
  }

  function syncControlsFromState({ syncCaption = true } = {}) {
    dom.backgroundInput.value = state.options.background;
    dom.borderInput.value = state.options.border;
    dom.backgroundValue.textContent = state.options.background.toUpperCase();
    dom.borderValue.textContent = state.options.border.toUpperCase();
    dom.decorationToggle.checked = state.options.decoration;
    dom.showDateToggle.checked = state.options.showDate;
    dom.showHeaderToggle.checked = state.options.showHeader;
    if (syncCaption) {
      dom.captionInput.value = state.options.caption;
      updateCaptionCount();
    }
    dom.dateInput.value = state.options.dateText;
    updateRangeDisplays();
    updateOrientationSelection();
    updateFilterSelection();
    updateTemplateSelection();
    updateVibeSelection();
  }

  function updateCaptionCount() {
    dom.captionCount.textContent = `${dom.captionInput.value.length} / 72`;
  }

  /* -------------------------------------------------------
     Filter / vibe / template interactions
     ------------------------------------------------------- */

  function setFilter(filterId, { render = true } = {}) {
    if (!FILTER_MAP[filterId]) return;
    state.filter = filterId;
    updateFilterSelection();
    applyPreviewFilter();
    updateThumbnailFilters();
    if (render) queueRender();
  }

  function applyPreviewFilter() {
    const filter = FILTER_MAP[state.filter] || FILTER_MAP.normal;
    dom.cameraVideo.style.filter = filter.css === "none" ? "" : filter.css;
    dom.cameraStage.dataset.filter = filter.id;
    dom.cameraFilterLayer.dataset.filter = filter.id;
  }

  function applyVibe(vibeId, { announce = true, applyCaption = true, render = true } = {}) {
    const vibe = VIBE_MAP[vibeId];
    if (!vibe) return;

    state.currentVibe = vibe.id;
    state.template = vibe.template;
    state.filter = vibe.filter;
    state.options.background = vibe.background;
    state.options.border = vibe.border;
    state.options.decoration = true;
    state.options.showHeader = true;
    if (applyCaption) state.options.caption = vibe.caption;

    syncControlsFromState();
    applyPreviewFilter();
    updateThumbnailFilters();
    if (announce) showToast(`${vibe.name} mood applied — tweak it however you like.`, "success", 3200);
    if (render) queueRender();
  }

  function selectTemplate(templateId) {
    if (!TEMPLATE_MAP[templateId]) return;
    state.template = templateId;
    updateTemplateSelection();
    queueRender();
  }

  function updateThumbnailFilters() {
    const css = FILTER_MAP[state.filter]?.css || "none";
    $$(".thumbnail-slot img").forEach((image) => {
      image.style.filter = css === "none" ? "" : css;
    });
  }

  /* -------------------------------------------------------
     Camera
     ------------------------------------------------------- */

  function cameraErrorMessage(error) {
    const name = error?.name || "Error";
    if (name === "NotAllowedError" || name === "SecurityError") {
      return {
        title: "Camera permission needed",
        message:
          "Your browser blocked camera access. Allow camera permission for this page, then try again. Camera access also needs localhost or HTTPS.",
      };
    }
    if (name === "NotFoundError" || name === "DevicesNotFoundError") {
      return {
        title: "No camera found",
        message:
          "We couldn't find a camera on this device. Plug one in or open the booth on a device with a webcam, then try again.",
      };
    }
    if (name === "NotReadableError" || name === "TrackStartError") {
      return {
        title: "Camera is busy",
        message:
          "Another app or browser tab seems to be using your camera. Close it, then try again.",
      };
    }
    if (name === "OverconstrainedError" || name === "ConstraintNotSatisfiedError") {
      return {
        title: "That camera isn't available",
        message: "We couldn't use the selected camera. Try switching cameras or reload the page.",
      };
    }
    return {
      title: "Camera unavailable",
      message:
        "The camera could not start. Check your browser permissions and make sure no other application is using it.",
    };
  }

  function showCameraError(error) {
    const info = cameraErrorMessage(error);
    state.cameraOn = false;
    if (state.stream) {
      state.stream.getTracks().forEach((track) => track.stop());
      state.stream = null;
    }
    dom.cameraVideo.srcObject = null;
    dom.cameraOff.hidden = false;
    dom.cameraOff.classList.add("is-error");
    dom.cameraOffTitle.textContent = info.title;
    dom.cameraOffMessage.textContent = info.message;
    dom.enableCameraBtn.innerHTML = '<svg><use href="#icon-camera"/></svg> Try again';
    dom.retryCameraBtn.hidden = true;
    dom.cameraVideo.classList.remove("is-live");
    dom.captureBtn.disabled = true;
    dom.startRecordBtn.disabled = true;
    dom.captureHint.textContent = "Camera access is needed to start.";
    dom.headerCameraPill.classList.remove("is-live");
    dom.headerCameraText.textContent = "Camera off";
    dom.cameraStatusText.textContent = "Camera unavailable";
    dom.cameraResolution.textContent = "—";
    showToast(info.message, "error", 6200);
  }

  async function startCamera(deviceId = null) {
    if (state.cameraStarting) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      showCameraError({ name: "NotSupportedError" });
      return;
    }

    state.cameraStarting = true;
    dom.enableCameraBtn.disabled = true;
    dom.retryCameraBtn.hidden = true;
    dom.cameraOffTitle.textContent = "Waking up the camera…";
    dom.cameraOffMessage.textContent = "A small permission prompt may appear. Say yes — we'll wait right here.";
    dom.cameraOff.classList.remove("is-error");
    dom.cameraOff.hidden = false;
    dom.cameraStatusText.textContent = "Starting camera…";

    const constraints = {
      audio: false,
      video: deviceId
        ? {
            deviceId: { exact: deviceId },
            width: { ideal: 1280 },
            height: { ideal: 960 },
          }
        : {
            facingMode: { ideal: state.facingMode },
            width: { ideal: 1280 },
            height: { ideal: 960 },
          },
    };

    try {
      const stream = await navigator.mediaDevices.getUserMedia(constraints);

      if (state.stream) {
        state.stream.getTracks().forEach((track) => track.stop());
      }

      state.stream = stream;
      state.cameraOn = true;
      state.deviceId = stream.getVideoTracks()[0]?.getSettings()?.deviceId || deviceId || null;
      dom.cameraVideo.srcObject = stream;
      dom.cameraVideo.classList.add("is-live");
      dom.cameraOff.hidden = true;
      dom.cameraOff.classList.remove("is-error");
      dom.captureBtn.disabled = state.capturing;
      dom.startRecordBtn.disabled = !isRecordingSupported();
      dom.captureHint.textContent = "Find your light, then take four photos.";
      dom.enableCameraBtn.disabled = false;
      dom.headerCameraPill.classList.add("is-live");
      dom.headerCameraText.textContent = "Camera live";
      dom.cameraStatusText.textContent = "Camera live";
      dom.cameraHelper.textContent = "Switch lenses here when more than one camera is available.";
      $(".live-dot")?.classList.add("is-live");
      applyPreviewFilter();

      try {
        await dom.cameraVideo.play();
      } catch {
        /* Autoplay of a muted local stream is generally allowed; a click still fixes it. */
      }

      stream.getVideoTracks()[0]?.addEventListener("ended", () => {
        if (state.cameraOn) {
          state.cameraOn = false;
          dom.captureBtn.disabled = true;
          dom.startRecordBtn.disabled = true;
          dom.cameraStatusText.textContent = "Camera stopped";
          dom.headerCameraPill.classList.remove("is-live");
          dom.headerCameraText.textContent = "Camera off";
          showToast("The camera stream ended. Turn it back on to keep snapping.", "error");
        }
      });

      await refreshDevices();
      updateCameraResolution();
      showToast("Camera ready. Strike a pose.", "success", 2600);
    } catch (error) {
      console.error("Camera error:", error);
      showCameraError(error);
    } finally {
      state.cameraStarting = false;
      dom.enableCameraBtn.disabled = false;
    }
  }

  function updateCameraResolution() {
    if (dom.cameraVideo.videoWidth && dom.cameraVideo.videoHeight) {
      dom.cameraResolution.textContent = `${dom.cameraVideo.videoWidth} × ${dom.cameraVideo.videoHeight}`;
    }
  }

  async function refreshDevices() {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      state.videoDevices = devices.filter((device) => device.kind === "videoinput");

      dom.cameraSelect.innerHTML = "";
      if (!state.videoDevices.length) {
        dom.cameraSelect.innerHTML = '<option value="">No camera found</option>';
        dom.cameraSelect.disabled = true;
        dom.switchCameraBtn.disabled = true;
        return;
      }

      state.videoDevices.forEach((device, index) => {
        const option = document.createElement("option");
        option.value = device.deviceId;
        option.textContent = device.label || `Camera ${index + 1}`;
        if (device.deviceId && device.deviceId === state.deviceId) option.selected = true;
        dom.cameraSelect.appendChild(option);
      });

      if (!state.deviceId && state.videoDevices[0].deviceId) {
        state.deviceId = state.videoDevices[0].deviceId;
        dom.cameraSelect.value = state.deviceId;
      }

      dom.cameraSelect.disabled = !state.cameraOn || isRecording();
      dom.switchCameraBtn.disabled = !state.cameraOn || isRecording() || state.videoDevices.length === 0;
      dom.cameraHelper.textContent =
        state.videoDevices.length > 1
          ? `${state.videoDevices.length} cameras available — switch any time.`
          : "Camera connected. Only one video input was found.";
    } catch (error) {
      console.warn("Could not enumerate cameras", error);
    }
  }

  async function switchCamera() {
    if (!state.cameraOn) {
      showToast("Turn the camera on first.", "error");
      return;
    }
    if (state.capturing) {
      showToast("Let this roll finish before switching cameras.", "error");
      return;
    }
    if (isRecording()) {
      showToast("Stop the recording before switching cameras.", "error");
      return;
    }

    if (state.videoDevices.length > 1) {
      const currentIndex = state.videoDevices.findIndex((device) => device.deviceId === state.deviceId);
      const next = state.videoDevices[(currentIndex + 1) % state.videoDevices.length];
      if (next?.deviceId) {
        state.facingMode = state.facingMode === "user" ? "environment" : "user";
        await startCamera(next.deviceId);
        return;
      }
    }

    state.facingMode = state.facingMode === "user" ? "environment" : "user";
    await startCamera();
  }

  function toggleMirror() {
    if (state.capturing) {
      showToast("The mirror is locked while the roll is in progress.", "info", 2400);
      return;
    }
    state.mirror = !state.mirror;
    dom.cameraVideo.classList.toggle("is-mirrored", state.mirror);
    dom.mirrorBtn.setAttribute("aria-pressed", state.mirror ? "true" : "false");
    dom.mirrorBadge.hidden = !state.mirror || !state.cameraOn;
    if (state.mirror) {
      showToast("Preview mirrored — like looking in a mirror.", "info", 2400);
    }
  }

  /* -------------------------------------------------------
     Photo capture
     ------------------------------------------------------- */

  function captureFrame() {
    const video = dom.cameraVideo;
    if (!video.videoWidth || !video.videoHeight) {
      throw new Error("The camera frame is not ready yet.");
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";

    if (state.mirror) {
      context.translate(canvas.width, 0);
      context.scale(-1, 1);
    }
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.92);
  }

  function triggerFlash() {
    state.flashUntil = performance.now() + 500;
    dom.flashOverlay.classList.remove("is-flashing");
    void dom.flashOverlay.offsetWidth;
    dom.flashOverlay.classList.add("is-flashing");
    window.setTimeout(() => dom.flashOverlay.classList.remove("is-flashing"), 560);
  }

  function animateCountdownNumber() {
    dom.countdownNumber.animate(
      [
        { transform: "scale(0.7)", opacity: 0 },
        { transform: "scale(1.08)", opacity: 1, offset: 0.25 },
        { transform: "scale(1)", opacity: 1, offset: 0.75 },
        { transform: "scale(0.92)", opacity: 0.4 },
      ],
      { duration: 900, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    );
  }

  async function runCountdown(seconds, shotNumber) {
    dom.countdownOverlay.hidden = false;
    state.countdownState.visible = true;

    for (let remaining = seconds; remaining >= 1; remaining -= 1) {
      if (!state.capturing || !state.cameraOn) return false;
      dom.countdownNumber.textContent = String(remaining);
      dom.countdownHint.textContent =
        shotNumber === 0 ? "look at the camera" : shotNumber === 3 ? "last one — make it cute" : "strike a pose";
      state.countdownState.number = String(remaining);
      state.countdownState.hint = dom.countdownHint.textContent;
      animateCountdownNumber();
      await wait(1000);
    }

    if (!state.capturing || !state.cameraOn) return false;
    dom.countdownHint.textContent = "smile!";
    state.countdownState.hint = "smile!";
    await wait(240);
    dom.countdownOverlay.hidden = true;
    state.countdownState.visible = false;
    return true;
  }

  function setThumbnail(index, dataUrl) {
    const slot = dom.thumbnailRow.querySelector(`[data-slot="${index + 1}"]`);
    if (!slot) return;
    slot.classList.add("is-filled");
    slot.classList.remove("is-current");
    slot.innerHTML = "";
    const image = new Image();
    image.alt = `Captured photo ${index + 1}`;
    image.src = dataUrl;
    const css = FILTER_MAP[state.filter]?.css || "none";
    if (css !== "none") image.style.filter = css;
    slot.appendChild(image);
  }

  function updateCaptureProgress() {
    dom.captureProgressText.textContent = `${state.photos.length} / 4 photos`;
    dom.retakeBtn.hidden = state.photos.length === 0;
  }

  function setCurrentThumbnail(index) {
    $$(".thumbnail-slot").forEach((slot, slotIndex) => {
      slot.classList.toggle("is-current", slotIndex === index);
    });
  }

  async function startCaptureSequence() {
    if (!state.cameraOn || state.capturing) return;
    if (!dom.cameraVideo.videoWidth) {
      showToast("The camera is still warming up. Give it a second and try again.", "error");
      return;
    }

    state.capturing = true;
    state.captureSession += 1;
    const session = state.captureSession;
    state.photos = [];
    state.currentStrip = null;
    state.individualPhotos = [];
    clearResults();
    resetStripPreview();
    clearThumbnails();
    updateCaptureProgress();

    dom.captureBtn.disabled = true;
    dom.captureBtn.classList.add("is-capturing");
    dom.captureBtnText.textContent = "Capturing…";
    dom.captureHint.textContent = "Hold that pose.";
    dom.cameraSelect.disabled = true;
    dom.switchCameraBtn.disabled = true;
    dom.mirrorBtn.disabled = true;
    dom.retakeBtn.textContent = "Cancel roll";

    for (let shot = 0; shot < 4; shot += 1) {
      if (session !== state.captureSession || !state.cameraOn) break;
      setCurrentThumbnail(shot);
      const ready = await runCountdown(state.countdown, shot);
      if (!ready || session !== state.captureSession || !state.cameraOn) break;

      try {
        const dataUrl = captureFrame();
        state.photos.push(dataUrl);
        setThumbnail(shot, dataUrl);
        updateCaptureProgress();
        triggerFlash();
        await wait(620);
      } catch (error) {
        console.error(error);
        showToast(error.message || "That photo didn't capture. Please try again.", "error");
        break;
      }
    }

    $$(".thumbnail-slot").forEach((slot) => slot.classList.remove("is-current"));
    state.capturing = false;
    dom.captureBtn.classList.remove("is-capturing");
    dom.captureBtn.disabled = !state.cameraOn;
    dom.captureBtnText.textContent = state.photos.length === 4 ? "Retake the roll" : "Take 4 photos";
    dom.retakeBtn.textContent = "Retake all";
    dom.mirrorBtn.disabled = false;
    dom.cameraSelect.disabled = !state.cameraOn || isRecording();
    dom.switchCameraBtn.disabled = !state.cameraOn || isRecording() || state.videoDevices.length === 0;
    dom.captureHint.textContent =
      state.photos.length === 4 ? "Four frames captured. Now make them yours." : "Something interrupted the roll. Try again.";
    dom.countdownOverlay.hidden = true;
    state.countdownState.visible = false;

    if (state.photos.length === 4) {
      showToast("Four frames captured — developing your strip.", "success", 3200);
      await renderStrip({ scrollAfter: true, immediate: true });
    } else {
      showToast("The roll was interrupted. No strip was made.", "error");
    }
  }

  function clearThumbnails() {
    $$(".thumbnail-slot").forEach((slot) => {
      slot.classList.remove("is-filled", "is-current");
      slot.innerHTML = `<span>${String(Number(slot.dataset.slot)).padStart(2, "0")}</span>`;
    });
    updateCaptureProgress();
  }

  function retakeSession({ scroll = true } = {}) {
    if (state.capturing) {
      state.captureSession += 1;
      state.capturing = false;
    }
    state.photos = [];
    state.currentStrip = null;
    state.individualPhotos = [];
    dom.captureBtn.classList.remove("is-capturing");
    dom.captureBtn.disabled = !state.cameraOn;
    dom.captureBtnText.textContent = "Take 4 photos";
    dom.retakeBtn.textContent = "Retake all";
    dom.mirrorBtn.disabled = false;
    dom.cameraSelect.disabled = !state.cameraOn || isRecording();
    dom.switchCameraBtn.disabled = !state.cameraOn || isRecording() || state.videoDevices.length === 0;
    dom.captureHint.textContent = state.cameraOn
      ? "Find your light, then take four photos."
      : "Turn on the camera to begin.";
    clearThumbnails();
    resetStripPreview();
    clearResults();
    if (scroll) {
      $("#studio").scrollIntoView({ behavior: "smooth", block: "start" });
      if (state.cameraOn) showToast("Clean slate. Let's take a fresh roll.", "info", 2800);
    }
  }

  /* -------------------------------------------------------
     Recording
     ------------------------------------------------------- */

  function isRecordingSupported() {
    return Boolean(window.MediaRecorder && (window.HTMLCanvasElement.prototype.captureStream || HTMLMediaElement.prototype.captureStream));
  }

  function isRecording() {
    return Boolean(state.mediaRecorder && state.mediaRecorder.state === "recording");
  }

  function supportedRecordingMime() {
    if (!window.MediaRecorder) return "";
    const candidates = [
      "video/webm;codecs=vp9",
      "video/webm;codecs=vp8",
      "video/webm",
      "video/mp4;codecs=avc1.42E01E",
      "video/mp4",
    ];
    return candidates.find((type) => MediaRecorder.isTypeSupported(type)) || "";
  }

  function drawVideoCover(context, video, width, height) {
    const sourceWidth = video.videoWidth || width;
    const sourceHeight = video.videoHeight || height;
    const scale = Math.max(width / sourceWidth, height / sourceHeight);
    const drawWidth = sourceWidth * scale;
    const drawHeight = sourceHeight * scale;
    const offsetX = (width - drawWidth) / 2;
    const offsetY = (height - drawHeight) / 2;

    context.save();
    if (state.mirror) {
      context.translate(width, 0);
      context.scale(-1, 1);
    }
    context.drawImage(video, offsetX, offsetY, drawWidth, drawHeight);
    context.restore();
  }

  function drawRecordingOverlay(context, width, height) {
    const now = performance.now();
    const padding = Math.round(width * 0.035);

    // Hand-drawn corner brackets.
    context.save();
    context.strokeStyle = "rgba(255, 250, 244, 0.65)";
    context.lineWidth = Math.max(2, width * 0.002);
    const arm = width * 0.035;
    context.beginPath();
    context.moveTo(padding, padding + arm);
    context.lineTo(padding, padding);
    context.lineTo(padding + arm, padding);
    context.moveTo(width - padding - arm, padding);
    context.lineTo(width - padding, padding);
    context.lineTo(width - padding, padding + arm);
    context.moveTo(padding, height - padding - arm);
    context.lineTo(padding, height - padding);
    context.lineTo(padding + arm, height - padding);
    context.moveTo(width - padding - arm, height - padding);
    context.lineTo(width - padding, height - padding);
    context.lineTo(width - padding, height - padding - arm);
    context.stroke();
    context.restore();

    // Branding / timestamp.
    context.save();
    context.font = `${Math.round(width * 0.018)}px "DM Sans", sans-serif`;
    context.fillStyle = "rgba(255, 250, 244, 0.72)";
    context.textAlign = "left";
    context.fillText("four frames", padding, height - padding);
    context.textAlign = "right";
    context.fillText(defaultDateText(), width - padding, height - padding);
    context.restore();

    // Countdown and flash are drawn into the recording itself.
    if (state.countdownState.visible) {
      const overlay = context.createLinearGradient(0, 0, 0, height);
      overlay.addColorStop(0, "rgba(33, 24, 22, 0.10)");
      overlay.addColorStop(0.5, "rgba(33, 24, 22, 0.24)");
      overlay.addColorStop(1, "rgba(33, 24, 22, 0.36)");
      context.fillStyle = overlay;
      context.fillRect(0, 0, width, height);

      const radius = Math.min(width, height) * 0.155;
      context.save();
      context.beginPath();
      context.arc(width / 2, height / 2, radius, 0, Math.PI * 2);
      context.fillStyle = "rgba(36, 26, 24, 0.18)";
      context.fill();
      context.strokeStyle = "rgba(255, 250, 244, 0.8)";
      context.lineWidth = Math.max(2, width * 0.0025);
      context.stroke();
      context.beginPath();
      context.arc(width / 2, height / 2, radius + 10, -Math.PI / 2, Math.PI * 1.28);
      context.strokeStyle = "rgba(221, 160, 171, 0.95)";
      context.lineWidth = Math.max(3, width * 0.004);
      context.stroke();
      context.fillStyle = "rgba(255, 250, 244, 0.96)";
      context.font = `500 ${Math.round(radius * 0.9)}px "Cormorant Garamond", Georgia, serif`;
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(state.countdownState.number, width / 2, height / 2 - radius * 0.05);
      context.font = `italic ${Math.round(width * 0.03)}px "La Belle Aurore", "Segoe Script", cursive`;
      context.fillStyle = "rgba(255, 250, 244, 0.96)";
      context.fillText(state.countdownState.hint, width / 2, height / 2 + radius * 1.18);
      context.restore();
    }

    if (state.flashUntil > now) {
      const remaining = Math.max(0, Math.min(1, (state.flashUntil - now) / 500));
      context.save();
      context.fillStyle = `rgba(255, 255, 255, ${remaining * 0.87})`;
      context.fillRect(0, 0, width, height);
      context.restore();
    }

    // Recording badge.
    context.save();
    context.fillStyle = "rgba(31, 23, 22, 0.52)";
    const badgeW = width * 0.13;
    const badgeH = height * 0.055;
    const badgeX = padding;
    const badgeY = padding + height * 0.032;
    context.beginPath();
    if (typeof context.roundRect === "function") {
      context.roundRect(badgeX, badgeY, badgeW, badgeH, badgeH / 2);
    } else {
      context.rect(badgeX, badgeY, badgeW, badgeH);
    }
    context.fill();
    context.beginPath();
    context.arc(badgeX + badgeH * 0.55, badgeY + badgeH / 2, badgeH * 0.16, 0, Math.PI * 2);
    context.fillStyle = "#f26372";
    context.fill();
    context.fillStyle = "rgba(255, 255, 255, 0.95)";
    context.font = `700 ${Math.round(width * 0.013)}px "DM Sans", sans-serif`;
    context.textAlign = "left";
    context.textBaseline = "middle";
    context.fillText("REC", badgeX + badgeH * 1.02, badgeY + badgeH / 2);
    context.restore();
  }

  function drawRecordingFrame() {
    if (!isRecording() || !state.recordingCanvas) return;
    const canvas = state.recordingCanvas;
    const context = canvas.getContext("2d", { alpha: false });
    const filter = FILTER_MAP[state.filter] || FILTER_MAP.normal;
    const width = canvas.width;
    const height = canvas.height;

    context.save();
    context.fillStyle = "#211b1a";
    context.fillRect(0, 0, width, height);
    if (dom.cameraVideo.readyState >= 2) {
      context.filter = filter.css === "none" ? "none" : filter.css;
      drawVideoCover(context, dom.cameraVideo, width, height);
      context.filter = "none";
    }
    context.restore();

    drawRecordingOverlay(context, width, height);
    state.recordingFrame = window.requestAnimationFrame(drawRecordingFrame);
  }

  function startRecordingTimer() {
    state.recordingStartedAt = Date.now();
    updateRecordingClocks();
    window.clearInterval(state.recordingTimer);
    state.recordingTimer = window.setInterval(updateRecordingClocks, 500);
  }

  function updateRecordingClocks() {
    const elapsed = isRecording() ? Date.now() - state.recordingStartedAt : 0;
    const formatted = formatTime(elapsed);
    dom.recordingTimer.textContent = formatted;
    dom.recordingBadgeTimer.textContent = formatted;
  }

  function setRecordingUI(recording) {
    dom.startRecordBtn.disabled = recording || !state.cameraOn || !isRecordingSupported();
    dom.stopRecordBtn.disabled = !recording;
    dom.cameraSelect.disabled = recording || !state.cameraOn;
    dom.switchCameraBtn.disabled = recording || !state.cameraOn || state.videoDevices.length === 0;
    dom.recordingTimer.classList.toggle("is-recording", recording);
    dom.recordingBadge.hidden = !recording;
    dom.recordingLive.hidden = !recording;
    dom.recordCard.classList.toggle("is-recording", recording);
    dom.startRecordBtn.querySelector("span").textContent = recording ? "Recording…" : "Start recording";
    updateRecordingClocks();
  }

  function startRecording() {
    if (!state.cameraOn || !state.stream) {
      showToast("Turn on the camera before recording.", "error");
      return;
    }
    if (!isRecordingSupported()) {
      showToast("Your browser doesn't support in-browser recording. Try Chrome, Edge or Firefox.", "error");
      return;
    }
    if (isRecording()) return;

    try {
      const mimeType = supportedRecordingMime();
      state.recordingCanvas = document.createElement("canvas");
      const aspect = 4 / 3;
      state.recordingCanvas.width = 1280;
      state.recordingCanvas.height = Math.round(1280 / aspect);
      const context = state.recordingCanvas.getContext("2d", { alpha: false });
      context.fillStyle = "#211b1a";
      context.fillRect(0, 0, state.recordingCanvas.width, state.recordingCanvas.height);

      let recordStream;
      if (typeof state.recordingCanvas.captureStream === "function") {
        recordStream = state.recordingCanvas.captureStream(30);
        state.recordingFrame = window.requestAnimationFrame(drawRecordingFrame);
      } else {
        recordStream = state.stream;
      }
      state.recordingStream = recordStream;

      const options = mimeType ? { mimeType, videoBitsPerSecond: 3_500_000 } : undefined;
      state.mediaRecorder = new MediaRecorder(recordStream, options);
      state.recordingChunks = [];

      state.mediaRecorder.addEventListener("dataavailable", (event) => {
        if (event.data && event.data.size > 0) state.recordingChunks.push(event.data);
      });

      state.mediaRecorder.addEventListener("error", (event) => {
        console.error("MediaRecorder error", event);
        showToast("The recorder hit a snag. Your video may still be available.", "error");
      });

      state.mediaRecorder.addEventListener("stop", finishRecording, { once: true });
      state.mediaRecorder.start(1000);
      startRecordingTimer();
      setRecordingUI(true);
      showToast("Recording started. Take your four photos whenever you're ready.", "info", 3600);
    } catch (error) {
      console.error("Could not start recording", error);
      cleanupRecordingStreams();
      setRecordingUI(false);
      showToast("Recording could not start. Your camera is still active.", "error");
    }
  }

  function stopRecording() {
    if (!state.mediaRecorder) return;
    if (state.mediaRecorder.state !== "inactive") {
      try {
        state.mediaRecorder.stop();
      } catch (error) {
        console.warn("Could not stop recorder cleanly", error);
        finishRecording();
      }
    }
    window.clearInterval(state.recordingTimer);
    state.recordingTimer = null;
    setRecordingUI(false);
    dom.recordingTimer.textContent = "00:00";
  }

  function cleanupRecordingStreams() {
    window.clearInterval(state.recordingTimer);
    state.recordingTimer = null;
    if (state.recordingFrame) {
      cancelAnimationFrame(state.recordingFrame);
      state.recordingFrame = null;
    }
    if (state.recordingStream) {
      state.recordingStream.getTracks().forEach((track) => {
        if (!state.stream || !state.stream.getTracks().includes(track)) track.stop();
      });
      state.recordingStream = null;
    }
    state.mediaRecorder = null;
  }

  async function finishRecording() {
    cleanupRecordingStreams();

    if (!state.recordingChunks.length) {
      setRecordingUI(false);
      showToast("No recording data was captured. Please try again.", "error");
      return;
    }

    const type = state.recordingChunks[0]?.type || supportedRecordingMime() || "video/webm";
    const blob = new Blob(state.recordingChunks, { type });
    state.recordingChunks = [];
    const extension = type.includes("mp4") ? "mp4" : "webm";
    const filename = `four-frames-${new Date().toISOString().slice(0, 10)}.${extension}`;

    if (state.videoLocalUrl) URL.revokeObjectURL(state.videoLocalUrl);
    state.videoBlob = blob;
    state.videoLocalUrl = URL.createObjectURL(blob);
    state.videoServerDownload = null;

    dom.resultVideo.src = state.videoLocalUrl;
    dom.resultVideoWrap.hidden = false;
    dom.resultVideoEmpty.hidden = true;
    dom.downloadResultVideo.href = state.videoLocalUrl;
    dom.downloadResultVideo.download = filename;
    dom.downloadResultVideo.hidden = false;
    dom.videoStatus.textContent = "ready";
    dom.videoStatus.classList.add("is-ready");
    dom.videoUploadStatus.textContent = "Saving a copy to your booth server…";
    setRecordingUI(false);
    showToast("Recording saved. You can preview and download it in Results.", "success", 4600);

    await uploadRecording(blob, filename);
  }

  async function uploadRecording(blob, filename) {
    if (!blob || blob.size === 0) return;
    const formData = new FormData();
    formData.append("video", blob, filename);

    try {
      const response = await fetch("/api/video", { method: "POST", body: formData });
      const data = await readJsonResponse(response);
      state.videoServerDownload = data.downloadUrl;
      dom.downloadResultVideo.href = data.downloadUrl;
      dom.downloadResultVideo.download = data.filename;
      const megabytes = (data.size / (1024 * 1024)).toFixed(1);
      dom.videoUploadStatus.textContent = `Saved to your booth server · ${megabytes} MB · ${data.filename}`;
    } catch (error) {
      console.warn("Video upload failed", error);
      dom.videoUploadStatus.textContent =
        "The server copy couldn't be saved, but your video is ready to download directly from this browser.";
    }
  }

  /* -------------------------------------------------------
     Strip rendering
     ------------------------------------------------------- */

  function buildRenderPayload() {
    return {
      photos: state.photos,
      filter: state.filter,
      filterIntensity: state.filterIntensity,
      template: state.template,
      vibe: state.currentVibe,
      orientation: state.options.orientation,
      options: {
        background: state.options.background,
        border: state.options.border,
        spacing: state.options.spacing,
        photoScale: state.options.photoScale,
        orientation: state.options.orientation,
        showDate: state.options.showDate,
        showHeader: state.options.showHeader,
        decoration: state.options.decoration,
        caption: state.options.caption,
        dateText: dom.dateInput.value.trim(),
      },
    };
  }

  function queueRender({ immediate = false } = {}) {
    if (state.photos.length !== 4) return;
    window.clearTimeout(state.renderTimer);
    state.renderTimer = window.setTimeout(() => {
      renderStrip({ immediate: true });
    }, immediate ? 0 : 360);
  }

  function showStripLoading() {
    dom.stripError.hidden = true;
    dom.stripError.textContent = "";
    if (!state.currentStrip) {
      dom.stripPlaceholder.hidden = true;
      dom.stripPreview.hidden = true;
      dom.stripLoading.hidden = false;
    } else {
      dom.stripMeta.textContent = "updating…";
      dom.stripStage.classList.add("is-updating");
    }
  }

  function hideStripLoading() {
    dom.stripLoading.hidden = true;
    dom.stripStage.classList.remove("is-updating");
  }

  function showStripError(message) {
    hideStripLoading();
    if (!state.currentStrip) {
      dom.stripPlaceholder.hidden = false;
      dom.stripPreview.hidden = true;
    }
    dom.stripError.hidden = false;
    dom.stripError.innerHTML = "";
    const text = document.createElement("span");
    text.textContent = message;
    const retry = document.createElement("button");
    retry.type = "button";
    retry.className = "text-button";
    retry.style.marginLeft = "10px";
    retry.textContent = "Try again";
    retry.addEventListener("click", () => renderStrip({ immediate: true }));
    dom.stripError.append(text, retry);
    dom.stripMeta.textContent = "render failed";
    showToast(message, "error", 6000);
  }

  async function renderStrip({ scrollAfter = false, immediate = false } = {}) {
    if (state.photos.length !== 4) {
      showToast("Take four photos before making a strip.", "error");
      return;
    }

    if (!immediate) {
      queueRender();
      return;
    }

    window.clearTimeout(state.renderTimer);
    if (state.renderAbort) state.renderAbort.abort();
    const controller = new AbortController();
    state.renderAbort = controller;
    const token = ++state.renderToken;
    const firstRender = !state.currentStrip;

    showStripLoading();
    setBusy(dom.stripStage, true);

    try {
      const response = await fetch("/api/render", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildRenderPayload()),
        signal: controller.signal,
      });
      const data = await readJsonResponse(response);
      if (token !== state.renderToken) return;

      await preloadImage(data.strip.url);
      if (token !== state.renderToken) return;

      state.currentStrip = data.strip;
      state.individualPhotos = data.photos || [];

      dom.stripPreview.src = data.strip.url;
      dom.stripPreview.hidden = false;
      dom.stripPlaceholder.hidden = true;
      dom.stripLoading.hidden = true;
      dom.stripMeta.textContent = `${TEMPLATE_MAP[state.template]?.name || "Custom"} · ${FILTER_MAP[state.filter]?.name || "Normal"}`;
      dom.stripDimensions.textContent = `${data.width} × ${data.height} px`;
      dom.stripError.hidden = true;
      dom.downloadCurrentBtn.href = data.strip.downloadUrl;
      dom.downloadCurrentBtn.download = data.strip.filename;
      dom.downloadCurrentBtn.hidden = false;
      dom.finalizeBtn.disabled = false;

      updateResults(data);
      if (scrollAfter && firstRender) {
        await wait(250);
        $("#customize").scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } catch (error) {
      if (error.name === "AbortError") return;
      console.error("Render failed", error);
      if (token === state.renderToken) {
        showStripError(error.message || "The strip could not be rendered.");
      }
    } finally {
      if (token === state.renderToken) {
        hideStripLoading();
        setBusy(dom.stripStage, false);
        state.renderAbort = null;
      }
    }
  }

  function resetStripPreview() {
    state.renderToken += 1;
    if (state.renderAbort) {
      state.renderAbort.abort();
      state.renderAbort = null;
    }
    window.clearTimeout(state.renderTimer);
    dom.stripPreview.hidden = true;
    dom.stripPreview.removeAttribute("src");
    dom.stripPlaceholder.hidden = false;
    dom.stripLoading.hidden = true;
    dom.stripError.hidden = true;
    dom.stripMeta.textContent = "waiting for 4 photos";
    dom.stripDimensions.textContent = "— × — px";
    dom.downloadCurrentBtn.hidden = true;
    dom.downloadCurrentBtn.removeAttribute("href");
    dom.finalizeBtn.disabled = true;
    dom.stripStage.classList.remove("is-updating");
    state.currentStrip = null;
    state.individualPhotos = [];
  }

  /* -------------------------------------------------------
     Results
     ------------------------------------------------------- */

  function updateResults(data) {
    dom.resultPlaceholder.hidden = true;
    dom.resultImage.src = data.strip.url;
    dom.resultImage.hidden = false;
    dom.downloadStripBtn.href = data.strip.downloadUrl;
    dom.downloadStripBtn.download = data.strip.filename;
    dom.downloadStripBtn.hidden = false;
    dom.resultCustomizeBtn.disabled = false;
    dom.resultMeta.textContent = `JPEG · ${data.width} × ${data.height} px · 4 photos · quality 94`;

    dom.individualPhotos.innerHTML = "";
    (data.photos || []).forEach((photo, index) => {
      const card = document.createElement("div");
      card.className = "individual-card";
      card.style.animationDelay = `${index * 70}ms`;
      const image = new Image();
      image.src = photo.url;
      image.alt = `Individual photo ${index + 1}`;
      image.loading = "lazy";
      const number = document.createElement("span");
      number.className = "frame-number";
      number.textContent = String(index + 1).padStart(2, "0");
      const link = document.createElement("a");
      link.href = photo.downloadUrl;
      link.download = photo.filename;
      link.innerHTML = '<svg><use href="#icon-download"/></svg> save';
      card.append(image, number, link);
      dom.individualPhotos.appendChild(card);
    });
  }

  function clearResults() {
    dom.resultImage.hidden = true;
    dom.resultImage.removeAttribute("src");
    dom.resultPlaceholder.hidden = false;
    dom.downloadStripBtn.hidden = true;
    dom.downloadStripBtn.removeAttribute("href");
    dom.resultCustomizeBtn.disabled = true;
    dom.resultMeta.textContent = "JPEG · high quality · 4 photos";
    dom.individualPhotos.innerHTML = '<div class="individual-empty">Your four frames will appear here.</div>';
  }

  /* -------------------------------------------------------
     Event wiring
     ------------------------------------------------------- */

  function wireEvents() {
    dom.enableCameraBtn.addEventListener("click", () => startCamera());
    dom.retryCameraBtn.addEventListener("click", () => startCamera());
    dom.startBoothBtn.addEventListener("click", () => {
      $("#studio").scrollIntoView({ behavior: "smooth", block: "start" });
      if (!state.cameraOn) window.setTimeout(() => startCamera(), 450);
    });
    dom.headerBoothBtn.addEventListener("click", (event) => {
      event.preventDefault();
      $("#studio").scrollIntoView({ behavior: "smooth", block: "start" });
      if (!state.cameraOn) window.setTimeout(() => startCamera(), 450);
    });

    dom.cameraSelect.addEventListener("change", () => {
      const deviceId = dom.cameraSelect.value;
      if (deviceId && deviceId !== state.deviceId) startCamera(deviceId);
    });
    dom.switchCameraBtn.addEventListener("click", switchCamera);
    dom.mirrorBtn.addEventListener("click", toggleMirror);
    dom.captureBtn.addEventListener("click", () => {
      if (state.photos.length === 4 && !state.capturing) {
        retakeSession({ scroll: false });
      }
      startCaptureSequence();
    });
    dom.retakeBtn.addEventListener("click", () => retakeSession());

    $$("[data-countdown]").forEach((button) => {
      button.addEventListener("click", () => {
        state.countdown = Number(button.dataset.countdown) || 3;
        $$("[data-countdown]").forEach((other) => other.classList.toggle("is-selected", other === button));
      });
    });

    dom.filterIntensityRange.addEventListener("input", () => {
      state.filterIntensity = Number(dom.filterIntensityRange.value);
      dom.filterIntensityValue.textContent = `${state.filterIntensity}%`;
      setRangeProgress(dom.filterIntensityRange);
      queueRender();
    });

    dom.spacingRange.addEventListener("input", () => {
      state.options.spacing = Number(dom.spacingRange.value);
      dom.spacingValue.textContent = String(state.options.spacing);
      setRangeProgress(dom.spacingRange);
      queueRender();
    });

    dom.photoScaleRange.addEventListener("input", () => {
      state.options.photoScale = Number(dom.photoScaleRange.value);
      dom.photoScaleValue.textContent = `${state.options.photoScale}%`;
      setRangeProgress(dom.photoScaleRange);
      queueRender();
    });

    dom.backgroundInput.addEventListener("input", () => {
      state.options.background = dom.backgroundInput.value;
      dom.backgroundValue.textContent = state.options.background.toUpperCase();
      queueRender();
    });

    dom.borderInput.addEventListener("input", () => {
      state.options.border = dom.borderInput.value;
      dom.borderValue.textContent = state.options.border.toUpperCase();
      queueRender();
    });

    $$("[data-orientation]").forEach((button) => {
      button.addEventListener("click", () => {
        state.options.orientation = button.dataset.orientation;
        updateOrientationSelection();
        queueRender();
      });
    });

    dom.decorationToggle.addEventListener("change", () => {
      state.options.decoration = dom.decorationToggle.checked;
      queueRender();
    });
    dom.showDateToggle.addEventListener("change", () => {
      state.options.showDate = dom.showDateToggle.checked;
      queueRender();
    });
    dom.showHeaderToggle.addEventListener("change", () => {
      state.options.showHeader = dom.showHeaderToggle.checked;
      queueRender();
    });

    dom.captionInput.addEventListener("input", () => {
      state.options.caption = dom.captionInput.value;
      updateCaptionCount();
      queueRender();
    });
    dom.dateInput.addEventListener("input", () => {
      state.options.dateText = dom.dateInput.value;
      queueRender();
    });

    dom.finalizeBtn.addEventListener("click", () => {
      if (!state.currentStrip) return;
      $("#results").scrollIntoView({ behavior: "smooth", block: "start" });
      showToast("Your little keepsake is ready to download.", "success", 3000);
    });
    dom.resultCustomizeBtn.addEventListener("click", () => {
      $("#customize").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    dom.resultRetakeBtn.addEventListener("click", () => retakeSession());

    dom.startRecordBtn.addEventListener("click", startRecording);
    dom.stopRecordBtn.addEventListener("click", stopRecording);

    dom.cameraVideo.addEventListener("loadedmetadata", updateCameraResolution);
    window.addEventListener("resize", updateCameraResolution, { passive: true });

    if (!isRecordingSupported()) {
      dom.startRecordBtn.disabled = true;
      dom.recordingSupportNote.textContent =
        "This browser doesn't support in-browser recording. Try Chrome, Edge or Firefox for video keepsakes.";
      dom.recordingSupportNote.style.color = "#a85762";
    }
  }

  /* -------------------------------------------------------
     Page chrome: nav, reveal, scroll
     ------------------------------------------------------- */

  function setupNavigation() {
    const sections = ["home", "studio", "customize", "results"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const navObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        dom.navLinks.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === `#${visible.target.id}`);
        });
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0.02, 0.2, 0.5] }
    );
    sections.forEach((section) => navObserver.observe(section));
  }

  function setupReveal() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.body.classList.add("motion-ready");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    $$(".reveal").forEach((element) => observer.observe(element));
  }

  function setupHeaderState() {
    const onScroll = () => dom.header.classList.toggle("is-scrolled", window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* -------------------------------------------------------
     Init
     ------------------------------------------------------- */

  function init() {
    populateFilters();
    populateVibes();
    populateTemplates();
    wireEvents();
    setupNavigation();
    setupReveal();
    setupHeaderState();

    state.options.dateText = defaultDateText();
    dom.dateInput.value = state.options.dateText;
    dom.captionInput.value = state.options.caption;
    updateCaptionCount();

    // A coherent first look: the coquette preset without overwriting the
    // caption the user sees in the HTML.
    applyVibe("coquette", { announce: false, applyCaption: false, render: false });
    state.options.caption = dom.captionInput.value;
    syncControlsFromState();

    dom.cameraVideo.classList.toggle("is-mirrored", state.mirror);
    dom.mirrorBtn.setAttribute("aria-pressed", "true");
    dom.mirrorBadge.hidden = true;
    applyPreviewFilter();
    updateCaptureProgress();
    clearResults();
    setRecordingUI(false);

    if (!navigator.mediaDevices?.getUserMedia) {
      dom.cameraOffTitle.textContent = "Camera not supported";
      dom.cameraOffMessage.textContent =
        "This browser can't access a webcam. Please open the booth in a recent version of Chrome, Edge, Firefox or Safari.";
      dom.enableCameraBtn.disabled = true;
    }

    // Prime device labels when permission has already been granted. This does
    // not open the camera by itself.
    if (navigator.permissions?.query) {
      navigator.permissions
        .query({ name: "camera" })
        .then((permission) => {
          if (permission.state === "granted") refreshDevices();
        })
        .catch(() => {});
    }

    window.addEventListener("pagehide", () => {
      if (state.stream) state.stream.getTracks().forEach((track) => track.stop());
      if (state.videoLocalUrl) URL.revokeObjectURL(state.videoLocalUrl);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
