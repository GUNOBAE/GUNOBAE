import {useState} from 'react';
import {ArrowUpRight, Link2, Minus, Plus} from 'lucide-react';
import {initialPosts, type NewsPost} from './news-data';
import type {OpenProject} from './projects';
import {Dialog} from './shared';

const types = {
  research: ['연구', 'Research'],
  build: ['제작', 'Build'],
  award: ['수상', 'Award'],
  event: ['활동', 'Event'],
  education: ['교육', 'Education']
};
const covers = new Map([
  ['germany', './news/wuppertal.svg'],
  ['camp', './news/award.svg']
]);
const links = {
  earbud: 'so',
  expressions: 'bmo',
  'quad-prototype': 'r3',
  inmoov: 'tendon',
  'wall-team': 'wall'
} as const;

const perColumn = 3;
const years = [...new Set(initialPosts.map(p => p.date.slice(0,4)))];
const headline = (p: NewsPost, en: boolean) => (en?p.en:p.ko) || p.ko || p.en;
const body = (p: NewsPost, en: boolean) => (en?p.bodyEn:p.bodyKo) || p.bodyKo || p.bodyEn;

function cover(post: NewsPost) {
  if (post.id === 'lab' && post.image === './work/mekateka.png') return './news/lab-cover.png';
  return post.image || covers.get(post.id);
}

function Stamp({post,en}: {post: NewsPost, en: boolean}) {
  return <span className="stamp">
    <time dateTime={post.date}>{post.date.replaceAll('-', '.')}</time>
    <span className={'kind '+post.kind}>{types[post.kind][en?1:0]}</span>
  </span>;
}

export default function News({en,show}: {en: boolean, show: OpenProject}) {
  const [year,filter] = useState('');
  const [all,expand] = useState(false);
  const [article,read] = useState<NewsPost|null>(null);
  const t = (ko: string, eng: string) => en ? eng : ko;
  const list = initialPosts.filter(p => p.date.startsWith(year));
  const groups = [
    {key: 'public', name: t('대외 활동','Activities & awards')},
    {key: 'personal', name: t('개인 프로젝트','Personal projects')}
  ].map(g => ({...g, items: list.filter(p => p.section === g.key)}));
  const related = article && Object.hasOwn(links,article.id) ? links[article.id as keyof typeof links] : null;

  return <section className="news" id="news">
    <div className="heading">
      <h2>News</h2>
      <div className="news-actions">
        {(all || groups.some(g => g.items.length>perColumn)) &&
          <button className="more" aria-expanded={all} aria-controls="news-feed" onClick={()=>{filter('');expand(!all)}}>
            {all?t('접기','Show less'):t('전체 보기','View all')}{all?<Minus/>:<Plus/>}
          </button>}
      </div>
    </div>
    {all && years.length>1 && <div className="years">
      {['',...years].map(y => <button key={y} onClick={()=>filter(y)} aria-pressed={year===y}>{y||t('전체','All years')}</button>)}
    </div>}
    <div className="news-columns" id="news-feed">
      {groups.map(group => <section className="news-column" key={group.key} aria-labelledby={'news-'+group.key}>
        <h3 id={'news-'+group.key}>{group.name}<span>{String(group.items.length).padStart(2,'0')}</span></h3>
        {(all?group.items:group.items.slice(0,perColumn)).map(post =>
          <button key={post.id} className="story" onClick={()=>read(post)} aria-haspopup="dialog">
            {cover(post) && <span className="story-art" aria-hidden="true">
              <img loading="lazy" decoding="async" src={cover(post)} alt=""/>
            </span>}
            <span className="story-copy">
              <span className="story-meta"><Stamp post={post} en={en}/><ArrowUpRight size={18} strokeWidth={1.65} aria-hidden="true"/></span>
              <strong>{headline(post,en)}</strong>
              {body(post,en) && <span className="story-lede">{body(post,en).slice(0,240)}</span>}
            </span>
          </button>)}
        {group.items.length===0 && <p className="empty-news">{t('등록된 소식 없음','No updates yet')}</p>}
      </section>)}
    </div>
    {article && <Dialog title={headline(article,en)} en={en} className="article" onClose={()=>read(null)}>
      <Stamp post={article} en={en}/>
      {cover(article) && <img src={cover(article)} alt=""/>}
      {body(article,en) && <p className="article-body">{body(article,en)}</p>}
      <div className="post-tools">
        {related && <button className="out" onClick={()=>{read(null);show(related)}}>{t('프로젝트 보기','View project')}<ArrowUpRight size={16}/></button>}
        {article.url && <a className="out" href={article.url} target="_blank" rel="noreferrer">
          <Link2 size={17}/>{article.url.startsWith('https://github.com/')?'GitHub':t('관련 링크','Related link')}
        </a>}
      </div>
    </Dialog>}
  </section>;
}
