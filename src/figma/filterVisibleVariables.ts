import {isVariableReferenced} from './isVariableReferenced.js';

import {
  FigmaVariable,
  FigmaVariableCollection,
  FigmaVariablesResponse,
} from '../types/figmaTypes.js';

export type Options = {
  includeResolvedTypes?: string[];
};

export function filterVisibleVariables(
  main: FigmaVariablesResponse,
  options: Options = {}
): FigmaVariablesResponse {
  const {includeResolvedTypes} = options;
  const mainVars: Record<string, FigmaVariable> = main.meta?.variables || {};
  const mainCollections: Record<string, FigmaVariableCollection> =
    main.meta?.variableCollections || {};
  const foundationVars: Record<string, FigmaVariable> =
    main.meta?.variables || {};

  const filteredVariables: Record<string, FigmaVariable> = {};
  const filteredCollections: Record<string, FigmaVariableCollection> = {};

  for (const id in mainVars) {
    const v = mainVars[id];

    if (includeResolvedTypes?.length > 0) {
      if (!includeResolvedTypes.includes(v.resolvedType)) continue;
    }
    // if (v.resolvedType !== 'COLOR') {
    //   continue;
    // }

    // if (
    //   v.scopes.includes('WIDTH_HEIGHT') ||
    //   v.scopes.includes('GAP') ||
    //   v.scopes.includes('CORNER_RADIUS')
    // )
    //   continue;

    // if (
    //   !v.scopes?.includes('FONT_SIZE') &&
    //   v.hiddenFromPublishing &&
    //   !isVariableReferenced(v.key, foundationVars)
    // )
    //   continue;

    filteredVariables[id] = v;
  }

  for (const id in mainCollections) {
    const c = mainCollections[id];
    if (c.hiddenFromPublishing) continue;

    const variableKeys = Object.keys(filteredVariables);

    const filteredValues = Object.values(c.variableIds).filter(
      (value: string) => variableKeys.includes(value)
    );

    c.variableIds = filteredValues;

    if (c.variableIds.length <= 0) continue;
    filteredCollections[id] = c;
  }

  return {
    ...main,
    meta: {
      ...main.meta,
      variableCollections: filteredCollections,
      variables: filteredVariables,
    },
  };
}
