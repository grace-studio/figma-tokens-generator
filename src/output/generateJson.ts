import {FigmaVariablesResponse} from '../types/figmaTypes.js';

export function generateJsonFromTokens(tokens: FigmaVariablesResponse) {
  return JSON.stringify(tokens, null, 2);
}
