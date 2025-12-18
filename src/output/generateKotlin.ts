import fs from 'fs';
import path from 'path';
import {formatVariableValue} from '../css/formatVariableValue.js';
import {getReferencedVariableName} from '../figma/getReferencedVariableName.js';
import {FigmaAliasValue, FigmaVariablesResponse} from '../types/figmaTypes.js';

export interface GenerateKotlinOptions {
  outputPath?: string;
  allowedCollections?: string[];
  excludeRemoteVariables?: boolean;
  colorFormat?: 'rgb' | 'rgba' | 'hex' | 'hexa' | 'hsl' | 'hsla';
}

function isAliasValue(value: any): value is FigmaAliasValue {
  return value && typeof value === 'object' && value.type === 'VARIABLE_ALIAS';
}

function capitalize(str: string) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function generateKotlinFromTokens(
  tokens: FigmaVariablesResponse,
  options: GenerateKotlinOptions = {}
): string {
  const {excludeRemoteVariables, colorFormat} = options;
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

  let kotlin = '';
  const themeVars: Record<string, string[]> = {};

  variables.forEach((v) => {
    if (excludeRemoteVariables && v.remote === true) return;

    const varName = v.name.replace(/\//g, '_').replace(/\s+/g, '_');

    const modeIds = Object.keys(v.valuesByMode || {});
    const matchingModeIds = modeIds.filter((modeId) => modes[modeId]);

    if (!modeIds.length || matchingModeIds.length === 0) {
      const formattedValue = formatVariableValue(v, colorFormat);
      if (formattedValue) {
        kotlin += `val ${varName} = "${formattedValue}"\n`;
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
          value = `getReferencedVariableName("${getReferencedVariableName(
            value,
            tokens.meta.variables
          )}")`;
        }

        if (!themeVars[themeName]) themeVars[themeName] = [];
        themeVars[themeName].push(`val ${varName} = "${value}"`);
      });
    }
  });

  Object.entries(themeVars).forEach(([themeName, entries]) => {
    kotlin += `\nobject ${capitalize(themeName)}Theme {\n`;
    kotlin += entries.map((e) => `  ${e}`).join('\n');
    kotlin += '\n}\n';
  });

  if (options.outputPath) {
    fs.writeFileSync(path.resolve(options.outputPath), kotlin);
    console.log(`Kotlin variables generated in ${options.outputPath}`);
  }

  return kotlin;
}
