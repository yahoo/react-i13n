/**
 * Builds and serves the functional test page. Expects `dist/` to be built already.
 *
 *   node tests/functional/run.js          run the tests in a headless browser, then exit
 *   node tests/functional/run.js --watch  keep serving the page and rebuild on change
 *
 * The headless run uses an installed browser: Chrome by default, or set
 * BROWSER_CHANNEL (e.g. `msedge`) to use another one supported by Playwright.
 */
const { spawn } = require('child_process');
const path = require('path');
const esbuild = require('esbuild');

const root = path.resolve(__dirname, '../..');
const watch = process.argv.includes('--watch');

// The bundles are built in memory on every request, so nothing is written to disk.
async function serve() {
  const context = await esbuild.context({
    absWorkingDir: root,
    entryPoints: {
      main: 'tests/functional/bootstrap.js',
      'i13n-functional': 'tests/functional/i13n-functional.jsx'
    },
    outdir: 'tests/functional',
    bundle: true,
    write: false,
    sourcemap: 'inline',
    define: { global: 'window' },
    logLevel: 'warning'
  });
  const { port } = await context.serve({
    host: '127.0.0.1',
    port: watch ? 9999 : undefined,
    servedir: root
  });
  return { context, url: `http://127.0.0.1:${port}/tests/functional/page.html` };
}

async function runTests(url) {
  // eslint-disable-next-line global-require
  const { chromium } = require('playwright-core');
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' });
  try {
    const page = await browser.newPage();
    page.on('pageerror', (error) => console.error('Page error:', error));
    await page.goto(url);
    await page.waitForFunction(() => window.mochaResults, null, { timeout: 30000 });
    return await page.evaluate(() => window.mochaResults);
  } finally {
    await browser.close();
  }
}

function report({ passes, failures, pending, tests, reports }) {
  reports.forEach(({ titles, name, stack, message }) => {
    console.error(`\nFAILED ${[...titles, name].join(' > ')}\n${stack || message}`);
  });
  console.log(`\nFunctional tests: ${passes} passed, ${failures} failed, ${pending} pending, ${tests} total`);
  // An empty run means the page is broken, so it must not count as a success.
  return failures === 0 && passes > 0;
}

async function main() {
  const { context, url } = await serve();

  if (watch) {
    // The page loads the library from dist/, so keep that up to date with src/ as well.
    spawn('npm', ['run', 'dist-cjs', '--', '--watch'], {
      cwd: root,
      stdio: 'inherit',
      shell: process.platform === 'win32'
    });
    console.log(`\nFunctional test page: ${url}\nReload it to pick up changes. Press Ctrl+C to stop.\n`);
    return;
  }

  try {
    process.exitCode = report(await runTests(url)) ? 0 : 1;
  } finally {
    await context.dispose();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
