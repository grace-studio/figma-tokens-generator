export function isVariableReferenced(
  targetVariableKey: string,
  foundationVars: Record<string, any>
): boolean {
  for (const id in foundationVars) {
    const fv = foundationVars[id];

    if (!fv.valuesByMode) continue;

    for (const modeKey in fv.valuesByMode) {
      const modeValue = fv.valuesByMode[modeKey];

      if (modeValue?.type === 'VARIABLE_ALIAS') {
        const idPart = modeValue.id.split('/')[0];
        const aliasTargetKey = idPart.split(':').pop();

        if (aliasTargetKey === targetVariableKey) {
          return true;
        }
      }
    }
  }

  return false;
}
