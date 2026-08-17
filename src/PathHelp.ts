// eslint-disable-next-line import/prefer-default-export
export function getBaseFolder() {
  const dir = import.meta.dirname;
  if (!dir) {
    throw new Error('Cant find base folder');
  }
  return dir;
}
