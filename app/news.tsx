import {useState, useEffect} from 'react';
import {ArrowUpRight, Download, FileText, ExternalLink, Box, Minus, Plus} from 'lucide-react';
import {initialPosts, winterSchoolRecap, type NewsPost} from './news-data';
import type {OpenProject} from './projects';
import {Dialog} from './shared';
import {Reactions} from './community';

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

const winterSchool = 'kros-winter-school-2026';
const winterCertificate = './Geonho-Bae-KROS-Winter-School-2026.pdf';

function WinterSchoolStory({post, en}: {post: NewsPost, en: boolean}) {
  const t = (ko: string, eng: string) => en ? eng : ko;
  const recap = winterSchoolRecap[en ? 'en' : 'ko'];
  return <article className="winter-story" lang={en ? 'en' : 'ko'}>
    <div className="winter-meta">
      <span>{t('한국로봇학회', 'Korea Robotics Society')}</span>
      <time dateTime={post.date}>{t('2026년 12월 22~23일', 'December 22–23, 2026')}</time>
    </div>
    <section>
      <div>
        <h4>{t('참가 계기', 'Why I went')}</h4>
        {recap.intro.map(p => <p key={p}>{p}</p>)}
      </div>
      <img src={cover(post)} width="1152" height="678"
        alt={t('실습을 소개하는 민형기 박사님', 'Dr. Min introducing the workshop')}/>
    </section>
    <section>
      <div>
        <h4>{t('이틀 동안 배운 내용', 'What I learned')}</h4>
        <dl>
          {recap.topics.map(([topic, detail]) => <div key={topic}>
            <dt>{topic}</dt>
            <dd>{detail}</dd>
          </div>)}
        </dl>
      </div>
      <img src="./news/kros-nav.webp" width="974" height="664" loading="lazy"
        alt={t('왼쪽은 RViz 주행 지도, 오른쪽은 MuJoCo로 재현한 핑크랩 부스', 'The RViz map and a MuJoCo simulation of the PinkLAB booth')}/>
    </section>
    <section>
      <div>
        <h4>{t('수업을 마치고', 'After class')}</h4>
        {recap.closing.map(p => <p key={p}>{p}</p>)}
      </div>
      <img src="./news/kros-card.webp" width="1152" height="600" loading="lazy"
        alt={t('민형기 박사님과 교환한 핑크랩 명함', 'The PinkLAB business card Dr. Min gave me')}/>
    </section>
    <div className="winter-cert">
      <a href={winterCertificate} target="_blank" rel="noopener noreferrer">
        <FileText aria-hidden size={21}/><span>{t('수료증 보기', 'View certificate')} <small>PDF</small></span>
      </a>
      <a href={winterCertificate} download aria-label={t('수료증 PDF 다운로드', 'Download certificate PDF')}>
        <Download aria-hidden size={19}/>{t('다운로드', 'Download')}
      </a>
    </div>
  </article>;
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
  useEffect(() => {
    const postId = new URLSearchParams(window.location.search).get('post');
    if (postId) read(initialPosts.find(p=>p.id===postId) ?? null);
    const openPost = (event: Event) => {
      const id = (event as CustomEvent<unknown>).detail;
      const found = initialPosts.find(post => post.id === id);
      if (found) read(found);
    };
    const announce = () => {
      window.dispatchEvent(new CustomEvent('cv-feed', {detail: initialPosts}));
    };
    window.addEventListener('cv-news', openPost);
    window.addEventListener('cv-feed-request', announce);
    announce();
    return () => {
      window.removeEventListener('cv-news', openPost);
      window.removeEventListener('cv-feed-request', announce);
    };
  }, []);
  function closeArticle() {
    const url = new URL(window.location.href);
    if (article && url.searchParams.get('post') === article.id) {
      url.searchParams.delete('post');
      window.history.replaceState(window.history.state, '', url);
    }
    read(null);
  }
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
        {group.items.length===0 && <p className="empty-news">{t('이 기간에 올라온 글이 없어요.','No updates for this period.')}</p>}
      </section>)}
    </div>
    {article && <Dialog title={headline(article,en)} en={en} className={article.id===winterSchool?"article winter-dialog":"article"} onClose={closeArticle}>
      {article.id===winterSchool ? <WinterSchoolStory post={article} en={en}/> : <>
        <Stamp post={article} en={en}/>
        {cover(article) && <img src={cover(article)} alt=""/>}
        {body(article,en) && <p className="article-body">{body(article,en)}</p>}
      </>}
      <div className="post-tools">
        {related && <button className="out" onClick={()=>{closeArticle();show(related)}}><Box size={17}/>{t('프로젝트 보기','View project')}</button>}
        {article.url && <a className="out" href={article.url} target="_blank" rel="noreferrer">
          <ExternalLink size={16}/>{article.url.startsWith('https://github.com/')?'GitHub':t('자세히 보기','Learn more')}
        </a>}
      </div>
      <Reactions subject={'n-'+article.id} en={en}/>
    </Dialog>}
  </section>;
}
