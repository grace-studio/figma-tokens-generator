import fs from 'fs';
import path from 'path';
import {formatVariableValue} from '../css/formatVariableValue.js';
import {getReferencedVariableName} from '../figma/getReferencedVariableName.js';
import {FigmaAliasValue, FigmaVariablesResponse} from '../types/figmaTypes.js';

export interface GenerateCssOptions {
  outputPath?: string;
  allowedCollections?: string[];
  excludeRemoteVariables?: boolean;
  colorFormat?: 'rgb' | 'rgba' | 'hex' | 'hexa' | 'hsl' | 'hsla';
  addVariablePrefix?: boolean;
}

function isAliasValue(value: any): value is FigmaAliasValue {
  return value && typeof value === 'object' && value.type === 'VARIABLE_ALIAS';
}

export function generateCssFromTokens(
  tokens: FigmaVariablesResponse,
  options: GenerateCssOptions = {}
): string {
  const {excludeRemoteVariables, colorFormat, addVariablePrefix} = options;
  const allowedCollections = options.allowedCollections || [];

  const variables = Object.values(tokens.meta.variables || {});
  const variableCollections = Object.values(
    tokens.meta.variableCollections || {}
  );

  const modes: Record<string, string> = {};
  variableCollections.forEach((collection) => {
    if (!allowedCollections.includes(collection.name)) return;
    collection.modes.forEach((mode) => {
      modes[mode.modeId] = mode.name.toLowerCase();
    });
  });

  let css = '';
  const rootVars: string[] = [];
  const themeVars: Record<string, string[]> = {};

  variables.forEach((v) => {
    if (excludeRemoteVariables && v.remote === true) return;

    let cssName = v.name.replace(/\//g, '-').replace(/\s+/g, '-');
    if (addVariablePrefix) {
      cssName = v.resolvedType.toLocaleLowerCase() + '-' + cssName;
    }

    const modeIds = Object.keys(v.valuesByMode || {});
    const matchingModeIds = modeIds.filter((modeId) => modes[modeId]);

    if (!modeIds.length || matchingModeIds.length === 0) {
      const formattedValue = formatVariableValue(v, colorFormat);
      if (formattedValue) {
        rootVars.push(`  --${cssName}: ${formattedValue};`);
      }
    } else {
      matchingModeIds.forEach((modeId) => {
        const themeName = modes[modeId];
        if (!themeName) return;

        let value = v.valuesByMode![modeId];

        if (v.resolvedType === 'COLOR' && !isAliasValue(value)) {
          value = formatVariableValue(v, colorFormat);
        }
        if (isAliasValue(value)) {
          value = `var(--${getReferencedVariableName(
            value,
            tokens.meta.variables
          )})`;
        }

        if (!themeVars[themeName]) themeVars[themeName] = [];
        themeVars[themeName].push(`  --${cssName}: ${value};`);
      });
    }
  });

  if (rootVars.length > 0) {
    css += ':root {\n';
    css += rootVars.join('\n');
    css += '\n}\n\n';
  }

  Object.entries(themeVars).forEach(([themeName, entries]) => {
    css += `.theme-${themeName} {\n`;
    css += entries.join('\n');
    css += '\n}\n\n';
  });

  if (options.outputPath) {
    fs.writeFileSync(path.resolve(options.outputPath), css);
    console.log(`CSS variables generated in ${options.outputPath}`);
  }

  return css;
}
