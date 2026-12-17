import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';
import { createElement } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

await build({
  stdin: {resolveDir:process.cwd(), contents: `
    export {projects,cover,poster} from './app/catalog';
    export {initialPosts} from './app/news-data';
    export {default as News} from './app/news';
    export {ProjectDialog} from './app/projects';
  `},
  bundle:true, packages:'external', platform:'node', format:'esm', outfile:'.cache/test.mjs',
});
const { projects, cover, poster, initialPosts, News, ProjectDialog } = await import('./.cache/test.mjs');

const files = new Set();
const check = (ref, relativeTo = 'index.html') => {
  assert(ref.startsWith('./') || ref.startsWith('../'), 'Expected a relative URL for '+ref);
  for (const base of ['/', '/portfolio/']) {
    const root = 'https://example.github.io'+base;
    const url = new URL(ref, root+relativeTo);
    assert(url.href.startsWith(root), 'Bad subpath '+url.href);
    const file = decodeURIComponent(url.href.slice(root.length));
    assert(fs.existsSync(path.join('dist',file)), 'Missing '+file+' from '+relativeTo);
    files.add(file);
  }
};
const checkMarkup = html => {
  for (const [,ref] of html.matchAll(/(?:src|href|poster)="([^"]+)"/g)) {
    if (!/^(https?:|tel:|mailto:|#|data:)/.test(ref)) check(ref);
  }
};
const html = fs.readFileSync('dist/index.html','utf8');
checkMarkup(html);
assert(fs.existsSync('dist/.nojekyll'));
assert(html.includes('Mini Projects'));
assert(html.includes('MEKATEKA'));
assert.equal(html.match(/class="story"/g)?.length, 6);
for(const entry of fs.readdirSync('dist',{recursive:true})) {
  if(!/\.(js|css|html)$/.test(entry)) continue;
  const text = fs.readFileSync(path.join('dist',entry),'utf8');
  assert(!text.match(/\/api\/news|canEdit|news_entries|BGH_BMO_NEXUS/));
  if (entry.endsWith('.css')) {
    for (const [,ref] of text.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
      if(!ref.startsWith('data:')) check(ref,entry);
    }
  }
  if (entry.endsWith('.js')) {
    for (const [,ref] of text.matchAll(/(?:import\(|from|import)\s*["'](\.[^"']+\.js)["']/g)) check(ref,entry);
  }
}
for (const p of initialPosts) {
  if (p.image) check(p.image);
  assert(p.bodyKo && p.bodyEn && p.ko && p.en && p.section);
}
assert.equal(new Set(initialPosts.map(p=>p.id)).size, initialPosts.length);
for (const en of [false,true]) {
  const markup = render(createElement(News,{en,show(){}}));
  assert(markup.includes(en?'Activities &amp; awards':'대외 활동'));
  assert(markup.includes(en?'Personal projects':'개인 프로젝트'));
  checkMarkup(markup);
  for (const p of projects) {
    check(cover(p));
    check(poster(p.photo));
    assert(html.includes(p.title));
    for (let slide=-1;slide<p.media.length;slide++) {
      const text = render(createElement(ProjectDialog,{id:p.id,en,slide,show(){},go(){},close(){}}));
      assert(text.includes(p.title));
      assert(text.includes(p.description[en?1:0]));
      checkMarkup(text);
      if (slide===-1 && p.id==='wall') assert(text.includes(en?'Eye detail':'눈 확대'));
      if (slide===-1 && p.id==='so') assert(text.includes(en?'Auto demo':'자동 동작'));
    }
  }
}
for (const face of ['neutral','surprised','happy']) check('./faces/'+face+'.svg');
const loader = new GLTFLoader();
for (const name of ['wall','bmo','r3','so','inmoov']) {
  const ref = './models/'+name+'.glb';
  check(ref);
  const buff = fs.readFileSync(path.resolve('dist',ref));
  const data = buff.buffer.slice(buff.byteOffset,buff.byteOffset+buff.byteLength);
  const {scene} = await loader.parseAsync(data,'');
  assert(scene.children.length>0,name);
}
console.log('Korean and English, '+projects.length+' projects, '+initialPosts.length+' news entries, 5 GLB models, '+files.size+' local assets, root and subpath OK');
for(const locale of ['KO','EN']) {
 const fn='Geonho-Bae-Transcript-'+locale+'.pdf';
 assert.equal(fs.readFileSync('dist/'+fn).subarray(0,5).toString(),'%PDF-');
 check('./'+fn);
}
assert.equal((html.match(/href="\.\/Geonho-Bae-Transcript-KO\.pdf"/g)||[]).length,2);
assert.equal((html.match(/href="\.\/Geonho-Bae-CV\.pdf"/g)||[]).length,3);
