"use client";

import { OPEN_ICON_DETAILS_EVENT } from "./icon-events";
import { ICON_CATALOG } from "./icon-manifest";

const availableIconNames = new Set(ICON_CATALOG.map((icon) => icon.name));

const stickers = [
  { name: "WavingHandIcon", size: 66, left: "8%", top: "20%", rotate: -21 },
  { name: "JavaScriptIcon", size: 70, left: "86%", top: "7%", rotate: 13 },
  { name: "MoonIcon", size: 52, left: "14%", top: "74%", rotate: 19 },
  { name: "BlueHeartIcon", size: 60, left: "78%", top: "85%", rotate: -12 },
  { name: "PaperPlaneIcon", size: 62, left: "31%", top: "5%", rotate: 24 },
  { name: "PythonIcon", size: 54, left: "66%", top: "11%", rotate: -18 },
  { name: "RocketIcon", size: 58, left: "2%", top: "55%", rotate: -11 },
  { name: "CoffeeIcon", size: 62, left: "94%", top: "43%", rotate: 17 },
  { name: "HtmlIcon", size: 54, left: "41%", top: "87%", rotate: -23 },
  { name: "PizzaIcon", size: 66, left: "72%", top: "91%", rotate: 17 },
  { name: "SwiftIcon", size: 72, left: "5%", top: "70%", rotate: -16 },
  { name: "WebEarthIcon", size: 62, left: "90%", top: "29%", rotate: 22 },
  { name: "TypeScriptIcon", size: 60, left: "17%", top: "39%", rotate: 15 },
  { name: "StarIcon", size: 50, left: "61%", top: "82%", rotate: -19 },
  { name: "GolangIcon", size: 48, left: "53%", top: "3%", rotate: 9 },
  { name: "CppIcon", size: 54, left: "35%", top: "91%", rotate: -14 },
  { name: "KotlinIcon", size: 48, left: "83%", top: "60%", rotate: 20 },
  { name: "SunIcon", size: 52, left: "23%", top: "10%", rotate: -8 },
  { name: "MonitorIcon", size: 56, left: "1%", top: "86%", rotate: 12 },
  { name: "PackageIcon", size: 58, left: "92%", top: "73%", rotate: -15 },
  { name: "LinuxIcon", size: 56, left: "20%", top: "86%", rotate: 14 },
] as const;

export default function StickerField() {
  return (
    <div className="sticker-field">
      {stickers
        .filter((sticker) => availableIconNames.has(sticker.name))
        .map((sticker, index) => (
        <button
          className={`floating-sticker floating-sticker-${index + 1}`}
          key={`${sticker.name}-${index}`}
          type="button"
          aria-label={`View ${sticker.name.replace("Icon", "")} icon controls`}
          aria-haspopup="dialog"
          onClick={() =>
            window.dispatchEvent(
              new CustomEvent(OPEN_ICON_DETAILS_EVENT, { detail: sticker.name }),
            )
          }
          style={{
            left: sticker.left,
            top: sticker.top,
            transform: `rotate(${sticker.rotate}deg)`,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/icons/${sticker.name}.webp`}
            width={sticker.size}
            height={sticker.size}
            alt=""
            decoding="async"
            aria-hidden="true"
          />
        </button>
      ))}
    </div>
  );
}
