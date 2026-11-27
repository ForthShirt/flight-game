// make.fun game vendor stub
export function buildDossier(outDir, opts) {
  return {
    version: 1,
    files: [],
    screenshots: opts?.screenshots?.max ?? 0,
  };
}
