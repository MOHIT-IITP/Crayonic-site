import type { CSSProperties } from "react";
import { SPRITE_META, type IconMeta } from "./icon-manifest";

type IconSpriteProps = {
  icon: IconMeta;
  size: number;
  className?: string;
  style?: CSSProperties;
};

export function getIconSpriteStyle(icon: IconMeta, size: number): CSSProperties {
  const sprite = icon.isOutline ? SPRITE_META.outline : SPRITE_META.original;
  const spriteWidth = sprite.cols * sprite.stride;
  const spriteHeight = sprite.rows * sprite.stride;
  const bgWidthPct = (spriteWidth / sprite.cell) * 100;
  const bgHeightPct = (spriteHeight / sprite.cell) * 100;
  const posXPct = ((icon.col * sprite.stride + sprite.pad) / (spriteWidth - sprite.cell)) * 100;
  const posYPct = ((icon.row * sprite.stride + sprite.pad) / (spriteHeight - sprite.cell)) * 100;

  return {
    width: size,
    height: size,
    aspectRatio: "1 / 1",
    backgroundImage: `url("${sprite.src}")`,
    backgroundSize: `${bgWidthPct}% ${bgHeightPct}%`,
    backgroundPosition: `${posXPct}% ${posYPct}%`,
  };
}

export default function IconSprite({ icon, size, className, style }: IconSpriteProps) {
  return (
    <span
      className={className ? `icon-sprite ${className}` : "icon-sprite"}
      style={style ? { ...getIconSpriteStyle(icon, size), ...style } : getIconSpriteStyle(icon, size)}
      aria-hidden="true"
    />
  );
}
