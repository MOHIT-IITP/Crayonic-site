import { ClockIcon, CodeIcon, VerifiedIcon } from "crayonic";
import IconGallery from "./icon-gallery";
import InstallCommandButton from "./install-command-button";

const exampleCode = [
  'import { ClockIcon, CodeIcon, VerifiedIcon } from "crayonic";',
  "",
  "export function Example() {",
  "  return (",
  "    <div>",
  "      <ClockIcon size={32} />",
  '      <CodeIcon size={32} className="toolbar-icon" />',
  '      <VerifiedIcon size={32} aria-label="Verified account" />',
  "    </div>",
  "  );",
  "}",
].join(String.fromCharCode(10));

export default function Home() {
  return (
    <main>
      <nav className="topbar" aria-label="Main navigation">
        <a className="wordmark" href="#top" aria-label="Crayonic home">
          <span className="brand-stamp">c</span>
          crayonic<span className="wordmark-period">.</span>
        </a>
        <a className="nav-link" href="#collection">
          Meet the icons <span aria-hidden="true">↘</span>
        </a>
      </nav>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow">SVG ICON LIBRARY</p>
          <h1>
            A little less <span className="scribble-word">perfect.</span>
            <br />
            A lot more <span className="character-word">you.</span>
          </h1>
          <p className="intro">
            Meet Crayonic: hand-drawn, crayon-style SVG icons made to bring a bit
            of warmth and personality to your interface.
          </p>
          <InstallCommandButton />
          <p className="install-note">One tiny command. A whole lot of character.</p>
        </div>

        <div className="hero-art" aria-label="A preview of playful hand-drawn icons">
          <span className="orbit orbit-one" />
          <span className="orbit orbit-two" />
          <div className="scribble-card scribble-card-code"><CodeIcon size={62} aria-label="Code icon" /><span>made to make</span></div>
          <div className="scribble-card scribble-card-check"><VerifiedIcon size={74} aria-label="Verified icon" /><span>feel a little more human</span></div>
          <div className="scribble-card scribble-card-spark"><ClockIcon size={48} aria-label="Clock icon" /></div>
          <span className="art-note">drawn with good vibes</span>
          <span className="art-arrow" aria-hidden="true">↙</span>
        </div>
      </section>

      <section className="collection" id="collection">
        <div className="section-heading">
          <div>
            <p className="eyebrow">THE LITTLE DETAILS</p>
            <h2>The whole Crayonic collection.</h2>
          </div>
          <p className="section-description">
            Browse all icons, or press Ctrl+K to search. Select one to see
            its import and a ready-to-copy React example.
          </p>
        </div>
        <IconGallery />
      </section>

      <section className="usage-section" aria-labelledby="usage-title">
        <div>
          <p className="eyebrow">READY WHEN YOU ARE</p>
          <h2 id="usage-title">Drop a little doodle in.</h2>
          <p className="section-description">Import only the icons you need, then use them like any other React component.</p>
        </div>
        <pre className="code-example"><code>{exampleCode}</code></pre>
      </section>

      <footer className="footer">
        <a className="wordmark" href="#top"><span className="brand-stamp">c</span>crayonic<span className="wordmark-period">.</span></a>
        <span>Made with a little doodle energy.</span>
      </footer>
    </main>
  );
}
