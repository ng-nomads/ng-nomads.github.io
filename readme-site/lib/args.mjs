// Command-line arguments for build.mjs.

const USAGE = `Usage: node readme-site/build.mjs --repo <path> --out <dir> --name <package-name> --npm <@scope/name> [--github <owner/repo>] --url https://<name>.ngnomads.dev/`;

/**
 * Read and check the command-line arguments.
 * @param {string[]} argv Arguments without the node and script paths.
 * @returns {{repo: string, out: string, name: string, npm: string, github: string, url: string}}
 */
export function parseArgs(argv) {
  const values = { github: '' };
  for (let i = 0; i < argv.length; i += 2) {
    const key = argv[i];
    if (!key.startsWith('--') || argv[i + 1] === undefined) fail(`Bad argument: ${key}`);
    values[key.slice(2)] = argv[i + 1];
  }
  for (const required of ['repo', 'out', 'name', 'npm', 'url']) {
    if (!values[required]) fail(`Missing --${required}`);
  }
  if (!values.url.endsWith('/')) values.url += '/';
  return /** @type {any} */ (values);
}

/** @param {string} message */
function fail(message) {
  console.error(`${message}\n${USAGE}`);
  process.exit(1);
}
