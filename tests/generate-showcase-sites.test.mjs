import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const sourceRoot = fileURLToPath(new URL('../', import.meta.url));
const typescript = createRequire(import.meta.url)('typescript');
const fontFiles = ['NotoSansThai-Variable.woff2', 'NotoSerifThai-Variable.woff2', 'OFL.txt', 'README.md'];
const checksum = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');

function checkFonts(site) {
  const layout = typescript.createSourceFile('layout.tsx', readFileSync(join(site, 'app', 'layout.tsx'), 'utf8'), typescript.ScriptTarget.Latest, true, typescript.ScriptKind.TSX);
  const imports = layout.statements.filter(typescript.isImportDeclaration).map((statement) => statement.moduleSpecifier.text);
  assert.ok(imports.includes('next/font/local'), 'Generated layout must load local fonts');
  assert.ok(!imports.includes('next/font/google'), 'Generated layout must build without Google Fonts');
  for (const file of fontFiles) {
    const packaged = join(site, 'app', 'fonts', file);
    assert.ok(existsSync(packaged), `Missing packaged font asset: ${file}`);
    assert.equal(checksum(packaged), checksum(join(sourceRoot, 'app', 'fonts', file)), file);
  }
  const referenced = new Set();
  function visit(node) {
    if (typescript.isPropertyAssignment(node) && node.name.getText(layout) === 'path' && typescript.isStringLiteral(node.initializer)) {
      referenced.add(node.initializer.text);
    }
    typescript.forEachChild(node, visit);
  }
  visit(layout);
  assert.deepEqual([...referenced].sort(), ['./fonts/NotoSansThai-Variable.woff2', './fonts/NotoSerifThai-Variable.woff2']);
}

const floorTokenNames = ['--color-bg', '--color-surface', '--color-fg', '--color-fg-muted', '--color-accent', '--color-accent-fg', '--color-border', '--color-focus', '--font-sans', '--font-serif', '--font-mono'];
const layoutImports = (site) => readFileSync(join(site, 'app', 'layout.tsx'), 'utf8').match(/^import '\.\/[^']+';$/gm);

// ADR-0007 design floor: the palette under the floor's token names, mapped in globals.css, loaded by the layout,
// documented in DESIGN.md, checked by design-floor.json and the CI job.
function checkDesignFloor(site, serviceSlug) {
  const theme = readFileSync(join(site, 'app', 'app-theme.css'), 'utf8');
  const values = Object.fromEntries([...theme.matchAll(/^\s*(--[\w-]+): ([^;]+);/gm)].map(([, name, value]) => [name, value]));
  for (const name of floorTokenNames) assert.ok(values[name], `app-theme.css must set ${name}`);
  assert.match(values['--font-mono'], /monospace, var\(--font-sans-thai\)$/, 'Thai glyphs in mono labels fall through to Noto after the system monospace');
  assert.deepEqual(layoutImports(site), ["import './design-floor/tokens.css';", "import './app-theme.css';", "import './globals.css';", "import './ux-floor.css';"]);

  const globals = readFileSync(join(site, 'app', 'globals.css'), 'utf8');
  const root = globals.slice(globals.indexOf(':root {'), globals.indexOf('}', globals.indexOf(':root {')));
  for (const [local, token] of [['bg', 'color-bg'], ['ink', 'color-fg'], ['muted', 'color-fg-muted'], ['line', 'color-border'], ['panel', 'color-surface'], ['accent', 'color-accent'], ['sans', 'font-sans'], ['serif', 'font-serif'], ['mono', 'font-mono']]) {
    assert.match(root, new RegExp(`--${local}: var\\(--${token}\\);`), `globals.css maps --${local} to --${token}`);
  }
  assert.match(globals, /^body \{[^}]*line-height: var\(--leading-thai\);/m, 'Thai body leading from the floor tokens');
  assert.match(readFileSync(join(site, 'app', 'ux-floor.css'), 'utf8'), /\.readiness-section h2, \.flow-section h2, [^{]*\{ letter-spacing: normal; line-height: var\(--leading-thai-heading/);

  const floor = JSON.parse(readFileSync(join(site, 'design-floor.json'), 'utf8'));
  assert.equal(floor.floor, '1.0.0');
  assert.deepEqual(floor.target, { static: 'out' });
  assert.deepEqual(floor.routes, ['/', '/services/', `/services/${serviceSlug}/`, { path: '/no-such-page/', status: 404 }]);
  assert.deepEqual(floor.widths, [320, 375, 390, 768, 1440]);
  assert.deepEqual(floor.waivers, []);
  assert.match(readFileSync(join(site, '.github', 'workflows', 'ci.yml'), 'utf8'), /design-floor:\n\s+uses: bookchaowalit\/platform-ci-workflows\/\.github\/workflows\/design-floor\.yml@[0-9a-f]{40}/);

  const design = readFileSync(join(site, 'DESIGN.md'), 'utf8');
  assert.match(design, /ADR-0007/);
  assert.match(design, /^## Tokens$/m);
  for (const name of floorTokenNames.slice(0, 8)) assert.ok(design.includes(`| \`${name}\` | \`${values[name]}\` |`), `DESIGN.md documents ${name} = ${values[name]}`);
  assert.match(design, /Waivers: ไม่มี/);
}

function listFiles(directory, root = directory, result = []) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = join(directory, entry.name);
    if (entry.isDirectory()) listFiles(file, root, result);
    else result.push(relative(root, file));
  }
  return result;
}

const templateRoot = join(sourceRoot, 'templates', 'site');
// Rewritten by the pSEO migration after the copy (from the same template files, so they still match).
const migratedFromTemplate = new Set(['lib/site-config.ts', 'components/pseo-page.tsx', 'lib/readiness.ts']);

function checkSiteTemplate(site) {
  for (const file of listFiles(templateRoot)) {
    assert.equal(checksum(join(site, file)), checksum(join(templateRoot, file)), `${file} must come from templates/site${migratedFromTemplate.has(file) ? ' (via the migration)' : ''}`);
  }
  const notFound = readFileSync(join(site, 'app', 'not-found.tsx'), 'utf8');
  const sitemap = readFileSync(join(site, 'app', 'sitemap.ts'), 'utf8');
  assert.match(notFound, /<Link\b[^>]*\bhref="\/"[^>]*>กลับหน้าแรก<\/Link>/, 'generated 404 must link back home');
  assert.ok(sitemap.includes("['/', '/services/', '/services/' + pseoService.slug + '/']"), 'generated sitemap must use trailing-slash routes');
  const pkg = JSON.parse(readFileSync(join(site, 'package.json'), 'utf8'));
  const base = JSON.parse(readFileSync(join(sourceRoot, 'package.json'), 'utf8'));
  assert.deepEqual(pkg.dependencies, base.dependencies, 'site dependencies must match the copied lockfile');
  assert.deepEqual(pkg.devDependencies, base.devDependencies, 'site devDependencies must match the copied lockfile');
  assert.deepEqual(pkg.overrides, base.overrides, 'site overrides must match the copied lockfile');
  assert.equal(pkg.dependencies.next, '16.4.5');
  assert.ok(!('eslint-config-next' in pkg.dependencies), 'eslint-config-next is a devDependency');
  for (const script of ['lint', 'typecheck', 'test', 'check']) assert.ok(pkg.scripts[script], `missing ${script} script`);
  const ci = readFileSync(join(site, '.github', 'workflows', 'ci.yml'), 'utf8');
  assert.match(ci, /bookchaowalit\/platform-ci-workflows\/\.github\/workflows\/ci-node\.yml@[0-9a-f]{40}/);
  assert.match(ci, /require-tests: true/);
  assert.match(ci, /npm run check/);
  assert.ok(existsSync(join(site, 'instrumentation-client.ts')), 'browser Sentry init');
  assert.ok(!existsSync(join(site, 'instrumentation.ts')), 'static export: no server Sentry runtime');
  assert.match(readFileSync(join(site, '.gitignore'), 'utf8'), /\*\.tsbuildinfo/);
}

// The parent's reviewed OSV exceptions cover the packages the copied lockfile brings in.
function checkOsvExceptions(site) {
  const ignores = (file) => [...readFileSync(file, 'utf8').matchAll(/^id = "([^"]+)"\nignoreUntil = (\S+)$/gm)].map(([, id, until]) => `${id} until ${until}`);
  const parent = ignores(join(sourceRoot, 'osv-scanner.toml'));
  assert.ok(parent.length > 0, 'parent osv-scanner.toml has no exceptions to compare');
  const own = ignores(join(site, 'osv-scanner.toml'));
  for (const entry of parent) assert.ok(own.includes(entry), `generated osv-scanner.toml is missing ${entry}`);
}

// `npm ci` in a clean generated site (as its CI runs it) must accept the copied lockfile.
// The toolchain check below symlinks node_modules, so it cannot see a package.json/lock mismatch.
function checkCleanInstall(site, fixture) {
  const env = { PATH: process.env.PATH, HOME: fixture, npm_config_cache: join(fixture, '.npm'), npm_config_update_notifier: 'false' };
  for (const args of [['ci', '--dry-run', '--ignore-scripts', '--no-audit', '--no-fund'], ['ls', '--package-lock-only', '--all']]) {
    const result = spawnSync('npm', args, { cwd: site, env, encoding: 'utf8' });
    if (result.error) throw result.error;
    assert.equal(result.status, 0, `npm ${args.join(' ')} failed in the generated site:\n${result.stdout}${result.stderr}`);
  }
  assert.ok(!existsSync(join(site, 'node_modules')), 'dry run must not install');
}

// One generated site must pass its own lint, typecheck and tests with the shared node_modules.
function checkSiteToolchain(site, run) {
  symlinkSync(join(sourceRoot, 'node_modules'), join(site, 'node_modules'), 'dir');
  const bin = (name) => join(sourceRoot, 'node_modules', name);
  for (const [label, args] of [
    ['tsc', [bin('typescript/bin/tsc'), '--noEmit', '-p', site]],
    ['eslint', [bin('eslint/bin/eslint.js'), site]],
    ['vitest', [bin('vitest/vitest.mjs'), 'run', '--root', site]],
  ]) {
    const result = run(args, site);
    assert.equal(result.status, 0, `${label} failed in the generated site:\n${result.stdout}${result.stderr}`);
  }
  unlinkSync(join(site, 'node_modules'));
}

function snapshot(directory, result = {}, root = directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = join(directory, entry.name);
    if (entry.isDirectory()) snapshot(file, result, root);
    else result[relative(root, file)] = checksum(file);
  }
  return result;
}

test('showcase tools package local fonts and preserve existing targets', () => {
  const fixture = mkdtempSync(join(tmpdir(), 'agency-font-test-'));
  const main = join(fixture, 'agency-main-web');
  try {
    mkdirSync(main);
    for (const directory of ['scripts', 'lib', 'app/fonts', '.github', 'templates']) {
      if (existsSync(join(sourceRoot, directory))) cpSync(join(sourceRoot, directory), join(main, directory), { recursive: true });
    }
    for (const file of ['package.json', 'package-lock.json']) cpSync(join(sourceRoot, file), join(main, file));
    symlinkSync(join(sourceRoot, 'node_modules'), join(main, 'node_modules'), 'dir');
    function run(args, cwd = main) {
      const result = spawnSync(process.execPath, args, { cwd, env: { PATH: process.env.PATH, TMPDIR: fixture }, encoding: 'utf8' });
      if (result.error) throw result.error;
      return result;
    }
    const generated = run(['scripts/generate-showcase-sites.mjs']);
    assert.equal(generated.status, 0, generated.stdout + generated.stderr);
    const sites = readdirSync(fixture).filter((name) => name.startsWith('agency-') && name.endsWith('-web') && name !== 'agency-main-web');
    assert.equal(sites.length, 14);
    for (const name of sites) checkFonts(join(fixture, name));
    for (const name of sites) checkSiteTemplate(join(fixture, name));
    for (const name of sites) {
      const pseo = readFileSync(join(fixture, name, 'lib', 'pseo.ts'), 'utf8');
      checkDesignFloor(join(fixture, name), pseo.match(/"slug": "([^"]+)"/)[1]);
    }
    // Each site gets its own world's palette, not one shared theme.
    assert.notEqual(readFileSync(join(fixture, 'agency-legal-web', 'app', 'app-theme.css'), 'utf8'), readFileSync(join(fixture, 'agency-energy-web', 'app', 'app-theme.css'), 'utf8'));
    checkOsvExceptions(join(fixture, 'agency-legal-web'));
    checkCleanInstall(join(fixture, 'agency-legal-web'), fixture);
    checkSiteToolchain(join(fixture, 'agency-legal-web'), run);

    const before = Object.fromEntries(sites.map((name) => [name, snapshot(join(fixture, name))]));
    const refused = run(['scripts/generate-showcase-sites.mjs']);
    assert.notEqual(refused.status, 0);
    assert.match(refused.stderr, /Refusing to overwrite existing directory/);
    assert.deepEqual(Object.fromEntries(sites.map((name) => [name, snapshot(join(fixture, name))])), before);

    const cyber = join(fixture, 'agency-cyber-security-web');
    rmSync(join(cyber, 'app', 'fonts'), { recursive: true });
    // Simulate a site from the older base, before the shared UX floor: the migration must bring these back.
    const floorFiles = ['app/ux-floor.css', 'app/design-floor/tokens.css', 'components/site-links.tsx', 'components/lang-text.tsx', 'lib/og-card.ts', 'scripts/og.mjs', 'public/og.png'];
    for (const file of floorFiles) rmSync(join(cyber, file));
    // Before the design floor the palette sat in globals.css: the migrated layout must not import a missing theme.
    rmSync(join(cyber, 'app', 'app-theme.css'));
    // Files as a site from the base before og.png had them (templates/site at 3e72174): the extensionless
    // opengraph-image module, tests that import it or expect localhost and a closed robots.txt, and no productionUrl.
    const legacy = join(sourceRoot, 'tests', 'fixtures', 'legacy-site');
    cpSync(join(legacy, 'opengraph-image.tsx.txt'), join(cyber, 'app', 'opengraph-image.tsx'));
    for (const test of ['opengraph.test.tsx', 'site-config.test.ts', 'ux-floor.test.tsx']) cpSync(join(legacy, test + '.txt'), join(cyber, 'tests', test));
    const sitePath = join(cyber, 'lib', 'site.ts');
    writeFileSync(sitePath, readFileSync(sitePath, 'utf8').replace(/^\s*"productionUrl": "[^"]*",\n/m, ''));
    assert.doesNotMatch(readFileSync(sitePath, 'utf8'), /productionUrl/);
    const migrated = run(['--input-type=module', '--eval', "const { migrateSites } = await import('./scripts/migrate-showcase-pseo.mjs'); await migrateSites({ onlySlugs: ['cyber-security'] });"]);
    assert.equal(migrated.status, 0, migrated.stdout + migrated.stderr);
    checkFonts(cyber);
    for (const file of floorFiles) assert.ok(existsSync(join(cyber, file)), `migration restores ${file}`);
    assert.ok(!layoutImports(cyber).includes("import './app-theme.css';"), 'no theme file, no theme import');
    assert.ok(!existsSync(join(cyber, 'app', 'opengraph-image.tsx')), 'migration removes the old opengraph-image file');
    assert.match(readFileSync(sitePath, 'utf8'), /"productionUrl": "https:\/\/solo-agency-cyber-security\.vercel\.app",/);
    assert.doesNotMatch(readFileSync(join(cyber, 'tests', 'opengraph.test.tsx'), 'utf8'), /opengraph-image/);
    assert.match(readFileSync(join(cyber, 'app', 'robots.ts'), 'utf8'), /Twitterbot/);
    // Cyber's promise mixes Thai and English, so LangText splits it: its tests and build must still pass.
    checkSiteToolchain(cyber, run);

    // A site from the app/og.png route era (templates/site before 1b97347): the route handler and a test that
    // imports it. Migration removes the route, writes public/og.png and replaces that test, so tsc and Vitest pass.
    const talent = join(fixture, 'agency-talent-web');
    rmSync(join(talent, 'public', 'og.png'));
    mkdirSync(join(talent, 'app', 'og.png'), { recursive: true });
    cpSync(join(legacy, 'og-route.tsx.txt'), join(talent, 'app', 'og.png', 'route.tsx'));
    cpSync(join(legacy, 'og-route.test.tsx.txt'), join(talent, 'tests', 'opengraph.test.tsx'));
    // The site's own test that still imports the route (with a test of its own) is kept and reported, not overwritten.
    const custom = "// Talent's own check.\nimport { it, expect } from 'vitest';\nit('keeps the card route', async () => { expect(await import('@/app/og.png/route')).toBeTruthy(); });\nit('talent-only check', () => { expect(1).toBe(1); });\n";
    writeFileSync(join(talent, 'tests', 'talent-og.test.tsx'), custom);
    const routeEra = run(['--input-type=module', '--eval', "const { migrateSites } = await import('./scripts/migrate-showcase-pseo.mjs'); await migrateSites({ onlySlugs: ['talent'] });"]);
    assert.equal(routeEra.status, 0, routeEra.stdout + routeEra.stderr);
    assert.equal(readFileSync(join(talent, 'tests', 'talent-og.test.tsx'), 'utf8'), custom, 'migration keeps a site-specific test');
    assert.match(routeEra.stderr, /Review by hand: .*talent-og\.test\.tsx/);
    rmSync(join(talent, 'tests', 'talent-og.test.tsx'));
    assert.ok(existsSync(join(talent, 'lib', 'og-manifest.json')), 'migration writes the og manifest');
    assert.ok(!existsSync(join(talent, 'app', 'og.png')), 'migration removes the app/og.png route handler');
    assert.ok(existsSync(join(talent, 'public', 'og.png')), 'migration writes the static public/og.png');
    assert.ok(layoutImports(talent).includes("import './app-theme.css';"), 'migration keeps the theme import of a design-floor site');
    assert.doesNotMatch(readFileSync(join(talent, 'tests', 'opengraph.test.tsx'), 'utf8'), /@\/app\/og\.png\/route/);
    checkSiteToolchain(talent, run);
  } finally {
    rmSync(fixture, { recursive: true, force: true });
  }
});
