// 룸 모드 계산기: 축 모드 f = n × c ÷ (2L), c = 331.4 + 0.6 × 기온
const $ = id => document.getElementById(id);
const f1 = v => (Math.round(v * 10) / 10).toLocaleString('ko-KR');
const f2 = v => (Math.round(v * 100) / 100).toLocaleString('ko-KR');
const MAX = 300, NEAR = 0.05;
function run() {
  const dims = [['가로', +$('rm-x').value], ['세로', +$('rm-y').value], ['높이', +$('rm-z').value]];
  const temp = +$('rm-t').value;
  if (dims.some(([, l]) => !(l > 0.5 && l < 50)) || !isFinite(temp)) return $('rm-out').innerHTML = '<p>길이는 0.5~50m 사이의 숫자로 넣어 주세요.</p>';
  const c = 331.4 + 0.6 * temp;
  const modes = [];
  for (const [name, L] of dims) for (let n = 1; n * c / (2 * L) <= MAX; n++) {
    const f = n * c / (2 * L);
    const nodes = Array.from({length: n}, (_, k) => (2 * k + 1) * L / (2 * n));
    modes.push({f, name, n, L, nodes});
  }
  modes.sort((a, b) => a.f - b.f);
  for (const m of modes) m.near = modes.filter(o => o !== m && o.name !== m.name && Math.abs(o.f - m.f) <= NEAR * m.f);
  const rows = modes.map(m => `<tr${m.near.length ? ' class="rm-warn"' : ''}><td><b>${f1(m.f)}Hz</b></td><td>${m.name} ${f1(m.L)}m의 ${m.n}번째</td><td>${m.nodes.length > 4 ? m.nodes.length + '곳' : m.nodes.map(f2).join(' · ') + 'm'}</td><td>${f2(c / (4 * m.f))}m</td><td>${m.near.length ? '⚠ ' + m.near.map(o => `${o.name} ${f1(o.f)}Hz`).join(', ') + '와 가까움' : ''}</td></tr>`).join('');
  const warn = modes.filter(m => m.near.length && m.f <= 150).length;
  $('rm-out').innerHTML = `<p class="calc-out">소리 속도 초속 ${f1(c)}m 기준, ${MAX}Hz 아래 축 모드 <b>${modes.length}개</b>${warn ? ` · 150Hz 아래에서 겹침 표시가 붙은 줄 <b>${warn}개</b>` : ' · 150Hz 아래에서 겹치는 음 없음'}</p><div class="table-scroll"><table><thead><tr><th>주파수</th><th>어느 길이에서</th><th>마디 자리<br>(그 벽에서 잰 거리)</th><th>배에서 마디까지</th><th>겹침</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
for (const id of ['rm-x', 'rm-y', 'rm-z', 'rm-t']) $(id).addEventListener('input', run);
run();
