export type CliArgs = {
  /** Path in front of all routes, empty for none */
  prefix: string;
  /** The arguments without `--prefix` */
  rest: string[];
};

/**
 * Reads `--prefix /path` or `--prefix=/path`, it counts more than the setting
 * @param args arguments of the command
 * @param fallback `glx.pathPrefix` of the package.json
 */
export function readArgs(args: string[], fallback?: unknown): CliArgs {
  if (fallback !== undefined && typeof fallback !== 'string') {
    throw new Error('glx.pathPrefix in package.json must be a text');
  }
  const rest: string[] = [];
  let prefix = fallback ?? '';
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--prefix') {
      i += 1;
      const value = args[i];
      if (value === undefined || value.startsWith('--')) {
        throw new Error('--prefix needs a path, for example --prefix /shop');
      }
      prefix = value;
    } else if (arg.startsWith('--prefix=')) {
      prefix = arg.slice('--prefix='.length);
    } else {
      rest.push(arg);
    }
  }
  return { prefix, rest };
}
