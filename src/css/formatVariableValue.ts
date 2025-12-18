import {FigmaColorValue} from '../types/figmaTypes.js';
import {formatColor} from '../utils/formatColor.js';
import {ColorFormatType} from '../types/global.js';

export function formatVariableValue(v: any, colorFormat: ColorFormatType) {
  const modeKey = Object.keys(v.valuesByMode)[0];
  const value = v.valuesByMode[modeKey];
  switch (v.resolvedType) {
    case 'COLOR':
      const formattedValue = formatColor(value as FigmaColorValue, colorFormat);
      return formattedValue;
    case 'FLOAT':
      if (!v.scopes?.includes('OPACITY')) {
        return `${value}px`;
      }
    default:
      return `${value}`;
  }
}
