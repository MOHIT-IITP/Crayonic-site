"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import * as CrayonicIcons from "crayonic";
import type { IconProps } from "crayonic";
import { OPEN_ICON_DETAILS_EVENT } from "./icon-events";

type IconEntry = { name: string; Icon: ComponentType<IconProps> };

const iconCatalog: IconEntry[] = Object.entries(CrayonicIcons)
  .filter(([name, icon]) => name.endsWith("Icon") && typeof icon === "function")
  .map(([name, Icon]) => ({ name, Icon: Icon as ComponentType<IconProps> }));

const ICONS_PER_PAGE = 28;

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

export default function IconGallery() {
  const [selected, setSelected] = useState<IconEntry | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const galleryTopRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const resultButtonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const totalPages = Math.max(1, Math.ceil(iconCatalog.length / ICONS_PER_PAGE));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = (safeCurrentPage - 1) * ICONS_PER_PAGE;
  const endIndex = Math.min(startIndex + ICONS_PER_PAGE, iconCatalog.length);
  const visibleIcons = iconCatalog.slice(startIndex, endIndex);
  const pageNumbers = getPageNumbers(safeCurrentPage, totalPages);

  function goToPage(page: number) {
    const nextPage = Math.min(Math.max(1, page), totalPages);
    if (nextPage === safeCurrentPage) return;
    setCurrentPage(nextPage);
    galleryTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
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
      const icon = iconCatalog.find((entry) => entry.name === iconName);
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

  const matchingIcons = iconCatalog.filter(({ name }) =>
    name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  function chooseIcon(icon: IconEntry) {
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
      <div className="gallery-tools" ref={galleryTopRef}>
        <p className="gallery-range" aria-live="polite">
          Showing <strong>{startIndex + 1}–{endIndex}</strong> of <strong>{iconCatalog.length}</strong> icons
        </p>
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
      <div className="icon-row">
        {visibleIcons.map(({ name, Icon }, index) => {
          const iconNumber = startIndex + index + 1;
          return (
            <button
              className={`icon-card card-${index % 3}`}
              key={name}
              type="button"
              aria-haspopup="dialog"
              aria-label={`View ${name} details`}
              onClick={() => chooseIcon({ name, Icon })}
            >
              <span className="icon-art"><Icon size={56} aria-label={name.replace("Icon", "")} /></span>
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
              {matchingIcons.length > 0 ? matchingIcons.map((icon, index) => {
                const ResultIcon = icon.Icon;
                return (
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
                    <span className="command-result-icon"><ResultIcon size={28} aria-label={icon.name.replace("Icon", "")} /></span>
                    <span>{icon.name}</span>
                    <span className="command-result-hint">View details ↗</span>
                  </button>
                );
              }) : (
                <p className="command-empty">No icons match “{query}”.</p>
              )}
            </div>
            <div className="command-footer"><span>{matchingIcons.length} {matchingIcons.length === 1 ? "icon" : "icons"}</span><span>{iconCatalog.length} icons · Choose one to view its code</span></div>
          </section>
        </div>
      )}

      {selected && (
        <IconInspectorModal
          key={selected.name}
          icon={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
}

function IconInspectorModal({
  icon,
  onClose,
}: {
  icon: IconEntry;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [previewSize, setPreviewSize] = useState(48);
  const [previewRotation, setPreviewRotation] = useState(0);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeButtonRef.current?.focus();
  }, []);

  async function copyText(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  const SelectedIcon = icon.Icon;
  const rotationProp = previewRotation !== 0
    ? ` style={{ transform: "rotate(${previewRotation}deg)" }}`
    : "";
  const usageCode = [
    `import { ${icon.name} } from "crayonic";`,
    "",
    `<${icon.name} size={${previewSize}} aria-label="${icon.name.replace("Icon", "")}"${rotationProp} />`,
  ].join("\n");

  return (
    <div className="icon-modal-backdrop" onClick={onClose}>
      <section
        className="icon-modal inspector-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="icon-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="inspector-header">
          <div>
            <p className="eyebrow">CRAYONIC ICON</p>
            <h3 id="icon-modal-title">{icon.name}</h3>
          </div>
          <button ref={closeButtonRef} className="modal-close" type="button" onClick={onClose} aria-label="Close icon details">×</button>
        </header>

        <div className="preview-canvas" aria-label={`${icon.name.replace("Icon", "")} preview`}>
          <SelectedIcon
            size={previewSize}
            aria-label={icon.name.replace("Icon", "")}
            style={{ transform: `rotate(${previewRotation}deg)` }}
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
        </div>

        <div className="inspector-usage-heading"><h4>Usage</h4></div>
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
