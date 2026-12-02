(() => {
  'use strict';
  const symbols = Array.isArray(window.SYMBOLS) ? window.SYMBOLS : [];
  const $ = (id) => document.getElementById(id);
  const grid = $('symbol-grid');
  const search = $('search');
  const count = $('result-count');
  const empty = $('empty-state');
  const chips = $('category-chips');
  const dialog = $('detail-dialog');
  const categories = ['전체', '계산', '비교', '도형', '분수', '기타'];
  const colors = { 계산: 'peach', 비교: 'mint', 도형: 'lavender', 분수: 'yellow', 기타: 'blue' };
  let activeCategory = '전체';
  let quizAnswer = null;
  let quizLocked = false;
  let previousQuiz = null;

  function renderChips() {
    chips.replaceChildren();
    categories.forEach((category) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'chip' + (category === activeCategory ? ' active' : '');
      button.textContent = category;
      button.setAttribute('aria-pressed', String(category === activeCategory));
      button.addEventListener('click', () => { activeCategory = category; renderChips(); renderCards(); });
      chips.append(button);
    });
  }

  function cardFor(item) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'symbol-card ' + (colors[item.category] || 'blue');
    button.setAttribute('aria-label', `${item.symbol}, ${item.name}. 자세한 설명 보기`);
    const top = document.createElement('div'); top.className = 'card-top';
    const glyph = document.createElement('span'); glyph.className = 'symbol-glyph'; glyph.textContent = item.symbol;
    const category = document.createElement('span'); category.className = 'card-category'; category.textContent = item.category;
    top.append(glyph, category);
    const title = document.createElement('h3'); title.className = 'card-title'; title.textContent = item.name;
    const desc = document.createElement('p'); desc.className = 'card-desc'; desc.textContent = item.description;
    const example = document.createElement('div'); example.className = 'card-example'; example.textContent = item.example;
    const arrow = document.createElement('span'); arrow.className = 'card-arrow'; arrow.textContent = '자세히 보기 +';
    button.append(top, title, desc, example, arrow);
    button.addEventListener('click', () => openDetail(item));
    return button;
  }

  function renderCards() {
    const query = search.value.trim().toLocaleLowerCase('ko');
    const matches = symbols.filter((item) => (activeCategory === '전체' || item.category === activeCategory) &&
      [item.symbol, item.name, item.description, item.example, item.reading].some((value) => String(value || '').toLocaleLowerCase('ko').includes(query)));
    grid.replaceChildren(...matches.map(cardFor));
    count.textContent = `${matches.length}개의 기호`;
    empty.hidden = matches.length > 0;
  }

  function openDetail(item) {
    $('detail-glyph').textContent = item.symbol;
    $('detail-category').textContent = item.category;
    $('detail-title').textContent = item.name;
    $('detail-reading').textContent = `읽는 법: ${item.reading || item.name}`;
    $('detail-description').textContent = item.description;
    $('detail-example').textContent = item.example;
    $('detail-tip').textContent = item.tip ? `💡 ${item.tip}` : '';
    dialog.showModal();
    $('dialog-close').focus();
  }

  function shuffle(array) {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function newQuiz() {
    if (symbols.length < 3) return;
    const pool = symbols.filter((item) => item.description && item.symbol.length <= 3);
    const choices = pool.filter((item) => item !== previousQuiz);
    const answer = choices[Math.floor(Math.random() * choices.length)] || pool[0];
    previousQuiz = answer;
    quizAnswer = answer.symbol;
    quizLocked = false;
    $('quiz-question').textContent = `“${answer.description}” 어떤 기호일까요?`;
    $('quiz-feedback').textContent = '';
    const distractors = shuffle(pool.filter((item) => item.symbol !== answer.symbol)).slice(0, 2);
    const options = $('quiz-options'); options.replaceChildren();
    shuffle([answer, ...distractors]).forEach((item) => {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'quiz-option';
      button.textContent = item.symbol;
      button.setAttribute('aria-label', `${item.symbol}, ${item.name}`);
      button.addEventListener('click', () => {
        if (quizLocked) return;
        quizLocked = true;
        const correct = item.symbol === quizAnswer;
        [...options.children].forEach((option) => {
          option.disabled = true;
          if (option.textContent === quizAnswer) option.classList.add('correct');
          else if (option === button) option.classList.add('wrong');
        });
        $('quiz-feedback').textContent = correct ? `정답! ${answer.symbol}는 ${answer.name}이에요. 🎉` : `아깝다! 정답은 ${answer.symbol}, ${answer.name}이에요. 다시 도전해요!`;
      });
      options.append(button);
    });
  }

  search.addEventListener('input', renderCards);
  $('dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  $('next-quiz').addEventListener('click', newQuiz);
  renderChips(); renderCards(); newQuiz();
})();
