/**
 * Copyright 2015 - Present, Yahoo Inc.
 * Copyrights licensed under the New BSD License. See the accompanying LICENSE file for terms.
 */

// Install the packed package on its own and load it, to catch dependencies that
// only resolve because of this repo's devDependencies. Run `npm run dist` first.

const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const esbuild = require('esbuild');

const root = path.resolve(__dirname, '../..');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'react-i13n-package-'));
const run = (command, args, cwd) => execFileSync(command, args, { cwd, encoding: 'utf8' });

try {
  const [{ filename }] = JSON.parse(
    run('npm', ['pack', '--json', '--ignore-scripts', '--pack-destination', dir], root)
  );
  fs.writeFileSync(path.join(dir, 'package.json'), '{ "private": true }');
  run('npm', ['install', '--no-audit', '--no-fund', `./${filename}`, 'react@19', 'react-dom@19'], dir);

  // CommonJS entry
  run(process.execPath, ['-e', 'require("react-i13n")'], dir);

  // ES module entry, bundled the way an app would
  esbuild.buildSync({
    stdin: { contents: 'export * from "react-i13n";', resolveDir: dir },
    bundle: true,
    write: false,
    logLevel: 'error'
  });

  console.log('The packed package installs and loads on its own.');
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
