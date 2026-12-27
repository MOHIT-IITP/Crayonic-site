type ParsedSymbol = {
  viewBox: string;
  content: string;
};

const spriteCache = new Map<string, Promise<Map<string, ParsedSymbol>>>();

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function getViewBoxCenter(viewBox: string): [number, number] {
  const parts = viewBox.trim().split(/[\s,]+/).map(Number);
  if (parts.length === 4 && parts.every(Number.isFinite)) {
    const [minX, minY, width, height] = parts;
    return [minX + width / 2, minY + height / 2];
  }
  return [12, 12];
}

function loadSpriteSymbols(spriteUrl: string): Promise<Map<string, ParsedSymbol>> {
  const cached = spriteCache.get(spriteUrl);
  if (cached) return cached;

  const promise = fetch(spriteUrl)
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(`Failed to load icon sprite (${response.status})`);
      }
      const markup = await response.text();
      const parser = new DOMParser();
      const doc = parser.parseFromString(markup, "image/svg+xml");
      const symbols = new Map<string, ParsedSymbol>();

      doc.querySelectorAll("symbol[id]").forEach((symbol) => {
        const id = symbol.getAttribute("id");
        if (!id) return;
        symbols.set(id, {
          viewBox: symbol.getAttribute("viewBox") ?? "0 0 24 24",
          content: symbol.innerHTML,
        });
      });

      return symbols;
    })
    .catch((error) => {
      spriteCache.delete(spriteUrl);
      throw error;
    });

  spriteCache.set(spriteUrl, promise);
  return promise;
}

export async function downloadIconSvg(
  svgElement: SVGSVGElement | null,
  {
    name,
    size = 24,
    rotation = 0,
    color,
  }: {
    name: string;
    size?: number;
    rotation?: number;
    color?: string | null;
  },
): Promise<void> {
  if (!svgElement) {
    throw new Error(`Icon SVG element not found for ${name}`);
  }

  const label = name.replace(/(?:Outline)?Icon$/, "");
  const useElement = svgElement.querySelector("use");
  const rawHref =
    useElement?.getAttribute("href") ??
    useElement?.getAttribute("xlink:href") ??
    "";

  let viewBox = svgElement.getAttribute("viewBox") ?? "0 0 24 24";
  let innerContent = svgElement.innerHTML;

  if (rawHref.includes("#")) {
    const hashIndex = rawHref.indexOf("#");
    const spriteUrl = rawHref.slice(0, hashIndex);
    const symbolId = decodeURIComponent(rawHref.slice(hashIndex + 1));

    if (spriteUrl) {
      const resolvedUrl = new URL(spriteUrl, window.location.href).href;
      const symbols = await loadSpriteSymbols(resolvedUrl);
      const symbol = symbols.get(symbolId);
      if (!symbol) {
        throw new Error(`Symbol "${symbolId}" not found in icon sprite`);
      }
      viewBox = symbol.viewBox;
      innerContent = symbol.content;
    } else {
      const localSymbol = document.getElementById(symbolId);
      if (localSymbol) {
        viewBox = localSymbol.getAttribute("viewBox") ?? viewBox;
        innerContent = localSymbol.innerHTML;
      }
    }
  }

  const trimmedColor = color?.trim();
  const hasTint = Boolean(trimmedColor);
  const filterId = "crayonic-tint";
  const defs = hasTint
    ? [
        `  <defs>`,
        `    <filter id="${filterId}" color-interpolation-filters="sRGB">`,
        `      <feFlood flood-color="${escapeXml(trimmedColor!)}" result="flood" />`,
        `      <feComposite in="flood" in2="SourceAlpha" operator="in" />`,
        `    </filter>`,
        `  </defs>`,
      ].join("\n")
    : "";

  const [cx, cy] = getViewBoxCenter(viewBox);
  let body = innerContent;
  if (hasTint) {
    body = `<g filter="url(#${filterId})">${body}</g>`;
  }
  if (rotation !== 0) {
    body = `<g transform="rotate(${rotation} ${cx} ${cy})">${body}</g>`;
  }

  const standaloneSvg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${escapeXml(viewBox)}" role="img" aria-label="${escapeXml(label)}">`,
    ...(defs ? [defs] : []),
    `  ${body}`,
    `</svg>`,
  ].join("\n");

  const blob = new Blob([standaloneSvg], { type: "image/svg+xml;charset=utf-8" });
  const objectUrl = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = `${name}.svg`;
  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(objectUrl);
  }, 1000);
}
