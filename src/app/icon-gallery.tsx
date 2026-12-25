"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import * as CrayonicIcons from "crayonic";
import type { IconProps } from "crayonic";
import { OPEN_ICON_DETAILS_EVENT } from "./icon-events";

type IconEntry = { name: string; Icon: ComponentType<IconProps> };

const iconCatalog: IconEntry[] = Object.entries(CrayonicIcons)
  .filter(([name, icon]) => name.endsWith("Icon") && typeof icon === "function")
  .map(([name, Icon]) => ({ name, Icon: Icon as ComponentType<IconProps> }));

export default function IconGallery() {
  const [selected, setSelected] = useState<IconEntry | null>(null);
  const [copied, setCopied] = useState(false);
  const [previewSize, setPreviewSize] = useState(48);
  const [previewRotation, setPreviewRotation] = useState(0);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const resultButtonRefs = useRef<Array<HTMLButtonElement | null>>([]);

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
      setCopied(false);
      setPreviewSize(48);
      setPreviewRotation(0);
    }

    window.addEventListener("keydown", handleGlobalKeys);
    window.addEventListener(OPEN_ICON_DETAILS_EVENT, handleOpenIconDetails);
    return () => {
      window.removeEventListener("keydown", handleGlobalKeys);
      window.removeEventListener(OPEN_ICON_DETAILS_EVENT, handleOpenIconDetails);
    };
  }, []);

  useEffect(() => {
    if (selected) closeButtonRef.current?.focus();
  }, [selected]);

  async function copyText(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  const SelectedIcon = selected?.Icon;
  const rotationProp = previewRotation !== 0
    ? ` style={{ transform: "rotate(${previewRotation}deg)" }}`
    : "";
  const usageCode = selected
    ? [
        `import { ${selected.name} } from "crayonic";`,
        "",
        `<${selected.name} size={${previewSize}} aria-label="${selected.name.replace("Icon", "")}"${rotationProp} />`,
      ].join("\n")
    : "";
  const matchingIcons = iconCatalog.filter(({ name }) =>
    name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  function chooseIcon(icon: IconEntry) {
    setSelected(icon);
    setPaletteOpen(false);
    setQuery("");
    setCopied(false);
    setPreviewSize(48);
    setPreviewRotation(0);
  }

  function focusResult(index: number) {
    if (matchingIcons.length === 0) return;
    const nextIndex = (index + matchingIcons.length) % matchingIcons.length;
    setActiveIndex(nextIndex);
    resultButtonRefs.current[nextIndex]?.focus();
  }

  return (
    <>
      <div className="gallery-tools">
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
        {iconCatalog.map(({ name, Icon }, index) => (
          <button
            className={`icon-card card-${index % 3}`}
            key={name}
            type="button"
            aria-haspopup="dialog"
            aria-label={`View ${name} details`}
            onClick={() => chooseIcon({ name, Icon })}
          >
            <span className="icon-art"><Icon size={56} aria-label={name.replace("Icon", "")} /></span>
            <span className="icon-caption"><span>{name}</span><span className="icon-index">{String(index + 1).padStart(2, "0")}</span></span>
          </button>
        ))}
      </div>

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

      {selected && SelectedIcon && (
        <div className="icon-modal-backdrop" onClick={() => setSelected(null)}>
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
                <h3 id="icon-modal-title">{selected.name}</h3>
              </div>
              <button ref={closeButtonRef} className="modal-close" type="button" onClick={() => setSelected(null)} aria-label="Close icon details">×</button>
            </header>

            <div className="preview-canvas" aria-label={`${selected.name.replace("Icon", "")} preview`}>
              <SelectedIcon
                size={previewSize}
                aria-label={selected.name.replace("Icon", "")}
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
      )}
    </>
  );
}
