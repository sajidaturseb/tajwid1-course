(() => {
  "use strict";
  const cards = window.MAKHRAJ_REVIEW.cards;
  const isReady = card => Boolean(card.elements && card.practice);
  const readyIndices = cards.flatMap((card, index) => isReady(card) ? [index] : []);
  const readyCards = readyIndices.map(index => cards[index]);
  const places = [...new Map(readyCards.map(card => [card.source.tableRow, {
    number: card.source.tableRow,
    term: card.term,
  }])).values()].sort((a, b) => a.number - b.number);
  const initialIndex = cards.findIndex(card => card.letter === "ض" && isReady(card));
  const state = {view: "cards", language: "ru", selected: initialIndex >= 0 ? initialIndex : readyIndices[0], place: 8};
  const $ = id => document.getElementById(id);
  const node = (tag, className, value) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (value !== undefined) element.textContent = value;
    return element;
  };
  const languages = () => [state.language];
  const languageLabel = language => language === "ru" ? "Русский" : "Татарча";

  function addText(parent, tag, className, value) {
    const child = node(tag, className, value);
    parent.append(child);
    return child;
  }

  function makeLanguageBox(card, language) {
    const box = node("section", `lang-box ${language}`);
    addText(box, "h4", "", languageLabel(language));
    const study = node("details", "study-detail");
    study.open = true;
    addText(study, "summary", "", language === "ru" ? "Полный разбор махраджа" : "Мәхраҗны тулысынча аңлату");
    addText(study, "p", "field-label", language === "ru" ? "Части махраджа" : "Мәхраҗ өлешләре");
    addText(study, "p", "field-value term-name", card.term[language].cyrillic);
    if (card.term[language].arabic) {
      const arabic = addText(study, "p", "field-value arabic", card.term[language].arabic);
      arabic.lang = "ar";
      arabic.dir = "rtl";
    }
    addText(study, "p", "field-label", language === "ru" ? "Полное место образования" : "Аваз ясалуның тулы урыны");
    addText(study, "p", "field-value", card.place[language]);
    if (card.elements) {
      const list = node("div", "element-list");
      card.elements.forEach((element, index) => {
        const item = node("div", "element-item");
        addText(item, "span", "element-index", String(index + 1).padStart(2, "0"));
        const content = node("div", "element-content");
        addText(content, "p", "element-label", element[language].label);
        addText(content, "p", "element-name", element[language].name);
        if (element[language].term) addText(content, "p", "element-term", element[language].term);
        if (element[language].arabic) {
          const arabic = addText(content, "p", "element-arabic arabic", element[language].arabic);
          arabic.lang = "ar"; arabic.dir = "rtl";
        }
        item.append(content); list.append(item);
      });
      study.append(list);
    }
    addText(study, "p", "description", card.detail[language]);
    if (card.specificNote) addText(study, "p", "specific-note", card.specificNote[language]);
    if (card.nasal) {
      const nasal = node("div", "nasal");
      addText(nasal, "strong", "", language === "ru" ? "Дополнительно: носовая полость" : "Өстәмә: борын куышлыгы");
      addText(nasal, "span", "", card.nasal[language]);
      study.append(nasal);
    }
    box.append(study);
    if (card.practice) box.append(makePractice(card.practice[language], language, study));
    return box;
  }

  function makePractice(practice, language, study) {
    const section = node("section", "practice");
    addText(section, "h5", "", language === "ru" ? "Проверьте, что запомнили" : "Нәрсә истә калганын тикшерегез");
    addText(section, "p", "practice-lead", language === "ru" ? "Закройте разбор выше, затем ответьте без подсказки." : "Өстәге аңлатманы ябыгыз һәм җавапны карамыйча сайлагыз.");
    const selected = Array(practice.questions.length).fill(null);
    const feedbacks = [];
    practice.questions.forEach((question, index) => {
      const block = node("div", "practice-question");
      addText(block, "p", "question-title", `${index + 1}. ${question.prompt}`);
      const choices = node("div", "practice-choices");
      const order = question.options.map((value, original) => ({value, original}));
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      const buttons = [];
      order.forEach(option => {
        const button = addText(choices, "button", "practice-choice", option.value);
        button.type = "button";
        button.setAttribute("aria-pressed", "false");
        button.addEventListener("click", () => {
          selected[index] = option.original;
          buttons.forEach(item => {
            const active = item === button;
            item.classList.toggle("selected", active);
            item.setAttribute("aria-pressed", String(active));
          });
        });
        buttons.push(button);
      });
      block.append(choices);
      const feedback = addText(block, "p", "practice-feedback", "");
      feedback.setAttribute("aria-live", "polite");
      feedbacks.push(feedback);
      section.append(block);
    });
    const check = addText(section, "button", "check-answers", language === "ru" ? "Проверить ответы" : "Җавапларны тикшерү");
    check.type = "button";
    check.addEventListener("click", () => {
      practice.questions.forEach((question, index) => {
        const feedback = feedbacks[index];
        if (selected[index] === null) {
          feedback.textContent = language === "ru" ? "Сначала выберите ответ." : "Башта җавапны сайлагыз.";
          feedback.className = "practice-feedback incomplete";
        } else if (selected[index] === question.answer) {
          feedback.textContent = (language === "ru" ? "Верно. " : "Дөрес. ") + question.explanation;
          feedback.className = "practice-feedback correct";
        } else {
          feedback.textContent = language === "ru" ? "Пока неточно. Посмотрите разбор и попробуйте ещё раз." : "Әлегә төгәл түгел. Аңлатманы карап, кабат сайлагыз.";
          feedback.className = "practice-feedback incorrect";
        }
      });
    });
    const memory = node("div", "memory-check");
    addText(memory, "h6", "", language === "ru" ? "Вспомните весь махрадж" : "Мәхраҗны тулысынча искә төшерегез");
    addText(memory, "p", "", practice.memoryPrompt);
    const reveal = node("details", "memory-answer");
    addText(reveal, "summary", "", language === "ru" ? "Открыть ответ" : "Җавапны ачу");
    addText(reveal, "p", "", practice.memoryAnswer);
    memory.append(reveal); section.append(memory);
    return section;
  }

  function makeCard(card) {
    const article = node("article", "letter-card");
    const visual = node("div", "letter-visual");
    const letter = addText(visual, "div", "letter-symbol", card.letter);
    letter.lang = "ar";
    const illustration = node("img");
    illustration.src = card.image.src;
    illustration.alt = card.image.alt || `Рисунок махраджа буквы ${card.name.ru}`;
    illustration.loading = "lazy";
    visual.append(illustration);
    const body = node("div", "letter-content");
    const heading = node("div", "card-top");
    addText(heading, "h3", "", `${card.name.ru} · ${card.name.tt}`);
    addText(heading, "span", "number", String(card.number).padStart(2,"0"));
    body.append(heading);
    if (card.sharedGroup) addText(body, "p", "shared-group", `Общий махрадж / Уртак мәхраҗ: ${card.sharedGroup}`);
    const grid = node("div", "lang-grid");
    grid.style.gridTemplateColumns = "1fr";
    languages().forEach(language => grid.append(makeLanguageBox(card, language)));
    body.append(grid);
    article.append(visual, body);
    return article;
  }

  function renderPicker() {
    const picker = $("letterPicker");
    picker.replaceChildren();
    $("letterStatus").textContent = state.language === "ru"
      ? `Все ${cards.length} букв на месте. Полный разбор пока открыт для ${readyCards.length}; остальные готовятся.`
      : `Барлык ${cards.length} хәреф тә исемлектә. Әлегә ${readyCards.length} хәрефнең тулы аңлатмасы ачыла; калганнары әзерләнә.`;
    cards.forEach((card, index) => {
      const ready = isReady(card);
      const button = node("button", index === state.selected ? "active" : ready ? "" : "pending", card.letter);
      button.type = "button";
      button.disabled = !ready;
      button.title = `${card.name.ru} · ${card.name.tt}${ready ? "" : " · Разбор готовится"}`;
      button.setAttribute("aria-label", button.title);
      button.setAttribute("aria-pressed", String(index === state.selected));
      if (ready) button.addEventListener("click", () => {
        state.selected = index;
        renderCards();
      });
      picker.append(button);
    });
  }

  function renderCards() {
    renderPicker();
    $("selectedCard").replaceChildren(makeCard(cards[state.selected]));
    const readyPosition = readyIndices.indexOf(state.selected);
    $("position").textContent = `${readyPosition + 1} / ${readyIndices.length} · из ${cards.length} букв`;
    $("prevLetter").disabled = readyPosition <= 0;
    $("nextLetter").disabled = readyPosition === readyIndices.length - 1;
  }

  function renderPlaces() {
    const list = $("placeList");
    list.replaceChildren();
    places.forEach(place => {
      const button = node("button", `place-button${place.number === state.place ? " active" : ""}`);
      button.type = "button";
      button.setAttribute("aria-pressed", String(place.number === state.place));
      addText(button, "strong", "", `${String(place.number).padStart(2,"0")} · ${place.term.ru.cyrillic}`);
      addText(button, "span", "", place.term.tt.cyrillic);
      if (place.term.ru.arabic) {
        const arabic = addText(button, "span", "arabic", place.term.ru.arabic);
        arabic.lang = "ar";
        arabic.dir = "rtl";
      }
      button.addEventListener("click", () => {
        state.place = place.number;
        renderPlaces();
      });
      list.append(button);
    });
    const place = places.find(item => item.number === state.place);
    const related = readyCards.filter(card => card.source.tableRow === state.place || state.place === 17 && card.nasal);
    const result = $("placeResult");
    result.replaceChildren();
    addText(result, "div", "place-result-header", `${place.term.ru.cyrillic} · ${place.term.tt.cyrillic} · ${related.map(card => card.letter).join(" ")}`);
    const grid = node("div", "result-cards");
    related.forEach(card => grid.append(makeCard(card)));
    result.append(grid);
  }

  function renderAll() {
    const list = $("allList");
    list.replaceChildren();
    cards.forEach((card, index) => {
      const ready = isReady(card);
      const row = node("article", ready ? "all-row" : "all-row pending");
      const letter = addText(row, "div", "all-letter", card.letter);
      letter.lang = "ar";
      languages().forEach(language => {
        const column = node("div", `all-column ${language}`);
        addText(column, "h3", "", `${card.name[language]} · ${languageLabel(language)}`);
        if (ready) {
          addText(column, "p", "", card.place[language]);
          addText(column, "p", "", card.detail[language]);
          if (card.nasal) addText(column, "p", "", card.nasal[language]);
          const button = addText(column, "button", "all-open", language === "ru" ? "Открыть полный разбор →" : "Тулы аңлатманы ачу →");
          button.type = "button";
          button.addEventListener("click", () => {
            state.selected = index;
            state.view = "cards";
            render();
            $("selectedCard").scrollIntoView({block:"start",behavior:"smooth"});
          });
        } else {
          addText(column, "p", "pending-note", language === "ru" ? "Полный разбор готовится." : "Тулы аңлатма әзерләнә.");
        }
        row.append(column);
      });
      list.append(row);
    });
  }

  function render() {
    ["cards","places","all"].forEach(view => {
      $(`${view}View`).hidden = state.view !== view;
      document.querySelector(`[data-view="${view}"]`).classList.toggle("active", state.view === view);
    });
    ["ru","tt"].forEach(language => {
      document.querySelector(`[data-language="${language}"]`).classList.toggle("active", state.language === language);
    });
    if (state.view === "cards") renderCards();
    if (state.view === "places") renderPlaces();
    if (state.view === "all") renderAll();
  }

  document.querySelectorAll("[data-view]").forEach(button => button.addEventListener("click", () => {
    state.view = button.dataset.view;
    render();
  }));
  document.querySelectorAll("[data-language]").forEach(button => button.addEventListener("click", () => {
    state.language = button.dataset.language;
    render();
  }));
  $("prevLetter").addEventListener("click", () => {
    const position = readyIndices.indexOf(state.selected);
    if (position > 0) {state.selected = readyIndices[position - 1]; renderCards();}
  });
  $("nextLetter").addEventListener("click", () => {
    const position = readyIndices.indexOf(state.selected);
    if (position < readyIndices.length - 1) {state.selected = readyIndices[position + 1]; renderCards();}
  });
  render();
})();
