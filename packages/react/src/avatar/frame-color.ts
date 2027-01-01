import { hsvToRgba, relativeLuminance, rgbaToHex, rgbaToHsv } from '../shared/color';

// Weight the most common hue by chroma so neutral backgrounds and shadows do not muddy the frame.
function dominantColor(pixels: Uint8ClampedArray) {
  const bins = Array.from({ length: 12 }, () => ({ weight: 0, hue: 0 }));
  for (let i = 0; i < pixels.length; i += 4) {
    const { h, s, v, a } = rgbaToHsv({
      r: pixels[i] as number,
      g: pixels[i + 1] as number,
      b: pixels[i + 2] as number,
      a: (pixels[i + 3] as number) / 255,
    });
    const chroma = s * v;
    if (chroma < 0.1 || a < 0.5) continue;
    const bin = bins[Math.round(h / 30) % bins.length] as (typeof bins)[number];
    const weight = chroma * chroma * a;
    bin.weight += weight;
    // Keep hues on both sides of red adjacent when averaging.
    bin.hue += (h >= 345 ? h - 360 : h) * weight;
  }
  const dominant = bins.reduce((best, bin) => (bin.weight > best.weight ? bin : best));
  if (!dominant.weight) return undefined;
  const hue = dominant.hue / dominant.weight;
  const color = hsvToRgba({ h: hue, s: 0.94, v: 0.93, a: 1 });
  // Keep bright yellows and greens visible against a light surface.
  const luminance = relativeLuminance(color);
  if (luminance > 0.45) {
    const scale = Math.sqrt(0.45 / luminance);
    color.r *= scale;
    color.g *= scale;
    color.b *= scale;
  }
  return rgbaToHex(color);
}

export function readFrameColor(image: HTMLImageElement) {
  const side = Math.min(image.naturalWidth, image.naturalHeight);
  if (!side) return undefined;
  try {
    const canvas = image.ownerDocument.createElement('canvas');
    canvas.width = canvas.height = 24;
    const context = canvas.getContext('2d');
    if (!context) return undefined;
    // Sample the same centered square as the default object-fit: cover crop.
    const x = (image.naturalWidth - side) / 2;
    const y = (image.naturalHeight - side) / 2;
    context.drawImage(image, x, y, side, side, 0, 0, canvas.width, canvas.height);
    return dominantColor(context.getImageData(0, 0, canvas.width, canvas.height).data);
  } catch {
    // Browsers can display cross-origin images even when reading their pixels is forbidden.
    return undefined;
  }
}
