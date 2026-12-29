import Image from "next/image";
import { preload } from "react-dom";
import CodeExample from "./code-example";
import IconGallery from "./icon-gallery";
import { CRAYONIC_VERSION, ICON_CATALOG, SPRITE_META } from "./icon-manifest";
import IconSprite from "./icon-sprite";
import InstallCommandButton from "./install-command-button";
import StickerField from "./sticker-field";

const iconCount = ICON_CATALOG.length;
const redHeartIcon = ICON_CATALOG.find((icon) => icon.name === "RedHeartIcon");

export default function Home() {
  preload(SPRITE_META.original.src, { as: "image", type: "image/webp" });
  const currentYear = new Date().getFullYear();

  return (
    <main>
      <nav className="topbar" aria-label="Main navigation">
        <div className="brand-cluster">
          <a className="wordmark" href="#top" aria-label="Crayonic home">
            <span className="brand-stamp">c</span>
            crayonic<span className="wordmark-period">.</span>
          </a>
          <span className="version-badge" aria-label={`Crayonic version ${CRAYONIC_VERSION}`}>
            v{CRAYONIC_VERSION}
          </span>
        </div>
        <div className="nav-actions">
          <a className="nav-link" href="#collection">
            Meet the icons <span aria-hidden="true">↘</span>
          </a>
        </div>
      </nav>

      <section className="hero" id="top">
        <StickerField />
        <div className="hero-copy">
          <p className="eyebrow">THE CRAYON ICON LIBRARY</p>
          <h1>
            Hand-drawn crayon
            <br />
            icons for the <span className="character-word">web.</span>
          </h1>
          <p className="intro">
            A little doodle energy for your interface. Explore the Crayonic
            collection, then bring your favorite React icons into your project.
          </p>
          <InstallCommandButton />
          <p className="install-note">{iconCount} hand-drawn icons <span>·</span> React components <span>·</span> SVG</p>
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
        <CodeExample />
      </section>

      <footer className="footer">
        <div className="footer-brand">
          <a className="wordmark" href="#top"><span className="brand-stamp">c</span>crayonic<span className="wordmark-period">.</span></a>
          <span className="copyright-notice">Copyright © {currentYear} Crayonic. All rights reserved.</span>
        </div>
        <a className="creator-pill" href="https://github.com/MOHIT-IITP" target="_blank" rel="noreferrer" aria-label="Made with love by Mohiitp on GitHub, opens in a new tab" title="Visit Mohiitp on GitHub">
          <span className="creator-by">made with</span>
          {redHeartIcon ? (
            <IconSprite className="creator-mark" icon={redHeartIcon} size={19} />
          ) : null}
          <span className="creator-by">by</span>
          <strong>Mohiitp</strong>
          <Image className="creator-avatar" src="/mohiitp-profile.webp" alt="" width={26} height={26} sizes="26px" />
        </a>
      </footer>
    </main>
  );
}
