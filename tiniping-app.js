(() => {
  'use strict';
  const items = Array.isArray(window.TINIPING_ITEMS) ? window.TINIPING_ITEMS : [];
  const $ = (id) => document.getElementById(id);
  const groups = ['전체', '주인공', '로열 친구들', '친구들', '이야기'];
  const grid = $('card-grid');
  const search = $('search');
  const dialog = $('detail-dialog');
  let group = '전체';
  let previous = null;
  let locked = false;

  function renderChips() {
    const box = $('chips'); box.replaceChildren();
    groups.forEach((name) => {
      const button = document.createElement('button');
      button.type = 'button'; button.className = `chip${name === group ? ' active' : ''}`;
      button.textContent = name; button.setAttribute('aria-pressed', String(name === group));
      button.addEventListener('click', () => { group = name; renderChips(); renderCards(); });
      box.append(button);
    });
  }
  function makeCard(item) {
    const button = document.createElement('button'); button.type = 'button'; button.className = 'character-card';
    button.setAttribute('aria-label', `${item.name} 자세히 보기`);
    const emoji = document.createElement('span'); emoji.className = 'card-emoji'; emoji.textContent = item.emoji || '✦';
    const tag = document.createElement('span'); tag.className = 'card-group'; tag.textContent = item.group;
    const name = document.createElement('h3'); name.className = 'card-name'; name.textContent = item.name;
    const summary = document.createElement('p'); summary.className = 'card-summary'; summary.textContent = item.summary;
    const more = document.createElement('span'); more.className = 'card-more'; more.textContent = '친구 알아보기 +';
    button.append(emoji, tag, name, summary, more);
    button.addEventListener('click', () => openDetail(item));
    return button;
  }
  function renderCards() {
    const q = search.value.trim().toLocaleLowerCase('ko');
    const matches = items.filter((item) => (group === '전체' || item.group === group) && [item.name,item.summary,item.detail].some((v) => String(v || '').toLocaleLowerCase('ko').includes(q)));
    grid.replaceChildren(...matches.map(makeCard));
    $('result-count').textContent = `${matches.length}명의 친구`;
    $('empty-state').hidden = matches.length > 0;
  }
  function openDetail(item) {
    $('detail-emoji').textContent = item.emoji || '✦';
    $('detail-group').textContent = item.group;
    $('detail-name').textContent = item.name;
    $('detail-summary').textContent = item.summary;
    $('detail-text').textContent = item.detail || '';
    $('detail-tip').textContent = item.tip ? `✨ ${item.tip}` : '';
    const source = $('detail-source');
    if (item.source && /^https:\/\//.test(item.source)) { source.href = item.source; source.hidden = false; }
    else { source.removeAttribute('href'); source.hidden = true; }
    dialog.showModal(); $('dialog-close').focus();
  }
  function shuffle(array) {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [copy[i],copy[j]] = [copy[j],copy[i]]; }
    return copy;
  }
  function newQuiz() {
    const pool = items.filter((item) => item.summary && item.group !== '이야기');
    if (pool.length < 3) { $('quiz-question').textContent = '퀴즈를 준비 중이에요.'; return; }
    const options = pool.filter((item) => item !== previous);
    const answer = options[Math.floor(Math.random() * options.length)] || pool[0]; previous = answer; locked = false;
    $('quiz-question').textContent = `“${answer.summary}” 누구일까요?`;
    $('quiz-feedback').textContent = '';
    const box = $('quiz-options'); box.replaceChildren();
    shuffle([answer, ...shuffle(pool.filter((item) => item.name !== answer.name)).slice(0, 2)]).forEach((item) => {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'quiz-option'; button.textContent = item.name;
      button.addEventListener('click', () => {
        if (locked) return; locked = true;
        [...box.children].forEach((b) => { b.disabled = true; if (b.textContent === answer.name) b.classList.add('correct'); else if (b === button) b.classList.add('wrong'); });
        $('quiz-feedback').textContent = item.name === answer.name ? `정답! ${answer.name}이에요. 🎉` : `아깝다! 정답은 ${answer.name}이에요.`;
      });
      box.append(button);
    });
  }
  search.addEventListener('input', renderCards);
  $('dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  $('quiz-next').addEventListener('click', newQuiz);
  renderChips(); renderCards(); newQuiz();
})();
