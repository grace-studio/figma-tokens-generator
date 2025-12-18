import axios, {AxiosResponse} from 'axios';
import {FigmaVariablesResponse} from '../types/figmaTypes.js';

export async function fetchFigmaVariables(
  fileKey: string,
  token: string
): Promise<FigmaVariablesResponse> {
  const response: AxiosResponse<FigmaVariablesResponse> = await axios.get(
    `https://api.figma.com/v1/files/${fileKey}/variables/local`,
    {
      headers: {'X-Figma-Token': token},
    }
  );

  return response.data;
}
