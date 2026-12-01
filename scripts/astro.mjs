import { spawn } from 'node:child_process';
if (process.argv[2] === 'dev') {
  process.env.SITE_URL ??= 'http://localhost:4321';
  process.env.BASE_PATH ??= '/';
}
// Keep local builds self-contained, with no global Astro telemetry configuration.
const child = spawn(process.execPath, ['node_modules/astro/bin/astro.mjs', ...process.argv.slice(2)], {
  stdio: 'inherit', env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
});
child.on('exit', code => process.exit(code ?? 1));
