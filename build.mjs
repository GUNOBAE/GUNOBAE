import { build } from 'esbuild';
import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { basename } from 'node:path';

await rm('dist', { recursive: true, force: true });
await cp('public', 'dist', {recursive:true});
await writeFile('dist/.nojekyll', '');

// Pre-render content for search engines and the first paint. The browser hydrates
// this same component and only fetches Three.js when a robot is selected.
await mkdir('.cache', {recursive:true});
await build({
  entryPoints: ['app/page.tsx'],
  platform: 'node',
  format: 'esm',
  bundle: true,
  packages: 'external',
  outfile: '.cache/portfolio.mjs',
});
const {default: Portfolio} = await import('./.cache/portfolio.mjs');
const markup = renderToString(createElement(Portfolio));

const {metafile} = await build({
  entryPoints: ['app/client.tsx', 'app/styles.css'],
  bundle: true,
  minify: true,
  metafile: true,
  splitting: true,
  format: 'esm',
  target: ['es2022'],
  outdir: 'dist',
  entryNames: '[name]-[hash]',
  chunkNames: 'js/[name]-[hash]',
  charset: 'utf8',
  define: { 'process.env.NODE_ENV': '"production"' },
  plugins: [{
    name: 'keep-relative-css-urls',
    setup(builder) {
      builder.onResolve({filter: /.*/}, args => {
        if (args.kind === 'url-token') return {path:args.path,external:true};
      });
    },
  }],
});

function entryPath(entry) {
  const match = Object.entries(metafile.outputs).find(([, out]) => out.entryPoint === entry);
  if (!match) throw new Error('Missing asset '+entry);
  return './'+basename(match[0]);
}
await writeFile('dist/index.html', `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Geonho Bae · Robotics &amp; Mechatronics</title>
  <meta name="description" content="배건호의 로봇 프로젝트와 활동 기록. Quadruped R3, SO-101 × AmazingHand, BMO and more.">
  <link rel="icon" href="./favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${entryPath('app/styles.css')}">
  <script type="module" src="${entryPath('app/client.tsx')}"></script>
</head>
<body>
  <div id="portfolio">${markup}</div>
</body>
</html>
`);
console.log('Built dist/index.html');
