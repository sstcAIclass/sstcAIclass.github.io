(() => {
  'use strict';
  const section = document.querySelector('[data-fact-page]');
  if (!section) return;

  const mathSource = 'https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf';
  const unitsSource = 'https://www.nist.gov/pml/owm/si-units-length';
  const massSource = 'https://www.nist.gov/pml/owm/si-units-mass';
  const volumeSource = 'https://www.nist.gov/pml/owm/si-units-volume';
  const characterSource = 'https://www.samg.net/ko/content/4';

  // 판정은 카드 전체에 적용된다. 일부 사실이 부정확하면 해당 카드도 '부분 사실'로 표시한다.
  const mathReviews = {
    '×': ['partial', '같은 수의 반복 덧셈은 자연수 곱셈의 한 설명이에요. 곱셈 전체의 뜻을 모두 담지는 못해요.'],
    '÷': ['partial', '같은 수로 나눌 때는 한 묶음의 크기뿐 아니라 묶음의 개수도 구할 수 있어요.'],
    '∠': ['partial', '각은 한 점에서 시작하는 두 반직선으로 이루어져요. ‘두 선이 만난다’는 설명은 간략화한 표현이에요.'],
    '⊥': ['partial', '수직은 두 직선의 관계예요. 바닥과 벽은 면이므로 예시는 선을 정해 설명해야 정확해요.'],
    '∥': ['partial', '평행선의 뜻은 맞아요. 실제 기찻길 레일은 굽거나 폭이 달라질 수 있어 이상적인 평행선의 예시는 아니에요.'],
    '.': ['partial', '소수점은 정수 부분과 소수 부분을 구분해요. 1보다 작은 자리만 표시한다는 설명은 일부만 담고 있어요.'],
    'kg': ['partial', '킬로그램은 엄밀히는 질량의 단위예요. 일상어의 ‘무게’와 과학 용어를 구분하면 더 정확해요.', massSource],
    'L': ['partial', '리터는 부피의 단위예요. 액체뿐 아니라 기체나 고체의 부피에도 쓸 수 있어요.', volumeSource],
    'cm': ['true', '길이 단위와 1 cm = 10 mm가 맞아요. 지우개 길이는 예시이므로 실제 물건마다 달라요.', unitsSource],
    'm': ['true', '길이 단위와 1 m = 100 cm가 맞아요. 문 높이는 대략적인 예시예요.', unitsSource]
  };
  const characterReviews = {
    '조아핑': ['partial', '공식 소개에서는 조아핑을 로열티니핑 ‘후보생’으로 소개해요. 표의 분류 ‘로열 친구들’은 그 구분을 흐려요.'],
    '방글핑': ['partial', '공식 소개에서는 방글핑을 로열티니핑 ‘후보생’으로 소개해요. 표의 분류 ‘로열 친구들’은 그 구분을 흐려요.'],
    '믿어핑': ['partial', '공식 소개에서는 믿어핑을 로열티니핑 ‘후보생’으로 소개해요. 표의 분류 ‘로열 친구들’은 그 구분을 흐려요.'],
    '하모니 마을': ['partial', '마을과 로미의 활동은 공식 소개와 맞아요. 다만 ‘시즌마다’ 새 티니핑이 이 마을에 나타난다는 말은 모든 시즌에 적용하기 어려워요.']
  };

  const isMath = section.dataset.factPage === 'math';
  const items = isMath ? window.SYMBOLS : window.TINIPING_ITEMS;
  const reviews = isMath ? mathReviews : characterReviews;
  if (!Array.isArray(items)) return;
  const body = document.getElementById('fact-table-body');
  const labels = { true: 'Fact', partial: '부분 사실', false: '거짓' };
  const counts = { true: 0, partial: 0, false: 0 };

  function factLine(label, value) {
    if (!value) return null;
    const line = document.createElement('p');
    const title = document.createElement('strong');
    title.textContent = `${label} `;
    line.append(title, document.createTextNode(value));
    return line;
  }

  items.forEach((item) => {
    const key = isMath ? item.symbol : item.name;
    const review = reviews[key] || ['true', isMath ? '기호의 기본 뜻과 계산 예시가 맞아요.' : '이름, 성격, 이야기 설정이 제작사 소개와 맞아요.'];
    const [status, reason, customSource] = review;
    const source = customSource || (isMath ? (status === 'partial' ? mathSource : null) : characterSource);
    counts[status] += 1;
    const row = document.createElement('tr');
    const nameCell = document.createElement('td');
    nameCell.textContent = isMath ? `${item.symbol} ${item.name}` : item.name;
    const claimCell = document.createElement('td');
    const lines = isMath
      ? [factLine('분류:', item.category), factLine('읽기:', item.reading), factLine('뜻:', item.description), factLine('예시:', item.example), factLine('도움말:', item.tip)]
      : [factLine('분류:', item.group), factLine('소개:', item.summary), factLine('자세히:', item.detail), factLine('도움말:', item.tip)];
    claimCell.append(...lines.filter(Boolean));
    const reasonCell = document.createElement('td');
    reasonCell.append(document.createTextNode(reason));
    if (source) {
      const link = document.createElement('a');
      link.href = source;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = isMath ? '관련 자료 ↗' : '공식 소개 ↗';
      reasonCell.append(document.createElement('br'), link);
    }
    const statusCell = document.createElement('td');
    const badge = document.createElement('span');
    badge.className = `fact-badge fact-${status}`;
    badge.textContent = `● ${labels[status]}`;
    statusCell.append(badge);
    row.append(nameCell, claimCell, reasonCell, statusCell);
    body.append(row);
  });
  document.getElementById('fact-count').textContent = `${items.length}개 항목 · Fact ${counts.true} · 부분 사실 ${counts.partial} · 거짓 ${counts.false}`;
})();
