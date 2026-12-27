const dataUrlCache = new Map<string, Promise<string>>();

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

function fetchAsDataUrl(url: string): Promise<string> {
  const cached = dataUrlCache.get(url);
  if (cached) return cached;

  const promise = fetch(url)
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(`Failed to fetch icon asset (${response.status})`);
      }
      const blob = await response.blob();
      return await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Failed to read icon asset"));
        reader.readAsDataURL(blob);
      });
    })
    .catch((error) => {
      dataUrlCache.delete(url);
      throw error;
    });

  dataUrlCache.set(url, promise);
  return promise;
}

export async function downloadIconSvg({
  name,
  size = 24,
  rotation = 0,
  color,
}: {
  name: string;
  size?: number;
  rotation?: number;
  color?: string | null;
}): Promise<void> {
  const label = name.replace(/(?:Outline)?Icon$/, "");
  const viewBox = "0 0 24 24";
  const dataUrl = await fetchAsDataUrl(`/icons/${name}.webp`);

  const trimmedColor = color?.trim();
  const hasTint = Boolean(trimmedColor);
  const filterId = "crayonic-tint";
  const defs = hasTint
    ? [
        `  <defs>`,
        `    <filter id="${filterId}" color-interpolation-filters="sRGB">`,
        `      <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -0.2126 -0.7152 -0.0722 1 0" result="inkMask" />`,
        `      <feFlood flood-color="${escapeXml(trimmedColor!)}" result="flood" />`,
        `      <feComposite in="flood" in2="inkMask" operator="in" />`,
        `    </filter>`,
        `  </defs>`,
      ].join("\n")
    : "";

  const [cx, cy] = getViewBoxCenter(viewBox);
  let body = `<image x="0" y="0" width="24" height="24" href="${dataUrl}"/>`;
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
