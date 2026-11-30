// 공개 사이트 점검: node audit.mjs [주소]  (기본 config.mjs의 ORIGIN)
// 페이지를 모두 돌며 깨진 링크·제목·설명·대표 주소·애드센스 코드·h1·이미지 대체 글자·사이트맵 누락을 확인합니다.
import {ORIGIN as DEFAULT} from './config.mjs';
const ORIGIN = process.argv[2] || DEFAULT;
const seen = new Map(), queue = ['/'], issues = [], titles = new Map(), descs = new Map();
while (queue.length) {
  const p = queue.shift(); if (seen.has(p)) continue;
  const r = await fetch(ORIGIN + p, {redirect: 'manual'}); seen.set(p, r.status);
  if (r.status !== 200) { issues.push(`${r.status} ${p}`); continue; }
  if (!(r.headers.get('content-type') || '').includes('html')) continue;
  const h = await r.text();
  const t = h.match(/<title>([^<]*)/)?.[1], d = h.match(/name="description" content="([^"]*)/)?.[1], can = h.match(/rel="canonical" href="([^"]*)/)?.[1];
  if (!t) issues.push('제목 없음 ' + p); else titles.set(t, [...(titles.get(t) || []), p]);
  if (!d) issues.push('설명 없음 ' + p); else descs.set(d, [...(descs.get(d) || []), p]);
  if (p !== '/404.html' && can !== ORIGIN + p) issues.push(`대표 주소 ${p} -> ${can}`);
  if (!/<head>[\s\S]*ca-pub-1265732107215441[\s\S]*<\/head>/.test(h)) issues.push('head에 애드센스 코드 없음 ' + p);
  if (/noindex/i.test(h)) issues.push('noindex ' + p);
  if ((h.match(/<h1/g) || []).length !== 1) issues.push(`h1 ${(h.match(/<h1/g) || []).length}개 ${p}`);
  if (/<img(?![^>]*alt=)[^>]*>/.test(h)) issues.push('대체 글자 없는 이미지 ' + p);
  for (const [, u] of h.matchAll(/(?:href|src)="([^"#]+)/g)) {
    if (u.startsWith(ORIGIN)) queue.push(new URL(u).pathname);
    else if (u.startsWith('/') && !u.startsWith('//')) queue.push(u.split('?')[0]);
  }
}
for (const v of titles.values()) if (v.length > 1) issues.push('제목 중복: ' + v.join(', '));
for (const v of descs.values()) if (v.length > 1) issues.push('설명 중복: ' + v.join(', '));
for (const f of ['/robots.txt', '/sitemap.xml', '/ads.txt', '/rss.xml']) { const r = await fetch(ORIGIN + f); if (r.status !== 200) issues.push(`${r.status} ${f}`); }
const ads = await (await fetch(ORIGIN + '/ads.txt')).text();
if (ads.trim() !== 'google.com, pub-1265732107215441, DIRECT, f08c47fec0942fa0') issues.push('ads.txt 내용 다름: ' + JSON.stringify(ads));
if ((await fetch(ORIGIN + '/없는-페이지-점검/')).status !== 404) issues.push('없는 주소가 404가 아님');
const locs = [...(await (await fetch(ORIGIN + '/sitemap.xml')).text()).matchAll(/<loc>([^<]+)/g)].map(m => new URL(m[1]).pathname);
const pages = [...seen].filter(([p, s]) => p.endsWith('/') && s === 200).map(([p]) => p);
const missing = pages.filter(p => !locs.includes(p));
if (missing.length) issues.push('사이트맵에 없는 페이지: ' + missing.join(' '));
console.log(`페이지 ${pages.length}개, 사이트맵 ${locs.length}개`);
console.log(issues.length ? '문제:\n' + issues.join('\n') : '문제 없음');
process.exitCode = issues.length ? 1 : 0;
