(() => {
  const cards = window.ATLAS_CARDS || [];
  const content = document.getElementById('content');
  const params = new URLSearchParams(location.search);
  let language = params.get('lang') === 'tt' ? 'tt' : params.get('lang') === 'ru' ? 'ru' : document.documentElement.lang === 'tt' ? 'tt' : 'ru';
  const selected = cards.find(card => card.id === params.get('letter'));

  const words = {
    ru: {
      brand: 'УЧЕБНЫЕ ПОСОБИЯ',
      course: 'Тәҗвид 1 · учебное пособие',
      title: 'Анимационный <span>атлас букв</span>',
      description: 'Рассмотрите движение органов речи и изучите полный махрадж каждой буквы.',
      list: 'Буквы атласа',
      count: n => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'буква' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'буквы' : 'букв'}`,
      open: 'Открыть →',
      back: '← Все буквы',
      pageKicker: 'БУКВА И ЕЁ МАХРАДЖ',
      animation: 'Анимация движения',
      motionHint: 'Анимация повторяется',
      replay: '↻ Повторить',
      makhraj: 'ПОЛНЫЙ МАХРАДЖ',
      place: 'Место образования',
      focus: 'НА ЧТО СМОТРЕТЬ',
      previous: '← Предыдущая буква',
      next: 'Следующая буква →',
      all: 'Все буквы',
      imageAlt: name => `Анимация артикуляции буквы ${name}`,
    },
    tt: {
      brand: 'УКУ ЯРДӘМЛЕКЛӘРЕ',
      course: 'Тәҗвид 1 · уку ярдәмлеге',
      title: 'Хәрефләрнең <span>анимацион атласы</span>',
      description: 'Сөйләм әгъзаларының хәрәкәтен күзәтегез һәм һәр хәрефнең тулы мәхраҗын өйрәнегез.',
      list: 'Атластагы хәрефләр',
      count: n => `${n} хәреф`,
      open: 'Ачу →',
      back: '← Барлык хәрефләр',
      pageKicker: 'ХӘРЕФ ҺӘМ АНЫҢ МӘХРАҖЫ',
      animation: 'Хәрәкәт анимациясе',
      motionHint: 'Анимация кабатлана',
      replay: '↻ Кабат карау',
      makhraj: 'ТУЛЫ МӘХРАҖ',
      place: 'Әйтелү урыны',
      focus: 'НӘРСӘГӘ ИГЪТИБАР ИТӘРГӘ',
      previous: '← Алдагы хәреф',
      next: 'Киләсе хәреф →',
      all: 'Барлык хәрефләр',
      imageAlt: name => `${name} хәрефенең артикуляция анимациясе`,
    },
  };

  const escape = value => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
  const url = id => `?lang=${language}${id ? `&letter=${encodeURIComponent(id)}` : ''}`;

  function renderHome(t) {
    content.innerHTML = `
      <section class="hero">
        <div class="hero-copy">
          <p class="eyebrow">${t.course}</p>
          <h1>${t.title}</h1>
          <p class="hero-description">${t.description}</p>
        </div>
        <div class="hero-letters" aria-hidden="true"><span>ن</span><span>ل</span><span>ر</span><span>ض</span></div>
      </section>
      <section class="section" aria-labelledby="atlasHeading">
        <div class="section-heading"><h2 id="atlasHeading">${t.list}</h2><span>${t.count(cards.length)}</span></div>
        <div class="letter-grid">${cards.map(card => `
          <a class="letter-tile" href="${url(card.id)}" aria-label="${escape(card.name[language])}">
            <span class="letter-symbol" lang="ar" dir="rtl">${escape(card.letter)}</span>
            <span class="letter-name">${escape(card.name[language])}</span>
            <span class="tile-arrow">${t.open}</span>
          </a>`).join('')}</div>
      </section>`;
  }

  function renderDetail(card, t) {
    const index = cards.indexOf(card);
    const previous = cards[index - 1];
    const next = cards[index + 1];
    const renderMotion = (image, title, note = '', crop = '', number = '') => `
      <section class="motion-card" aria-label="${escape(title)}">
        <div class="motion-title"><span>${escape(title)}</span>${number ? `<span>${number}</span>` : ''}</div>
        <div class="animation-frame ${crop === 'hide-wrong-heading' ? 'cropped-heading' : ''}">
          <img src="${escape(image)}" alt="${escape(t.imageAlt(card.name[language]))}">
        </div>
        ${note ? `<p class="motion-note">${escape(note)}</p>` : ''}
        <div class="motion-actions"><span>${t.motionHint}</span><button type="button" data-replay="${escape(image)}">${t.replay}</button></div>
      </section>`;
    content.innerHTML = `
      <article class="detail">
        <a class="back-link" href="${url()}">${t.back}</a>
        <header class="detail-head">
          <div><p class="eyebrow">${t.pageKicker}</p><h1>${escape(card.name[language])}</h1></div>
          <div class="detail-glyph" lang="ar" dir="rtl">${escape(card.letter)}</div>
        </header>
        <div class="detail-layout">
          <div class="motion-stack">
            ${renderMotion(card.image, card.animationTitle?.[language] || t.animation, '', card.crop, String(index + 1).padStart(2, '0'))}
            ${(card.variants || []).map(variant => renderMotion(variant.image, variant.title[language], variant.note[language])).join('')}
          </div>
          <div class="text-stack">
            <section class="info-card makhraj">
              <p class="card-label">${t.makhraj}</p>
              <h2>${t.place}</h2>
              <p>${escape(card.place[language])}</p>
              <div class="terms">${card.terms.map(term => `
                <span class="term"><span lang="ar" dir="rtl">${escape(term.arabic)}</span><span>${escape(term[language])}</span></span>`).join('')}</div>
              <p>${escape(card.detail[language])}</p>
            </section>
            <section class="info-card focus"><p class="card-label">${t.focus}</p><p>${escape(card.focus[language])}</p></section>
          </div>
        </div>
        <nav class="detail-nav" aria-label="${t.list}">
          <a href="${url(previous?.id)}">${previous ? t.previous : t.all}</a>
          <a class="next" href="${url(next?.id)}">${next ? t.next : t.all}</a>
        </nav>
      </article>`;
    document.querySelectorAll('[data-replay]').forEach(button => button.addEventListener('click', () => {
      const image = button.closest('.motion-card').querySelector('img');
      image.src = `${button.dataset.replay}?repeat=${Date.now()}`;
    }));
  }

  function render() {
    const t = words[language];
    document.documentElement.lang = language;
    document.getElementById('brandSubtitle').textContent = t.brand;
    document.getElementById('brandLink').href = url();
    document.querySelectorAll('[data-language]').forEach(button => {
      button.classList.toggle('active', button.dataset.language === language);
      button.setAttribute('aria-pressed', String(button.dataset.language === language));
    });
    if (selected) renderDetail(selected, t);
    else renderHome(t);
    document.title = selected
      ? `${selected.name[language]} · ${language === 'tt' ? 'Анимацион атлас' : 'Анимационный атлас'}`
      : `${language === 'tt' ? 'Хәрефләрнең анимацион атласы' : 'Анимационный атлас букв'} · Тәҗвид 1`;
  }

  document.querySelectorAll('[data-language]').forEach(button => button.addEventListener('click', () => {
    language = button.dataset.language;
    history.replaceState(null, '', url(selected?.id));
    render();
  }));
  render();
})();
