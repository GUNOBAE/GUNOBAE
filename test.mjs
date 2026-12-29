import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { Script } from 'node:vm';
import { build } from 'esbuild';
import { createElement } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

await build({
  stdin: {resolveDir:process.cwd(), contents: `
    export {projects,cover,poster,brief} from './app/catalog';
    export {initialPosts,winterSchoolRecap} from './app/news-data';
    export {default as News} from './app/news';
    export {ProjectDialog} from './app/projects';
  `},
  bundle:true, packages:'external', platform:'node', format:'esm', outfile:'.cache/test.mjs',
});
const { projects, cover, poster, brief, initialPosts, winterSchoolRecap, News, ProjectDialog } = await import('./.cache/test.mjs');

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
check('./cv-community.js');
for(const slot of ['about','mini','skills']) assert(html.includes('data-cv-slot="'+slot+'"'));
assert(html.includes('href="#skills"'));

// About, Mini Projects and Skills are filled by the deferred R10 module after hydration.
// Exercise the same slot renderer without sending network requests.
const moduleSource = new Script(fs.readFileSync('dist/cv-community.js','utf8'), {filename:'cv-community.js'});
function mountSections(lang, mobile=false) {
  const slots = ['about','mini','skills'].map(cvSlot => ({dataset:{cvSlot}}));
  const target = () => ({addEventListener(){}, dispatchEvent(){}});
  const nodes = Object.fromEntries(['#detail','#pane','#skills','#u10-field','#u10-domains'].map(s=>[s,target()]));
  const matchMedia = () => ({...target(),matches:mobile});
  const document = {
    ...target(), documentElement:{lang,style:{setProperty(){}}},
    querySelector:selector=>nodes[selector]??null,
    querySelectorAll:selector=>selector==='[data-cv-slot]'?slots:[]
  };
  moduleSource.runInNewContext({
    document, window:{...target(),matchMedia}, location:{hash:''}, matchMedia,
    innerHeight:850, Event, IntersectionObserver:class {observe(){}},
    localStorage:{getItem(){return null}}
  }, {timeout:3000});
  const [about,mini,skills]=slots.map(slot=>slot.innerHTML);
  assert.match(about,/id="about"/);
  assert.match(mini,/Mini Projects/);
  for (const id of ['mount','clamp']) assert(mini.includes('data-mini="'+id+'"'));
  assert.match(skills,/<h2[^>]*>Skills[^]*?<span class="skills-beta">BETA<\/span><\/h2>/);
  assert(!skills.includes('data-review7'));
  const tree = nodes['#u10-field'].innerHTML;
  const count = tree.match(/data-leaf10="/g)?.length;
  assert(mobile ? count>0 && count<31 : count===31, 'Unexpected skill count for '+lang);
  return about+mini+skills+tree;
}

const koreanSections = mountSections('ko');
for(const markup of [koreanSections,mountSections('en'),mountSections('ko',true),mountSections('en',true)]) checkMarkup(markup);
const completeMarkup = html+koreanSections;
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
const winter = initialPosts.find(p=>p.id==='kros-winter-school-2026');
assert.equal(winter?.date,'2026-12-23');
assert.equal(winter.image,'./work/kros-class.webp');
const newsSource = fs.readFileSync('app/news.tsx','utf8');
for(const ref of [winter.image,'./news/kros-nav.webp','./news/kros-card.webp']) {
  check(ref);
  const bytes = fs.readFileSync(path.resolve('dist',ref));
  assert.equal(bytes.subarray(0,4).toString(),'RIFF',ref);
  assert.equal(bytes.subarray(8,12).toString(),'WEBP',ref);
  if(ref!==winter.image) assert(newsSource.includes(ref));
}
const certificate = './Geonho-Bae-KROS-Winter-School-2026.pdf';
check(certificate);
assert(newsSource.includes(certificate));
assert.equal(fs.readFileSync(path.resolve('dist',certificate)).subarray(0,5).toString(),'%PDF-');
for (const en of [false,true]) {
  const markup = render(createElement(News,{en,show(){}}));
  assert(markup.includes(en?'Activities &amp; awards':'대외 활동'));
  assert(markup.includes(en?'Personal projects':'개인 프로젝트'));
  assert(markup.includes(render(createElement('strong',null,en?winter.en:winter.ko))));
  const recap=winterSchoolRecap[en?'en':'ko'];
  assert(recap.topics.length && recap.intro.length && recap.closing.length);
  checkMarkup(markup);
  for (const p of projects) {
    check(cover(p));
    check(poster(p.photo));
    assert(html.includes(p.title));
    for (let slide=-1;slide<p.media.length;slide++) {
      const text = render(createElement(ProjectDialog,{id:p.id,en,slide,show(){},go(){},close(){}}));
      assert(text.includes(p.title));
      for(const copy of [brief[p.id][en?1:0],p.description[en?1:0]]) {
        assert(text.includes(render(createElement('p',null,copy))), 'Missing project copy for '+p.id);
      }
      assert(text.includes('data-subject="p-'+p.id+'"'));
      assert(text.includes('data-cv-image="'+slide+'"'));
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
assert.equal((completeMarkup.match(/href="\.\/Geonho-Bae-Transcript-KO\.pdf"/g)||[]).length,2);
assert.equal((completeMarkup.match(/href="\.\/Geonho-Bae-CV\.pdf"/g)||[]).length,3);
