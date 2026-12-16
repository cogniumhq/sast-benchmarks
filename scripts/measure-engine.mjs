// Run from the engine checkout after npm ci and build:all.
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, mkdtempSync, readFileSync, realpathSync, renameSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { cliIdentity } from './run-corpus.mjs';

const legacy = 'packages/cli/dist/cli.js';
const packageVersion = path => JSON.parse(readFileSync(path, 'utf8')).version;
const prepare = process.argv.includes('--prepare');

function identify() {
  if (existsSync(legacy)) {
    const output = execFileSync(process.execPath, [legacy, '--version'], { encoding: 'utf8' });
    const info = cliIdentity(output);
    if (info?.name !== 'cognium-dev' || info.version !== packageVersion('packages/cli/package.json')) {
      throw new Error('Legacy CLI version does not match the checked-out package');
    }
    return { cli_path: legacy, cli_name: info.name, version: info.version, engine_version: '' };
  }

  const cli = 'node_modules/cognium/dist/bin.js';
  const nested = 'node_modules/cognium/node_modules/circle-ir';
  if (prepare && existsSync(nested)) {
    // npm may install the CLI's exact engine dependency under cognium itself.
    // Move that copy out of the build staging tree so Node resolves the workspace.
    // Save it beside the staged checkout, on the same volume.
    const unused = mkdtempSync(resolve('..', 'unused-cognium-engine-'));
    renameSync(nested, resolve(unused, 'circle-ir'));
  }
  const engineRoot = realpathSync('packages/circle-ir');
  const requireFromCli = createRequire(resolve(cli));
  const loaded = realpathSync(requireFromCli.resolve('circle-ir'));
  if (!loaded.startsWith(engineRoot + sep)) {
    throw new Error(`Cognium resolves circle-ir outside the checked-out workspace: ${loaded}`);
  }
  const output = execFileSync(process.execPath, [cli, '--version'], { encoding: 'utf8' });
  const info = cliIdentity(output);
  if (info?.name !== 'cognium' || info.version !== packageVersion('node_modules/cognium/package.json') ||
      info.engine_version !== packageVersion('packages/circle-ir/package.json')) {
    throw new Error('Cognium version output does not match the CLI and checked-out engine packages');
  }
  return { cli_path: cli, cli_name: info.name, version: info.version, engine_version: info.engine_version };
}

try {
  const identity = identify();
  if (prepare) {
    const ref = process.env.COGNIUM_DEV_REF || 'main';
    const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
    const fields = { ...identity, sha: git('rev-parse', 'HEAD'), short: git('rev-parse', '--short', 'HEAD'), ref };
    for (const [key, value] of Object.entries(fields)) console.log(`${key}=${value}`);
  }
} catch (error) {
  console.error(`Engine verification failed: ${error.message}`);
  process.exitCode = 1;
}
