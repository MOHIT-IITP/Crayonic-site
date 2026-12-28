"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { buildIconSvg, downloadIconPng, downloadIconSvg } from "./download-svg";
import { OPEN_ICON_DETAILS_EVENT } from "./icon-events";
import { ICON_CATALOG, type IconMeta } from "./icon-manifest";

type IconVariant = "original" | "outline";
type FrameworkTab = "react" | "js";

const originalIcons = ICON_CATALOG.filter((entry) => !entry.isOutline);
const outlineIcons = ICON_CATALOG.filter((entry) => entry.isOutline);
const iconByName = new Map(ICON_CATALOG.map((entry) => [entry.name, entry]));

const GALLERY_FILTER_ID = "crayonic-gallery-outline-tint";
const MODAL_FILTER_ID = "crayonic-modal-outline-tint";

const COLOR_PRESETS: Array<{ label: string; value: string }> = [
  { label: "Black", value: "#111111" },
  { label: "Red", value: "#e53935" },
  { label: "Orange", value: "#ea580c" },
  { label: "Yellow", value: "#eab308" },
  { label: "Green", value: "#16a34a" },
  { label: "Sky", value: "#25a6e9" },
  { label: "Blue", value: "#2563eb" },
  { label: "Pink", value: "#e91e8c" },
];

const SIZE_STOPS = [16, 24, 32, 48, 64, 72, 84, 96];
const ROTATE_TICKS = Array.from({ length: 25 }, (_, i) => i);

const ICONS_PER_PAGE = 28;

function formatIconTitle(name: string): string {
  return name
    .replace(/OutlineIcon$/, " Outline")
    .replace(/Icon$/, "")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .trim();
}

function getRelatedIcons(icon: IconMeta, count = 5): IconMeta[] {
  const pool = icon.isOutline ? outlineIcons : originalIcons;
  const idx = pool.findIndex((entry) => entry.name === icon.name);
  if (idx === -1 || pool.length <= 1) return [];
  const results: IconMeta[] = [];
  for (let offset = 1; results.length < count && offset < pool.length; offset += 1) {
    results.push(pool[(idx + offset) % pool.length]);
  }
  return results;
}

function getIconPair(entry: IconMeta): {
  original: IconMeta | null;
  outline: IconMeta | null;
} {
  if (entry.isOutline) {
    const originalName = entry.name.replace(/OutlineIcon$/, "Icon");
    return {
      original: iconByName.get(originalName) ?? null,
      outline: entry,
    };
  }
  const outlineName = entry.name.replace(/Icon$/, "OutlineIcon");
  return {
    original: entry,
    outline: iconByName.get(outlineName) ?? null,
  };
}

function getPageNumbers(currentPage: number, totalPages: number): Array<number | "ellipsis"> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages: Array<number | "ellipsis"> = [1];

  if (currentPage > 3) {
    pages.push("ellipsis");
  }

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  for (let page = start; page <= end; page += 1) {
    pages.push(page);
  }

  if (currentPage < totalPages - 2) {
    pages.push("ellipsis");
  }

  pages.push(totalPages);
  return pages;
}

function TintFilterDef({ id, color }: { id: string; color: string | null }) {
  if (!color) return null;
  return (
    <svg className="svg-filter-defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <filter id={id} colorInterpolationFilters="sRGB">
          <feColorMatrix
            in="SourceGraphic"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -0.2126 -0.7152 -0.0722 1 0"
            result="inkMask"
          />
          <feFlood floodColor={color} result="flood" />
          <feComposite in="flood" in2="inkMask" operator="in" />
        </filter>
      </defs>
    </svg>
  );
}

function ColorPickerControls({
  selectedColor,
  onChange,
  idPrefix,
}: {
  selectedColor: string | null;
  onChange: (color: string | null) => void;
  idPrefix: string;
}) {
  const customInputValue = selectedColor ?? "#23231f";

  return (
    <div className="color-swatches" role="group" aria-label="Outline color">
      <button
        type="button"
        className={`color-swatch color-swatch-default${selectedColor === null ? " is-active" : ""}`}
        aria-pressed={selectedColor === null}
        title="Default color"
        aria-label="Default outline color"
        onClick={() => onChange(null)}
      >
        <span aria-hidden="true">×</span>
      </button>
      {COLOR_PRESETS.map((preset) => {
        const isActive = selectedColor?.toLowerCase() === preset.value.toLowerCase();
        return (
          <button
            key={preset.value}
            type="button"
            className={`color-swatch${isActive ? " is-active" : ""}`}
            style={{ backgroundColor: preset.value }}
            aria-pressed={isActive}
            aria-label={`${preset.label} (${preset.value})`}
            title={`${preset.label} (${preset.value})`}
            onClick={() => onChange(preset.value)}
          />
        );
      })}
      <label
        className="color-swatch-custom"
        htmlFor={`${idPrefix}-custom-color`}
        title="Choose custom color"
      >
        <input
          id={`${idPrefix}-custom-color`}
          type="color"
          value={customInputValue}
          onChange={(event) => onChange(event.target.value)}
          aria-label="Custom outline color"
        />
        <span
          className="color-swatch-custom-ring"
          style={{
            background:
              selectedColor &&
              !COLOR_PRESETS.some(
                (preset) => preset.value.toLowerCase() === selectedColor.toLowerCase(),
              )
                ? selectedColor
                : "conic-gradient(#f26c3d, #f6d66f, #16a34a, #2563eb, #7c3aed, #e11d48, #f26c3d)",
          }}
          aria-hidden="true"
        />
      </label>
    </div>
  );
}

export default function IconGallery() {
  const [selected, setSelected] = useState<IconMeta | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [variant, setVariant] = useState<IconVariant>("original");
  const [outlineColor, setOutlineColor] = useState<string | null>(null);
  const galleryTopRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const resultButtonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeCatalog = variant === "outline" ? outlineIcons : originalIcons;
  const totalPages = Math.max(1, Math.ceil(activeCatalog.length / ICONS_PER_PAGE));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = (safeCurrentPage - 1) * ICONS_PER_PAGE;
  const endIndex = Math.min(startIndex + ICONS_PER_PAGE, activeCatalog.length);
  const visibleIcons = activeCatalog.slice(startIndex, endIndex);
  const pageNumbers = getPageNumbers(safeCurrentPage, totalPages);

  function goToPage(page: number) {
    const nextPage = Math.min(Math.max(1, page), totalPages);
    if (nextPage === safeCurrentPage) return;
    setCurrentPage(nextPage);
    galleryTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function switchVariant(nextVariant: IconVariant) {
    if (nextVariant === variant) return;
    setVariant(nextVariant);
    setCurrentPage(1);
  }

  useEffect(() => {
    function handleGlobalKeys(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSelected(null);
        setQuery("");
        setActiveIndex(0);
        setPaletteOpen(true);
      }
      if (event.key === "Escape") {
        setSelected(null);
        setPaletteOpen(false);
      }
    }

    function handleOpenIconDetails(event: Event) {
      const iconName = (event as CustomEvent<string>).detail;
      const icon = iconByName.get(iconName);
      if (!icon) return;

      setSelected(icon);
      setPaletteOpen(false);
      setQuery("");
    }

    window.addEventListener("keydown", handleGlobalKeys);
    window.addEventListener(OPEN_ICON_DETAILS_EVENT, handleOpenIconDetails);
    return () => {
      window.removeEventListener("keydown", handleGlobalKeys);
      window.removeEventListener(OPEN_ICON_DETAILS_EVENT, handleOpenIconDetails);
    };
  }, []);

  const matchingIcons = useMemo(() => {
    if (!paletteOpen) return [];
    const normalized = query.trim().toLowerCase();
    if (!normalized) return ICON_CATALOG;
    return ICON_CATALOG.filter(({ name }) =>
      name.toLowerCase().includes(normalized),
    );
  }, [paletteOpen, query]);

  function chooseIcon(icon: IconMeta) {
    setSelected(icon);
    setPaletteOpen(false);
    setQuery("");
  }

  function focusResult(index: number) {
    if (matchingIcons.length === 0) return;
    const nextIndex = (index + matchingIcons.length) % matchingIcons.length;
    setActiveIndex(nextIndex);
    resultButtonRefs.current[nextIndex]?.focus();
  }

  return (
    <>
      <TintFilterDef id={GALLERY_FILTER_ID} color={variant === "outline" ? outlineColor : null} />

      <div className="gallery-tools" ref={galleryTopRef}>
        <div className="gallery-tools-left">
          <div className="variant-toggle" role="tablist" aria-label="Icon style">
            <button
              type="button"
              role="tab"
              aria-selected={variant === "original"}
              className={`variant-tab${variant === "original" ? " is-active" : ""}`}
              onClick={() => switchVariant("original")}
            >
              <span>Original</span>
              <span className="variant-count">{originalIcons.length}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={variant === "outline"}
              className={`variant-tab${variant === "outline" ? " is-active" : ""}`}
              onClick={() => switchVariant("outline")}
            >
              <span>Outline</span>
              <span className="variant-count">{outlineIcons.length}</span>
            </button>
          </div>

          <p className="gallery-range" aria-live="polite">
            Showing <strong>{startIndex + 1}–{endIndex}</strong> of <strong>{activeCatalog.length}</strong>
          </p>
        </div>

        <button className="gallery-search-trigger" type="button" onClick={() => {
          setQuery("");
          setActiveIndex(0);
          setPaletteOpen(true);
        }}>
          <span className="search-glyph" aria-hidden="true">⌕</span>
          <span>Search icons</span>
          <kbd><span>Ctrl</span><span>K</span></kbd>
        </button>
      </div>

      {variant === "outline" && (
        <div className="outline-color-bar">
          <span className="outline-color-label">Color</span>
          <ColorPickerControls
            selectedColor={outlineColor}
            onChange={setOutlineColor}
            idPrefix="gallery"
          />
          <span className="outline-color-value">
            {outlineColor ? outlineColor.toUpperCase() : "Default"}
          </span>
        </div>
      )}

      <div className="icon-row">
        {visibleIcons.map((entry, index) => {
          const { name, isOutline } = entry;
          const iconNumber = startIndex + index + 1;
          const tintStyle =
            isOutline && outlineColor
              ? { filter: `url(#${GALLERY_FILTER_ID})` }
              : undefined;
          return (
            <button
              className={`icon-card card-${index % 3}`}
              key={name}
              type="button"
              aria-haspopup="dialog"
              aria-label={`View ${name} details`}
              onClick={() => chooseIcon(entry)}
            >
              <span className="icon-art">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/icons/${name}.webp`}
                  width={56}
                  height={56}
                  loading="lazy"
                  decoding="async"
                  alt={name.replace(/(?:Outline)?Icon$/, "")}
                  style={tintStyle}
                />
              </span>
              <span className="icon-caption"><span>{name}</span><span className="icon-index">{String(iconNumber).padStart(2, "0")}</span></span>
            </button>
          );
        })}
      </div>

      {totalPages > 1 && (
        <nav className="pagination" aria-label="Icon collection pagination">
          <p className="pagination-summary">
            Page <strong>{safeCurrentPage}</strong> of <strong>{totalPages}</strong>
          </p>
          <div className="pagination-controls">
            <button
              className="pagination-button pagination-nav"
              type="button"
              onClick={() => goToPage(safeCurrentPage - 1)}
              disabled={safeCurrentPage === 1}
              aria-label="Previous page"
            >
              <span aria-hidden="true">←</span>
              <span>Prev</span>
            </button>

            <div className="pagination-pages">
              {pageNumbers.map((page, index) =>
                page === "ellipsis" ? (
                  <span className="pagination-ellipsis" key={`ellipsis-${index}`} aria-hidden="true">
                    …
                  </span>
                ) : (
                  <button
                    key={page}
                    type="button"
                    className={`pagination-button pagination-page${page === safeCurrentPage ? " is-active" : ""}`}
                    aria-current={page === safeCurrentPage ? "page" : undefined}
                    aria-label={`Page ${page}`}
                    onClick={() => goToPage(page)}
                  >
                    {page}
                  </button>
                ),
              )}
            </div>

            <button
              className="pagination-button pagination-nav"
              type="button"
              onClick={() => goToPage(safeCurrentPage + 1)}
              disabled={safeCurrentPage === totalPages}
              aria-label="Next page"
            >
              <span>Next</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </nav>
      )}

      {paletteOpen && (
        <div className="command-backdrop" onClick={() => setPaletteOpen(false)}>
          <section
            className="command-palette"
            role="dialog"
            aria-modal="true"
            aria-labelledby="command-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h3 id="command-title" className="sr-only">Search Crayonic icons</h3>
            <label className="command-search-box">
              <span className="search-glyph" aria-hidden="true">⌕</span>
              <input
                ref={searchInputRef}
                autoFocus
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={(event) => {
                  if (event.key === "ArrowDown" && matchingIcons.length > 0) {
                    event.preventDefault();
                    focusResult(activeIndex);
                  } else if (event.key === "ArrowUp" && matchingIcons.length > 0) {
                    event.preventDefault();
                    focusResult(activeIndex === 0 ? matchingIcons.length - 1 : activeIndex - 1);
                  } else if (event.key === "Enter" && matchingIcons[activeIndex]) {
                    event.preventDefault();
                    chooseIcon(matchingIcons[activeIndex]);
                  }
                }}
                placeholder="Search icons…"
                aria-label="Search icons"
              />
              <kbd>ESC</kbd>
            </label>
            <div className="command-results" aria-label="Matching icons">
              {matchingIcons.length > 0 ? matchingIcons.map((icon, index) => (
                  <button
                    className="command-result"
                    type="button"
                    key={icon.name}
                    ref={(element) => { resultButtonRefs.current[index] = element; }}
                    onFocus={() => setActiveIndex(index)}
                    onKeyDown={(event) => {
                      if (event.key === "ArrowDown") {
                        event.preventDefault();
                        focusResult(index + 1);
                      } else if (event.key === "ArrowUp") {
                        event.preventDefault();
                        if (index === 0) searchInputRef.current?.focus();
                        else focusResult(index - 1);
                      } else if (event.key === "Home") {
                        event.preventDefault();
                        focusResult(0);
                      } else if (event.key === "End") {
                        event.preventDefault();
                        focusResult(matchingIcons.length - 1);
                      }
                    }}
                    onClick={() => chooseIcon(icon)}
                  >
                    <span className="command-result-icon">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`/icons/${icon.name}.webp`}
                        width={22}
                        height={22}
                        loading="lazy"
                        decoding="async"
                        alt=""
                        aria-hidden="true"
                      />
                    </span>
                    <span>{icon.name}</span>
                    {icon.isOutline && <span className="command-result-badge">Outline</span>}
                    <span className="command-result-hint">View details ↗</span>
                  </button>
              )) : (
                <p className="command-empty">No icons match “{query}”.</p>
              )}
            </div>
            <div className="command-footer"><span>{matchingIcons.length} {matchingIcons.length === 1 ? "icon" : "icons"}</span><span>{ICON_CATALOG.length} icons · Choose one to view its code</span></div>
          </section>
        </div>
      )}

      {selected && (
        <IconInspectorModal
          key={selected.name}
          initialIcon={selected}
          initialColor={outlineColor}
          onColorChange={setOutlineColor}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
}

function getUsageSnippet(
  framework: FrameworkTab,
  name: string,
  label: string,
  size: number,
  rotation: number,
): string {
  if (framework === "react") {
    const props = [`size={${size}}`];
    if (rotation !== 0) {
      props.push(`style={{ transform: "rotate(${rotation}deg)" }}`);
    }
    return `import { ${name} } from "crayonic";\n\n<${name} ${props.join(" ")} />`;
  }
  const styleAttr = rotation !== 0 ? ` style="transform: rotate(${rotation}deg)"` : "";
  return `<img src="/icons/${name}.webp" alt="${label}" width="${size}" height="${size}"${styleAttr} />`;
}

function IconInspectorModal({
  initialIcon,
  initialColor,
  onColorChange,
  onClose,
}: {
  initialIcon: IconMeta;
  initialColor: string | null;
  onColorChange: (color: string | null) => void;
  onClose: () => void;
}) {
  const [activeIcon, setActiveIcon] = useState<IconMeta>(initialIcon);
  const [history, setHistory] = useState<IconMeta[]>([]);
  const [outlineColor, setOutlineColor] = useState<string | null>(initialColor);
  const [darkPreview, setDarkPreview] = useState(false);
  const [framework, setFramework] = useState<FrameworkTab>("react");
  const [copiedCode, setCopiedCode] = useState(false);
  const [svgCopyState, setSvgCopyState] = useState<"idle" | "copying" | "done" | "error">("idle");
  const [svgDownloadState, setSvgDownloadState] = useState<"idle" | "downloading" | "done" | "error">("idle");
  const [pngDownloadState, setPngDownloadState] = useState<"idle" | "downloading" | "done" | "error">("idle");
  const [previewSize, setPreviewSize] = useState(48);
  const [previewRotation, setPreviewRotation] = useState(0);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const pair = getIconPair(activeIcon);
  const relatedIcons = useMemo(() => getRelatedIcons(activeIcon, 5), [activeIcon]);

  useEffect(() => {
    closeButtonRef.current?.focus();
  }, []);

  function navigateToIcon(nextIcon: IconMeta) {
    if (nextIcon.name === activeIcon.name) return;
    setHistory((prev) => [...prev, activeIcon]);
    setActiveIcon(nextIcon);
  }

  function handleBack() {
    if (history.length > 0) {
      const previous = history[history.length - 1];
      setHistory((prev) => prev.slice(0, -1));
      setActiveIcon(previous);
      return;
    }
    onClose();
  }

  function updateColor(nextColor: string | null) {
    setOutlineColor(nextColor);
    onColorChange(nextColor);
    if (nextColor !== null && !activeIcon.isOutline && pair.outline) {
      setActiveIcon(pair.outline);
    } else if (nextColor === null && activeIcon.isOutline && pair.original) {
      setActiveIcon(pair.original);
    }
  }

  async function handleCopyCode(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      setCopiedCode(false);
    }
  }

  async function handleCopySvg() {
    setSvgCopyState("copying");
    try {
      const svg = await buildIconSvg({
        name: activeIcon.name,
        size: previewSize,
        rotation: previewRotation,
        color: activeIcon.isOutline ? outlineColor : null,
      });
      await navigator.clipboard.writeText(svg);
      setSvgCopyState("done");
      window.setTimeout(() => setSvgCopyState("idle"), 1800);
    } catch {
      setSvgCopyState("error");
      window.setTimeout(() => setSvgCopyState("idle"), 2000);
    }
  }

  async function handleDownloadSvg() {
    setSvgDownloadState("downloading");
    try {
      await downloadIconSvg({
        name: activeIcon.name,
        size: previewSize,
        rotation: previewRotation,
        color: activeIcon.isOutline ? outlineColor : null,
      });
      setSvgDownloadState("done");
      window.setTimeout(() => setSvgDownloadState("idle"), 1800);
    } catch {
      setSvgDownloadState("error");
      window.setTimeout(() => setSvgDownloadState("idle"), 2000);
    }
  }

  async function handleDownloadPng() {
    setPngDownloadState("downloading");
    try {
      await downloadIconPng({
        name: activeIcon.name,
        size: previewSize,
        rotation: previewRotation,
        color: activeIcon.isOutline ? outlineColor : null,
      });
      setPngDownloadState("done");
      window.setTimeout(() => setPngDownloadState("idle"), 1800);
    } catch {
      setPngDownloadState("error");
      window.setTimeout(() => setPngDownloadState("idle"), 2000);
    }
  }

  const activeTitle = formatIconTitle(activeIcon.name);
  const activeLabel = activeIcon.name.replace(/(?:Outline)?Icon$/, "");
  const isTinted = activeIcon.isOutline && Boolean(outlineColor);
  const selectedPreset = COLOR_PRESETS.find(
    (preset) => preset.value.toLowerCase() === outlineColor?.toLowerCase(),
  );
  const colorLabel = isTinted
    ? selectedPreset?.label ?? outlineColor!.toUpperCase()
    : "Original";

  const sizeStopIndex = Math.max(
    0,
    SIZE_STOPS.reduce((closest, val, idx) =>
      Math.abs(val - previewSize) < Math.abs(SIZE_STOPS[closest] - previewSize) ? idx : closest,
    0),
  );
  const sizePercent = (sizeStopIndex / (SIZE_STOPS.length - 1)) * 100;
  const rotationPercent = ((previewRotation + 180) / 360) * 100;

  const previewStyle = {
    transform: `rotate(${previewRotation}deg)`,
    ...(isTinted ? { filter: `url(#${MODAL_FILTER_ID})` } : {}),
  };

  const usageCode = getUsageSnippet(framework, activeIcon.name, activeLabel, previewSize, previewRotation);

  return (
    <div className="icon-modal-backdrop" onClick={onClose}>
      <TintFilterDef id={MODAL_FILTER_ID} color={isTinted ? outlineColor : null} />
      <section
        className="icon-modal inspector-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="icon-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="inspector-header">
          <div className="inspector-header-left">
            <button
              className="inspector-icon-btn"
              type="button"
              onClick={handleBack}
              aria-label={history.length > 0 ? "Back to previous icon" : "Back to gallery"}
              title={history.length > 0 ? "Back" : "Close"}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 12H5m0 0l6 6m-6-6l6-6" />
              </svg>
            </button>
            <h3 id="icon-modal-title">{activeTitle}</h3>
          </div>
          <div className="inspector-header-actions">
            <button
              ref={closeButtonRef}
              className="inspector-icon-btn"
              type="button"
              onClick={onClose}
              aria-label="Close icon details"
              title="Close"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
        </header>

        <div className="inspector-body">
          <div
            className={`preview-canvas${darkPreview ? " is-dark" : ""}`}
            aria-label={`${activeLabel} preview`}
          >
            <button
              type="button"
              className="preview-theme-toggle"
              onClick={() => setDarkPreview((prev) => !prev)}
              aria-label={darkPreview ? "Switch preview to light background" : "Switch preview to dark background"}
              title={darkPreview ? "Light preview" : "Dark preview"}
            >
              {darkPreview ? (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 3v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4l1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4l1.4-1.4" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />
                </svg>
              )}
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/icons/${activeIcon.name}.webp`}
              width={previewSize}
              height={previewSize}
              decoding="async"
              alt={activeLabel}
              style={previewStyle}
            />
          </div>

          <div className="preview-controls">
            <div className="preview-control-row">
              <label className="control-label-with-icon" htmlFor="preview-size">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 15l11-11 5 5-11 11H4v-5z" />
                  <path d="M11 8l2 2m-5 1l2 2" />
                </svg>
                <span>Size</span>
              </label>
              <div className="size-slider-wrap">
                <div className="size-slider-track" aria-hidden="true">
                  <div className="size-slider-dots">
                    {SIZE_STOPS.map((stop, idx) => (
                      <span
                        key={stop}
                        className={`size-slider-dot${idx <= sizeStopIndex ? " is-covered" : ""}`}
                      />
                    ))}
                  </div>
                  <div
                    className="size-slider-fill"
                    style={{ width: `calc(${sizePercent}% + ${(1 - sizePercent / 100) * 26}px)` }}
                  />
                  <div
                    className="size-slider-thumb"
                    style={{ left: `calc(${sizePercent}% - ${(sizePercent / 100) * 26}px)` }}
                  />
                </div>
                <input
                  id="preview-size"
                  className="size-slider-input"
                  type="range"
                  min={0}
                  max={SIZE_STOPS.length - 1}
                  step={1}
                  value={sizeStopIndex}
                  onChange={(event) => setPreviewSize(SIZE_STOPS[Number(event.target.value)])}
                  aria-valuetext={`${previewSize}px`}
                />
              </div>
              <output htmlFor="preview-size">{previewSize}px</output>
            </div>

            <div className="preview-control-row">
              <label className="control-label-with-icon" htmlFor="preview-rotation">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 12a8 8 0 1 1 2.3 5.7" />
                  <path d="M4 7v5h5" />
                </svg>
                <span>Rotate</span>
              </label>
              <div className="rotate-ruler-pill">
                <button
                  type="button"
                  className="rotate-step-btn"
                  onClick={() => setPreviewRotation((prev) => Math.max(-180, prev - 15))}
                  aria-label="Rotate 15 degrees counter-clockwise"
                  title="-15°"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 12a7 7 0 1 0 2.1-5" />
                    <path d="M5 6v4h4" />
                  </svg>
                </button>
                <div className="rotate-ruler-track">
                  <div className="rotate-ruler-ticks" aria-hidden="true">
                    {ROTATE_TICKS.map((tick) => {
                      const isMajor = tick % 6 === 0;
                      const isCenter = tick === 12;
                      return (
                        <span
                          key={tick}
                          className={`rotate-tick${isMajor ? " is-major" : ""}${isCenter ? " is-center" : ""}`}
                        />
                      );
                    })}
                  </div>
                  <div
                    className="rotate-ruler-indicator"
                    style={{ left: `${rotationPercent}%` }}
                    aria-hidden="true"
                  />
                  <input
                    id="preview-rotation"
                    className="rotate-ruler-input"
                    type="range"
                    min={-180}
                    max={180}
                    step={1}
                    value={previewRotation}
                    onChange={(event) => setPreviewRotation(Number(event.target.value))}
                    aria-valuetext={`${previewRotation} degrees`}
                  />
                </div>
                <button
                  type="button"
                  className="rotate-step-btn"
                  onClick={() => setPreviewRotation((prev) => Math.min(180, prev + 15))}
                  aria-label="Rotate 15 degrees clockwise"
                  title="+15°"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M19 12a7 7 0 1 1-2.1-5" />
                    <path d="M19 6v4h-4" />
                  </svg>
                </button>
              </div>
              <output htmlFor="preview-rotation">{previewRotation}°</output>
            </div>

            <div className="preview-control-row">
              <span className="control-label-with-icon">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 3a9 9 0 1 0 0 18h1.5a2 2 0 0 0 1.4-3.4l-.4-.4a1.5 1.5 0 0 1 1-2.6H18a3 3 0 0 0 3-3A9 9 0 0 0 12 3z" />
                  <circle cx="8" cy="11" r="1" fill="currentColor" stroke="none" />
                  <circle cx="10.5" cy="7.5" r="1" fill="currentColor" stroke="none" />
                  <circle cx="14.5" cy="7.5" r="1" fill="currentColor" stroke="none" />
                </svg>
                <span>Color</span>
              </span>
              <div className="modal-color-pill" role="group" aria-label="Icon color">
                <button
                  type="button"
                  className={`modal-swatch modal-swatch-original${!isTinted ? " is-active" : ""}`}
                  aria-pressed={!isTinted}
                  aria-label="Original color"
                  title="Original"
                  onClick={() => updateColor(null)}
                />
                {COLOR_PRESETS.map((preset) => {
                  const isActive =
                    isTinted && outlineColor?.toLowerCase() === preset.value.toLowerCase();
                  return (
                    <button
                      key={preset.value}
                      type="button"
                      className={`modal-swatch${isActive ? " is-active" : ""}`}
                      style={{ backgroundColor: preset.value }}
                      aria-pressed={isActive}
                      aria-label={`${preset.label} (${preset.value})`}
                      title={preset.label}
                      onClick={() => updateColor(preset.value)}
                    />
                  );
                })}
              </div>
              <output aria-live="polite">{colorLabel}</output>
            </div>
          </div>

          <div className="inspector-usage-heading">
            <h4>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M8 9l-4 3 4 3m8-6l4 3-4 3" />
              </svg>
              <span>Usage</span>
            </h4>
            <div className="inspector-action-pills">
              <button
                className={`pill-action-btn${svgCopyState === "done" ? " is-done" : ""}${svgCopyState === "error" ? " is-error" : ""}`}
                type="button"
                onClick={() => void handleCopySvg()}
                disabled={svgCopyState === "copying"}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="9" y="9" width="11" height="11" rx="2" />
                  <path d="M15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3" />
                </svg>
                <span>
                  {svgCopyState === "done"
                    ? "Copied"
                    : svgCopyState === "error"
                      ? "Failed"
                      : "Copy SVG"}
                </span>
              </button>
              <button
                className={`pill-action-btn${svgDownloadState === "done" ? " is-done" : ""}${svgDownloadState === "error" ? " is-error" : ""}`}
                type="button"
                onClick={() => void handleDownloadSvg()}
                disabled={svgDownloadState === "downloading"}
                aria-label={`Download ${activeIcon.name}.svg`}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 4v11m0 0l-4-4m4 4l4-4M5 19h14" />
                </svg>
                <span>
                  {svgDownloadState === "done"
                    ? "Saved"
                    : svgDownloadState === "error"
                      ? "Error"
                      : "SVG"}
                </span>
              </button>
              <button
                className={`pill-action-btn${pngDownloadState === "done" ? " is-done" : ""}${pngDownloadState === "error" ? " is-error" : ""}`}
                type="button"
                onClick={() => void handleDownloadPng()}
                disabled={pngDownloadState === "downloading"}
                aria-label={`Download ${activeIcon.name}.png`}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="4" width="18" height="16" rx="2" />
                  <path d="M8 14l2.5-2.5L14 15l2-2 2.5 2.5" />
                  <circle cx="9" cy="8.5" r="1.2" fill="currentColor" stroke="none" />
                </svg>
                <span>
                  {pngDownloadState === "done"
                    ? "Saved"
                    : pngDownloadState === "error"
                      ? "Error"
                      : "PNG"}
                </span>
              </button>
            </div>
          </div>

          <div className="inspector-code-panel">
            <div className="inspector-code-toolbar" role="tablist" aria-label="Framework">
              <div className="inspector-framework-tabs">
                <button
                  type="button"
                  role="tab"
                  aria-selected={framework === "react"}
                  className={`fw-tab${framework === "react" ? " is-active" : ""}`}
                  onClick={() => setFramework("react")}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none" />
                    <ellipse cx="12" cy="12" rx="10" ry="3.8" />
                    <ellipse cx="12" cy="12" rx="10" ry="3.8" transform="rotate(60 12 12)" />
                    <ellipse cx="12" cy="12" rx="10" ry="3.8" transform="rotate(120 12 12)" />
                  </svg>
                  <span>React</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={framework === "js"}
                  className={`fw-tab${framework === "js" ? " is-active" : ""}`}
                  onClick={() => setFramework("js")}
                  aria-label="JavaScript / HTML"
                  title="JavaScript / HTML"
                >
                  <span className="fw-js-badge">JS</span>
                  {framework === "js" && <span>HTML</span>}
                </button>
              </div>
              <button
                className="inspector-code-copy"
                type="button"
                onClick={() => void handleCopyCode(usageCode)}
                aria-label={copiedCode ? "Code copied" : "Copy code snippet"}
                title={copiedCode ? "Copied!" : "Copy code"}
              >
                {copiedCode ? (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 12.5l4.2 4.2L19 7" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="8" y="8" width="12" height="13" rx="2" />
                    <path d="M16 8V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h2" />
                  </svg>
                )}
              </button>
            </div>
            <pre className="inspector-code"><code>{usageCode}</code></pre>
          </div>
        </div>

        {relatedIcons.length > 0 && (
          <footer className="inspector-footer">
            <span className="inspector-related-label">Related</span>
            <div className="inspector-related-list">
              {relatedIcons.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  className="inspector-related-item"
                  onClick={() => navigateToIcon(item)}
                  aria-label={`View ${formatIconTitle(item.name)}`}
                  title={formatIconTitle(item.name)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/icons/${item.name}.webp`}
                    width={28}
                    height={28}
                    loading="lazy"
                    decoding="async"
                    alt=""
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          </footer>
        )}
      </section>
    </div>
  );
}
