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
  cssContext?: 'tailwind' | 'css';
}

function isAliasValue(value: any): value is FigmaAliasValue {
  return value && typeof value === 'object' && value.type === 'VARIABLE_ALIAS';
}

export function generateCssFromTokens(
  tokens: FigmaVariablesResponse,
  options: GenerateCssOptions = {}
): string {
  const {excludeRemoteVariables, colorFormat, cssContext = 'css'} = options;
  const addVariablePrefix = cssContext === 'tailwind';
  const allowedCollections = options.allowedCollections || [];

  const variables = Object.values(tokens.meta.variables || {});
  const variableCollections = Object.values(
    tokens.meta.variableCollections || {}
  );

  // Bygg mode -> namn map
  const modes: Record<string, string> = {};
  variableCollections.forEach((collection) => {
    if (!allowedCollections.includes(collection.name)) return;
    collection.modes.forEach((mode) => {
      modes[mode.modeId] = mode.name.toLowerCase();
    });
  });

  let css = '';
  const rootVars: string[] = [];
  const tailwindRootVars: string[] = [];
  const themeVars: Record<string, string[]> = {};

  variables.forEach((v) => {
    if (excludeRemoteVariables && v.remote === true) return;

    // ---------- CSS-namn ----------
    let cssName = v.name.replace(/\//g, '-').replace(/\s+/g, '-');
    if (addVariablePrefix) {
      const prefix = v.resolvedType.toLowerCase() + '-';
      if (!cssName.toLowerCase().startsWith(prefix)) {
        cssName = prefix + cssName;
      }
    }

    const modeIds = Object.keys(v.valuesByMode || {});
    const matchingModeIds = modeIds.filter((modeId) => modes[modeId]);

    // ---------- Root / default ----------
    if (!modeIds.length || matchingModeIds.length === 0) {
      const formattedValue = formatVariableValue(v, colorFormat);
      if (formattedValue) {
        if (cssContext === 'css') {
          rootVars.push(`  --${cssName}: ${formattedValue};`);
        } else if (cssContext === 'tailwind') {
          tailwindRootVars.push(`  --${cssName}: ${formattedValue};`);
        }
      }
      return;
    }

    // ---------- Theme vars ----------
    matchingModeIds.forEach((modeId) => {
      const themeName = modes[modeId];
      if (!themeName) return;

      let value = v.valuesByMode![modeId];

      // Formatera färger
      if (v.resolvedType === 'COLOR' && !isAliasValue(value)) {
        value = formatVariableValue(v, colorFormat);
      }

      // Hantera alias: prefixa referensen
      if (isAliasValue(value)) {
        const referencedVarName = getReferencedVariableName(
          value,
          tokens.meta.variables
        );
        const referencedVar = tokens.meta.variables[referencedVarName];

        let prefixType = referencedVar?.resolvedType?.toLowerCase() || 'color';
        let refCssName = referencedVar
          ? referencedVar.name.replace(/\//g, '-')
          : referencedVarName;

        if (
          addVariablePrefix &&
          !refCssName.toLowerCase().startsWith(prefixType + '-')
        ) {
          refCssName = prefixType + '-' + refCssName;
        }

        value = `var(--${refCssName})`;
      }

      if (!themeVars[themeName]) themeVars[themeName] = [];
      themeVars[themeName].push(`  --${cssName}: ${value};`);
    });
  });

  // ---------- OUTPUT :root ----------
  if (cssContext === 'css' && rootVars.length > 0) {
    css += ':root {\n';
    css += rootVars.join('\n');
    css += '\n}\n\n';
  }

  if (cssContext === 'tailwind' && tailwindRootVars.length > 0) {
    css += ':root {\n';
    css += tailwindRootVars.join('\n');
    css += '\n}\n\n';
  }

  // ---------- OUTPUT THEMES ----------
  const themeEntries = Object.entries(themeVars);
  themeEntries.forEach(([themeName, entries], index) => {
    if (cssContext === 'tailwind') {
      if (index === 0) {
        // Första temat blir default under @theme
        css += '@theme {\n';
        css += entries.join('\n');
        css += '\n}\n\n';
      } else {
        // Övriga teman som klass
        css += `.theme-${themeName} {\n`;
        css += entries.join('\n');
        css += '\n}\n\n';
      }
    } else {
      css += `.theme-${themeName} {\n`;
      css += entries.join('\n');
      css += '\n}\n\n';
    }
  });

  // ---------- Skriv fil ----------
  if (options.outputPath) {
    fs.writeFileSync(path.resolve(options.outputPath), css);
    console.log(`CSS variables generated in ${options.outputPath}`);
  }

  return css;
}
