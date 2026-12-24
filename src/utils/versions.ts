const release = (version: string) => version.split('.', 2).join('.');

// 1.0.1 to 1.1.0 brings new features. 1.1.0 to 1.1.1 only fixes something.
export function hasNewFeatures(previous: string, current: string): boolean {
  return release(previous) !== release(current);
}
