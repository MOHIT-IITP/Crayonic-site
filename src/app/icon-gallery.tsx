"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import {
  ChartIcon,
  CheckIcon,
  ClockIcon,
  CodeChefIcon,
  CodeIcon,
  CodewarsIcon,
  ComputerMouseIcon,
  CopyrightIcon,
  CornerBracketIcon,
  CrossIcon,
  DiscordIcon,
  EmailIcon,
  FemaleIcon,
  GlobeIcon,
  GridIcon,
  GitHubIcon,
  GitHubTreeIcon,
  GraduationCapIcon,
  GraduationIcon,
  LinkedInIcon,
  LocationPinIcon,
  MaleIcon,
  MechanicalKeyboardIcon,
  MonitorIcon,
  MoonIcon,
  PaperclipIcon,
  PaperPlaneIcon,
  PencilIcon,
  RandomArrowIcon,
  RightArrowIcon,
  SettingIcon,
  StarIcon,
  SunIcon,
  TwitterIcon,
  VerifiedIcon,
  WavingHandIcon,
  BlueHeartIcon,
  type IconProps,
} from "crayonic";

type IconEntry = { name: string; Icon: ComponentType<IconProps> };
type CopyTarget = "import" | "example";

const iconCatalog: IconEntry[] = [
  { name: "VerifiedIcon", Icon: VerifiedIcon },
  { name: "StarIcon", Icon: StarIcon },
  { name: "MoonIcon", Icon: MoonIcon },
  { name: "SettingIcon", Icon: SettingIcon },
  { name: "TwitterIcon", Icon: TwitterIcon },
  { name: "LinkedInIcon", Icon: LinkedInIcon },
  { name: "GitHubIcon", Icon: GitHubIcon },
  { name: "ClockIcon", Icon: ClockIcon },
  { name: "CodeIcon", Icon: CodeIcon },
  { name: "GitHubTreeIcon", Icon: GitHubTreeIcon },
  { name: "FemaleIcon", Icon: FemaleIcon },
  { name: "MaleIcon", Icon: MaleIcon },
  { name: "GraduationIcon", Icon: GraduationIcon },
  { name: "CodewarsIcon", Icon: CodewarsIcon },
  { name: "EmailIcon", Icon: EmailIcon },
  { name: "ChartIcon", Icon: ChartIcon },
  { name: "DiscordIcon", Icon: DiscordIcon },
  { name: "CodeChefIcon", Icon: CodeChefIcon },
  { name: "WavingHandIcon", Icon: WavingHandIcon },
  { name: "SunIcon", Icon: SunIcon },
  { name: "CopyrightIcon", Icon: CopyrightIcon },
  { name: "CrossIcon", Icon: CrossIcon },
  { name: "PaperclipIcon", Icon: PaperclipIcon },
  { name: "PencilIcon", Icon: PencilIcon },
  { name: "RightArrowIcon", Icon: RightArrowIcon },
  { name: "GraduationCapIcon", Icon: GraduationCapIcon },
  { name: "CheckIcon", Icon: CheckIcon },
  { name: "CornerBracketIcon", Icon: CornerBracketIcon },
  { name: "ComputerMouseIcon", Icon: ComputerMouseIcon },
  { name: "LocationPinIcon", Icon: LocationPinIcon },
  { name: "GlobeIcon", Icon: GlobeIcon },
  { name: "MonitorIcon", Icon: MonitorIcon },
  { name: "GridIcon", Icon: GridIcon },
  { name: "MechanicalKeyboardIcon", Icon: MechanicalKeyboardIcon },
  { name: "PaperPlaneIcon", Icon: PaperPlaneIcon },
  { name: "RandomArrowIcon", Icon: RandomArrowIcon },
  { name: "BlueHeartIcon", Icon: BlueHeartIcon },
];

export default function IconGallery() {
  const [selected, setSelected] = useState<IconEntry | null>(null);
  const [copied, setCopied] = useState<CopyTarget | null>(null);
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

    window.addEventListener("keydown", handleGlobalKeys);
    return () => window.removeEventListener("keydown", handleGlobalKeys);
  }, []);

  useEffect(() => {
    if (selected) closeButtonRef.current?.focus();
  }, [selected]);

  async function copyText(target: CopyTarget, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(target);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      setCopied(null);
    }
  }

  const importCode = selected
    ? `import { ${selected.name} } from "crayonic";`
    : "";
  const usageCode = selected
    ? `${importCode}\n\nexport function Example() {\n  return (\n    <${selected.name} size={32} aria-label="${selected.name.replace("Icon", "")}" />\n  );\n}`
    : "";
  const SelectedIcon = selected?.Icon;
  const matchingIcons = iconCatalog.filter(({ name }) =>
    name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  function chooseIcon(icon: IconEntry) {
    setSelected(icon);
    setPaletteOpen(false);
    setQuery("");
    setCopied(null);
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
            className="icon-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="icon-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button ref={closeButtonRef} className="modal-close" type="button" onClick={() => setSelected(null)} aria-label="Close icon details">×</button>
            <div className="modal-icon-preview">
              <SelectedIcon size={76} aria-label={selected.name.replace("Icon", "")} />
            </div>
            <p className="eyebrow">CRAYONIC ICON</p>
            <h3 id="icon-modal-title">{selected.name}</h3>

            <div className="modal-code-heading">
              <span>Import</span>
              <button type="button" className="copy-code-button" onClick={() => copyText("import", importCode)}>
                {copied === "import" ? "Copied!" : "Copy import"}
              </button>
            </div>
            <pre className="modal-code"><code>{importCode}</code></pre>

            <div className="modal-code-heading">
              <span>React example</span>
              <button type="button" className="copy-code-button" onClick={() => copyText("example", usageCode)}>
                {copied === "example" ? "Copied!" : "Copy example"}
              </button>
            </div>
            <pre className="modal-code modal-code-example"><code>{usageCode}</code></pre>
          </section>
        </div>
      )}
    </>
  );
}
