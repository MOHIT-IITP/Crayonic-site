"use client";

import type { ComponentType } from "react";
import * as CrayonicIcons from "crayonic";
import type { IconProps } from "crayonic";
import { OPEN_ICON_DETAILS_EVENT } from "./icon-events";

const icons = CrayonicIcons as unknown as Record<string, ComponentType<IconProps>>;

const stickers = [
  { name: "WavingHandIcon", size: 66, left: "8%", top: "20%", rotate: -21 },
  { name: "SunIcon", size: 70, left: "86%", top: "7%", rotate: 13 },
  { name: "MoonIcon", size: 52, left: "14%", top: "74%", rotate: 19 },
  { name: "BlueHeartIcon", size: 60, left: "78%", top: "85%", rotate: -12 },
  { name: "PaperPlaneIcon", size: 62, left: "31%", top: "5%", rotate: 24 },
  { name: "StarIcon", size: 54, left: "66%", top: "11%", rotate: -18 },
  { name: "RocketIcon", size: 58, left: "2%", top: "55%", rotate: -11 },
  { name: "CoffeeAltIcon", size: 62, left: "94%", top: "43%", rotate: 17 },
  { name: "CheckIcon", size: 54, left: "41%", top: "87%", rotate: -23 },
  { name: "PizzaIcon", size: 66, left: "72%", top: "91%", rotate: 17 },
  { name: "BeetleIcon", size: 72, left: "5%", top: "70%", rotate: -16 },
  { name: "SecurityShieldIcon", size: 62, left: "90%", top: "29%", rotate: 22 },
  { name: "GitHubIcon", size: 60, left: "17%", top: "39%", rotate: 15 },
  { name: "LightningIcon", size: 50, left: "61%", top: "82%", rotate: -19 },
  { name: "CookieIcon", size: 48, left: "53%", top: "3%", rotate: 9 },
  { name: "IdeaIcon", size: 54, left: "35%", top: "91%", rotate: -14 },
  { name: "BluetoothIcon", size: 48, left: "83%", top: "60%", rotate: 20 },
  { name: "WebEarthIcon", size: 52, left: "23%", top: "10%", rotate: -8 },
];

export default function StickerField() {
  return (
    <div className="sticker-field">
      {stickers.map((sticker, index) => {
        const Icon = icons[sticker.name];
        if (!Icon) return null;

        return (
          <button
            className={`floating-sticker floating-sticker-${index + 1}`}
            key={`${sticker.name}-${index}`}
            type="button"
            aria-label={`View ${sticker.name.replace("Icon", "")} icon controls`}
            aria-haspopup="dialog"
            onClick={() => window.dispatchEvent(new CustomEvent(OPEN_ICON_DETAILS_EVENT, { detail: sticker.name }))}
            style={{
              left: sticker.left,
              top: sticker.top,
              transform: `rotate(${sticker.rotate}deg)`,
            }}
          >
            <Icon size={sticker.size} aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}
