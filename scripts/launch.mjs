import fs from 'node:fs';
import path from 'node:path';
import { execSync, spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const root = path.resolve(import.meta.dirname, '..');
const electronExe = require('electron');

const distIndex = path.join(root, 'dist', 'index.html');
const mainJs = path.join(root, 'dist-electron', 'electron', 'main.js');
if (!fs.existsSync(distIndex) || !fs.existsSync(mainJs)) {
  console.log('Building TODO before launching...');
  execSync('npm run build', { cwd: root, stdio: 'inherit' });
}

const extraArgs = process.argv.slice(2);
const child = spawn(electronExe, ['.', ...extraArgs], {
  cwd: root,
  detached: true,
  stdio: 'ignore',
  windowsHide: false
});
child.unref();

console.log(`TODO launched in background (PID ${child.pid}). You can safely close this terminal.`);
