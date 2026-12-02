// 발행 전 글 품질 검사: node quality.mjs <slug>   (slug 없이 실행하면 전체 글을 한 줄씩 요약)
// '고칠 것'이 하나라도 있으면 종료 코드 1. 숫자 기준은 어림이라, 걸리면 글을 다시 읽고 판단합니다.
import {guides} from './guides.mjs';
import {figures} from './figures.mjs';

const strip = s => s.replace(/<[^>]+>/g, '');
// "○○는 ~라고 적었어요 / ~에 따르면"처럼 자료를 옮겨 읽는 표현
const ATTR = /(에 따르면|라고 (적|설명|권|소개|안내|해요|말|밝|쓰|부르|정리|봐|했|경고)|고 (적었|설명해|권해|소개해|안내해|밝혔|정리해|써요))/g;
const META = /이 글에서 읽은|읽은 자료|자료는 .{0,20}다루지 않/g;
const slugs = new Set(guides.map(g => g.slug));

export function check(g) {
  const bad = [], warn = [];
  const html = [g.lead, ...g.sections.map(s => s[1]), g.extra || '', ...g.faq.map(f => f[1])].join('\n');
  const prose = strip([g.lead, ...g.sections.map(s => s[1]), ...g.faq.map(f => f[1])].join('\n'));
  const len = strip(html).replace(/\s/g, '').length;
  const sentences = (prose.match(/[요다죠까][.!?]/g) || []).length || 1;
  const attr = (prose.match(ATTR) || []).length, pct = Math.round(attr / sentences * 100);
  const links = [...html.matchAll(/href="\/guides\/([^"/]+)\/"/g)].map(m => m[1]);
  const kr = g.sources.some(s => /\.kr(\/|$)/.test(s[1]));
  if (pct > 10) bad.push(`자료를 옮겨 읽는 문장이 많음: ${attr}개(${pct}%, 10% 이하로)`);
  if (META.test(prose)) bad.push('"이 글에서 읽은 자료는…" 같은 제작 과정 설명이 본문에 있음');
  if (/직접 읽고|바탕으로 정리/.test(g.note)) bad.push('note에 출처를 나열함(출처는 글 끝에 이미 있음)');
  if (new Set(links).size < 2) bad.push(`본문에서 관련 글로 가는 링크가 ${new Set(links).size}개(2개 이상)`);
  for (const l of links) if (!slugs.has(l)) bad.push('없는 글로 가는 링크: ' + l);
  if (links.includes(g.slug)) bad.push('자기 글로 가는 링크');
  if (g.sources.length < 3) bad.push(`출처 ${g.sources.length}개(3개 이상)`);
  if (len < 3000) bad.push(`본문 ${len}자(3000자 이상)`);
  if (!kr) warn.push('한국 자료(.kr) 없음: 한국 기준·통계가 있는 주제면 넣기');
  if (g.sources.some(s => /medicalxpress|sciencedaily|phys\.org|eurekalert|news\./i.test(s[1]))) warn.push('언론·보도자료 출처 있음: 원 논문·기관 자료로 바꾸기');
  if (!(figures[g.slug] || []).length) warn.push('그림 없음');
  return {bad, warn, pct, len, links: links.length};
}

const slug = process.argv[2];
if (slug) {
  const g = guides.find(x => x.slug === slug);
  if (!g) { console.error('그런 글이 없어요: ' + slug); process.exit(2); }
  const r = check(g);
  console.log(`${g.slug}: 본문 ${r.len}자, 자료 인용 ${r.pct}%, 관련 글 링크 ${r.links}개`);
  r.bad.forEach(b => console.log('고칠 것  ' + b));
  r.warn.forEach(w => console.log('살펴볼 것 ' + w));
  if (!r.bad.length) console.log('통과');
  process.exitCode = r.bad.length ? 1 : 0;
} else {
  for (const g of guides) { const r = check(g); console.log(`${g.published} ${r.bad.length ? '고칠 것 ' + r.bad.length : '통과    '}  인용 ${String(r.pct).padStart(2)}% 링크 ${r.links}  ${g.slug}`); }
}
