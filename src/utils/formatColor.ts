import {FigmaColorValue} from '../types/figmaTypes.js';
import {ColorFormatType} from '../types/global.js';

/**
 * Converts a color object to the desired CSS color format.
 *
 * @param color - Color object {r, g, b, a} with values between 0 and 1
 * @param format - Desired CSS format: 'rgb', 'rgba', 'hex', 'hexa', 'hsl', 'hsla'
 * @returns CSS color as a string
 */
export function formatColor(
  color: FigmaColorValue,
  format: ColorFormatType = 'rgba'
): string {
  const r = Math.round(color.r * 255);
  const g = Math.round(color.g * 255);
  const b = Math.round(color.b * 255);
  const a = color.a ?? 1;

  switch (format) {
    case 'hex':
      return `#${r.toString(16).padStart(2, '0')}${g
        .toString(16)
        .padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
    case 'hexa':
      return `#${r.toString(16).padStart(2, '0')}${g
        .toString(16)
        .padStart(2, '0')}${b.toString(16).padStart(2, '0')}${Math.round(
        a * 255
      )
        .toString(16)
        .padStart(2, '0')}`;
    case 'rgb':
      return `rgb(${r}, ${g}, ${b})`;
    case 'rgba':
      return `rgba(${r}, ${g}, ${b}, ${a})`;
    case 'hsl': {
      const {h, s, l} = rgbToHsl(color);
      return `hsl(${h}, ${s}%, ${l}%)`;
    }
    case 'hsla': {
      const {h, s, l} = rgbToHsl(color);
      return `hsla(${h}, ${s}%, ${l}%, ${a})`;
    }
    default:
      return `rgba(${r}, ${g}, ${b}, ${a})`;
  }
}

/**
 * Converts RGB to HSL.
 *
 * @param color - Color object {r, g, b} with values between 0 and 1
 * @returns HSL object {h, s, l}
 */
function rgbToHsl(color: {r: number; g: number; b: number}) {
  const r = color.r;
  const g = color.g;
  const b = color.b;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0,
    s = 0,
    l = (max + min) / 2;

  const d = max - min;
  if (d !== 0) {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h *= 60;
  }

  return {h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100)};
}
