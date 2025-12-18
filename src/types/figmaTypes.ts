// TypeScript types for Figma REST API – Variables response

// =========================
// Top-level API response
// =========================

export type FigmaVariablesResponse = {
  status: number;
  error?: boolean;
  meta: {
    variables: Record<string, FigmaVariable>;
    variableCollections: Record<string, FigmaVariableCollection>;
  };
};

// =========================
// Variables
// =========================

export type FigmaVariable = {
  id: string;
  name: string;
  key: string;
  variableCollectionId: string;
  resolvedType: FigmaVariableResolvedType;
  valuesByMode: Record<string, FigmaVariableValue>;
  description?: string;
  hiddenFromPublishing: boolean;
  scopes: FigmaVariableScope[];
  remote: boolean;
};

export type FigmaVariableResolvedType =
  | 'BOOLEAN'
  | 'COLOR'
  | 'FLOAT'
  | 'STRING';

// =========================
// Variable values
// =========================

export type FigmaVariableValue =
  | boolean
  | number
  | string
  | FigmaColorValue
  | FigmaAliasValue;

export type FigmaColorValue = {
  r: number;
  g: number;
  b: number;
  a: number;
};

export type FigmaAliasValue = {
  type: 'VARIABLE_ALIAS';
  id: string;
};

// =========================
// Variable collections
// =========================

export type FigmaVariableCollection = {
  id: string;
  name: string;
  key: string;
  //   modes: Record<string, FigmaVariableMode>;
  modes: FigmaVariableMode[];
  defaultModeId: string;
  hiddenFromPublishing: boolean;
  variableIds: string[];
};

export type FigmaVariableMode = {
  modeId: string;
  name: string;
};

// =========================
// Scopes
// =========================

export type FigmaVariableScope =
  | 'ALL_SCOPES'
  | 'TEXT_CONTENT'
  | 'CORNER_RADIUS'
  | 'WIDTH_HEIGHT'
  | 'GAP'
  | 'STROKE_COLOR'
  | 'FILL_COLOR'
  | 'EFFECT_COLOR'
  | 'OPACITY'
  | 'FONT_FAMILY'
  | 'FONT_STYLE'
  | 'FONT_WEIGHT'
  | 'FONT_SIZE'
  | 'LINE_HEIGHT'
  | 'LETTER_SPACING';
