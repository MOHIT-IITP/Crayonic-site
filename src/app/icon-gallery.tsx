"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { downloadIconSvg } from "./download-svg";
import { OPEN_ICON_DETAILS_EVENT } from "./icon-events";
import { ICON_CATALOG, type IconMeta } from "./icon-manifest";

type IconVariant = "original" | "outline";

const originalIcons = ICON_CATALOG.filter((entry) => !entry.isOutline);
const outlineIcons = ICON_CATALOG.filter((entry) => entry.isOutline);
const iconByName = new Map(ICON_CATALOG.map((entry) => [entry.name, entry]));

const GALLERY_FILTER_ID = "crayonic-gallery-outline-tint";
const MODAL_FILTER_ID = "crayonic-modal-outline-tint";

const COLOR_PRESETS: Array<{ label: string; value: string }> = [
  { label: "Ink", value: "#23231f" },
  { label: "Orange", value: "#f26c3d" },
  { label: "Blue", value: "#2563eb" },
  { label: "Green", value: "#16a34a" },
  { label: "Rose", value: "#e11d48" },
  { label: "Purple", value: "#7c3aed" },
  { label: "Amber", value: "#d97706" },
];

const ICONS_PER_PAGE = 28;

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
  const [outlineColor, setOutlineColor] = useState<string | null>(initialColor);
  const [copied, setCopied] = useState(false);
  const [downloadState, setDownloadState] = useState<"idle" | "downloading" | "done" | "error">("idle");
  const [previewSize, setPreviewSize] = useState(48);
  const [previewRotation, setPreviewRotation] = useState(0);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const pair = getIconPair(activeIcon);
  const hasBothVariants = Boolean(pair.original && pair.outline);

  useEffect(() => {
    closeButtonRef.current?.focus();
  }, []);

  function updateColor(nextColor: string | null) {
    setOutlineColor(nextColor);
    onColorChange(nextColor);
  }

  async function copyText(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  async function handleDownloadSvg() {
    setDownloadState("downloading");
    try {
      await downloadIconSvg({
        name: activeIcon.name,
        size: previewSize,
        rotation: previewRotation,
        color: activeIcon.isOutline ? outlineColor : null,
      });
      setDownloadState("done");
      window.setTimeout(() => setDownloadState("idle"), 1800);
    } catch {
      setDownloadState("error");
      window.setTimeout(() => setDownloadState("idle"), 2000);
    }
  }

  const activeLabel = activeIcon.name.replace(/(?:Outline)?Icon$/, "");
  const isTinted = activeIcon.isOutline && Boolean(outlineColor);
  const previewStyle = {
    transform: `rotate(${previewRotation}deg)`,
    ...(isTinted ? { filter: `url(#${MODAL_FILTER_ID})` } : {}),
  };

  const rotationProp = previewRotation !== 0
    ? ` style={{ transform: "rotate(${previewRotation}deg)" }}`
    : "";
  const usageCode = [
    `import { ${activeIcon.name} } from "crayonic";`,
    "",
    `<${activeIcon.name} size={${previewSize}} aria-label="${activeLabel}"${rotationProp} />`,
  ].join("\n");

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
          <div>
            <p className="eyebrow">{activeIcon.isOutline ? "CRAYONIC OUTLINE ICON" : "CRAYONIC ICON"}</p>
            <h3 id="icon-modal-title">{activeIcon.name}</h3>
          </div>
          <button ref={closeButtonRef} className="modal-close" type="button" onClick={onClose} aria-label="Close icon details">×</button>
        </header>

        {hasBothVariants && (
          <div className="inspector-variant-row">
            <span className="control-label">Style</span>
            <div className="variant-toggle variant-toggle-compact" role="tablist" aria-label="Icon variant">
              <button
                type="button"
                role="tab"
                aria-selected={!activeIcon.isOutline}
                className={`variant-tab${!activeIcon.isOutline ? " is-active" : ""}`}
                onClick={() => pair.original && setActiveIcon(pair.original)}
              >
                Original
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeIcon.isOutline}
                className={`variant-tab${activeIcon.isOutline ? " is-active" : ""}`}
                onClick={() => pair.outline && setActiveIcon(pair.outline)}
              >
                Outline
              </button>
            </div>
          </div>
        )}

        <div className="preview-canvas" aria-label={`${activeLabel} preview`}>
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
            <label htmlFor="preview-size">Size</label>
            <input id="preview-size" type="range" min="24" max="96" step="4" value={previewSize} onChange={(event) => setPreviewSize(Number(event.target.value))} />
            <output htmlFor="preview-size">{previewSize}px</output>
          </div>
          <div className="preview-control-row">
            <label htmlFor="preview-rotation">Rotate</label>
            <input id="preview-rotation" type="range" min="-180" max="180" step="1" value={previewRotation} onChange={(event) => setPreviewRotation(Number(event.target.value))} />
            <output htmlFor="preview-rotation">{previewRotation}°</output>
          </div>
          {activeIcon.isOutline && (
            <div className="preview-control-row preview-color-row">
              <span className="control-label">Color</span>
              <ColorPickerControls
                selectedColor={outlineColor}
                onChange={updateColor}
                idPrefix="modal"
              />
              <output aria-live="polite">{outlineColor ? outlineColor.toUpperCase() : "Default"}</output>
            </div>
          )}
        </div>

        <div className="inspector-usage-heading">
          <h4>Usage</h4>
          <button
            className={`download-svg-button${downloadState === "done" ? " is-done" : ""}${downloadState === "error" ? " is-error" : ""}`}
            type="button"
            onClick={() => void handleDownloadSvg()}
            disabled={downloadState === "downloading"}
            aria-label={`Download ${activeIcon.name}.svg`}
          >
            {downloadState === "done" ? (
              <>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 12.5l4.2 4.2L19 7" />
                </svg>
                <span>Downloaded!</span>
              </>
            ) : (
              <>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 4v11m0 0l-4-4m4 4l4-4M5 19h14" />
                </svg>
                <span>
                  {downloadState === "downloading"
                    ? "Downloading…"
                    : downloadState === "error"
                      ? "Failed"
                      : "Download SVG"}
                </span>
              </>
            )}
          </button>
        </div>
        <div className="inspector-code-panel">
          <div className="inspector-code-toolbar">
            <span className="code-tab" aria-current="page">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="1.8" fill="#61dafb" />
                <ellipse cx="12" cy="12" rx="10" ry="3.8" />
                <ellipse cx="12" cy="12" rx="10" ry="3.8" transform="rotate(60 12 12)" />
                <ellipse cx="12" cy="12" rx="10" ry="3.8" transform="rotate(120 12 12)" />
              </svg>
              React
            </span>
            <button className="code-copy-button" type="button" onClick={() => copyText(usageCode)} aria-label={copied ? "Code copied" : "Copy React example"} title={copied ? "Copied!" : "Copy code"}>
              {copied ? (
                <span className="code-copied">Copied!</span>
              ) : (
                <>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="8" y="8" width="12" height="13" rx="2" />
                    <path d="M16 8V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h2" />
                  </svg>
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
          <pre className="inspector-code"><code>{usageCode}</code></pre>
        </div>
      </section>
    </div>
  );
}
