export function getReferencedVariableName(
  modeValue: {type: string; id: string} | null,
  vars: Record<
    string,
    {key: string; name: string; valuesByMode?: Record<string, any>}
  >
): string | null {
  if (!modeValue || modeValue.type !== 'VARIABLE_ALIAS')
    return modeValue as any;

  const idPart = modeValue.id.split('/')[0];
  const aliasTargetKey = idPart.split(':').pop();
  if (!aliasTargetKey) return null;

  const varsKeyLookup: Record<
    string,
    {key: string; name: string; valuesByMode?: Record<string, any>}
  > = {};
  for (const id in vars) {
    const fv = vars[id];
    varsKeyLookup[fv.key] = fv;
  }

  const refVar = varsKeyLookup[aliasTargetKey];

  if (!refVar || !refVar.valuesByMode) return null;

  const cssName = refVar.name.replace(/\//g, '-').replace(/\s+/g, '-');
  return cssName;
}
