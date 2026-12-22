/* ===== xl0re ===== */
(function () {
  "use strict";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* timecode 00:00:00:00 @25fps */
  var tc = document.getElementById("tc");
  if (tc) {
    var fr = 0, tk = 0;
    var p2 = function (n) { return String(n).padStart(2, "0"); };
    setInterval(function () {
      fr = (fr + 1) % 25; tk++;
      var s = Math.floor(tk / 25);
      tc.textContent = p2(Math.floor(s / 3600) % 24) + ":" + p2(Math.floor(s / 60) % 60) + ":" + p2(s % 60) + ":" + p2(fr);
    }, 40);
  }

  /* playhead progress + topbar state */
  var ph = document.querySelector(".playhead i");
  var bar = document.getElementById("topbar");
  function progress() {
    var d = document.documentElement;
    var p = d.scrollTop / (d.scrollHeight - d.clientHeight || 1);
    if (ph) ph.style.width = (p * 100).toFixed(2) + "%";
    if (bar) bar.classList.toggle("scrolled", d.scrollTop > 24);
  }
  addEventListener("scroll", progress, { passive: true });
  progress();

  /* stagger: соседи внутри одного контейнера появляются волной */
  var revealEls = document.querySelectorAll("[data-r]");
  document.querySelectorAll(".cards, .num-row, .ct-links, .slots, .faq").forEach(function (box) {
    var kids = box.querySelectorAll(":scope > [data-r]");
    Array.prototype.forEach.call(kids, function (el, i) {
      if (!el.style.getPropertyValue("--d")) el.style.setProperty("--d", Math.min(i * 110, 550) + "ms");
    });
  });

  /* reveal on scroll */
  if (reduce || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        e.target.classList.toggle("in", e.isIntersecting);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -10% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* video slots: play when visible; MEDIA OFFLINE disappears on real load */
  var slots = document.querySelectorAll(".slot");
  if ("IntersectionObserver" in window) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target.querySelector("video");
        if (!v) return;
        if (e.isIntersecting) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
        else v.pause();
      });
    }, { threshold: 0.25 });
    slots.forEach(function (s) { vio.observe(s); });
  }
  slots.forEach(function (slot) {
    var v = slot.querySelector("video");
    var mask = slot.querySelector(".ph");
    if (!v || !mask) return;
    function hide() { mask.classList.add("hide"); mask.removeAttribute("tabindex"); }
    function show() { mask.classList.remove("hide"); mask.setAttribute("tabindex", "0"); }
    if (v.readyState >= 2) hide();
    v.addEventListener("loadeddata", hide);
    v.addEventListener("playing", hide);
    v.addEventListener("error", show, true);
  });

  /* toast + offline placeholders */
  var toast = document.getElementById("toast");
  var toastTmr = null;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    if (toastTmr) clearTimeout(toastTmr);
    toastTmr = setTimeout(function () { toast.classList.remove("show"); }, 2600);
  }
  function currentLang() { return document.documentElement.lang || "ru"; }
  document.querySelectorAll(".ph").forEach(function (ph) {
    function tap() {
      if (ph.classList.contains("hide")) return;
      var d = I18N[currentLang()];
      showToast((d && d["works.hint"]) || "Мастер и постер — скоро");
    }
    ph.addEventListener("click", tap);
    ph.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") { e.preventDefault(); tap(); }
    });
  });

  /* FAQ: aria-expanded sync */
  document.querySelectorAll("details.q").forEach(function (dt) {
    var sm = dt.querySelector("summary");
    if (!sm) return;
    function sync() { sm.setAttribute("aria-expanded", dt.open ? "true" : "false"); }
    sync();
    dt.addEventListener("toggle", sync);
  });

  /* copy buttons */
  document.querySelectorAll(".ct-copy").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      var text = btn.getAttribute("data-copy") || "";
      var d = I18N[currentLang()];
      clearTimeout(btn._tmr);
      function done() {
        btn.textContent = (d && d["ct.copied"]) || "скопировано";
        btn._tmr = setTimeout(function () { btn.textContent = (d && d["ct.copy"]) || "копировать"; }, 1800);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, done);
      } else {
        var ta = document.createElement("textarea");
        ta.value = text; document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); } catch (e2) {}
        document.body.removeChild(ta);
        done();
      }
    });
  });
  var I18N = {
    ru: {
      "nav.works": "Работы",
      "nav.services": "Услуги",
      "nav.faq": "Вопросы",
      "nav.contact": "Контакт",
      "hero.t1": "Монтаж, цвет, звук —",
      "hero.t2": "в одном ритме.",
      "hero.sub": "Рилсы, клипы и реклама. Беру исходники — отдаю готовый ролик под все площадки.",
      "hero.cta": "Смотреть работы",
      "hero.cta2": "Написать",
      "works.title": "Избранные работы",
      "works.cap1": "Рилс для бренда одежды",
      "works.cap2": "Клип независимого артиста",
      "works.hint": "Мастер и постер — скоро",
      "srv.title": "Что я делаю",
      "srv.1.t": "Reels и Shorts",
      "srv.1.d": "Вертикальное видео для соцсетей: динамика, субтитры, акценты на ключевых кадрах.",
      "srv.2.t": "Клипы и имиджевые ролики",
      "srv.2.d": "Монтаж под музыку и под смысл: ритм, образ, история артиста или бренда.",
      "srv.3.t": "Реклама",
      "srv.3.d": "Продуктовые ролики и интеграции: коротко, по делу, с чистой картинкой и звуком.",
      "srv.4.t": "Цветокоррекция",
      "srv.4.d": "Сведу все сцены к одной картинке: кожа, баланс, настроение. Без лишней цветности.",
      "num.l1": "проектов сдано",
      "num.l2": "часов до первого черновика",
      "num.l3": "бесплатных круга правок",
      "num.l4": "дня в среднем на проект",
      "faq.title": "Частые вопросы",
      "faq.1.q": "Сколько стоит работа?",
      "faq.1.a": "Зависит от объёма и сроков. Напиши в Telegram — посчитаю под твою задачу.",
      "faq.2.q": "Как прислать исходники?",
      "faq.2.a": "Облако, диск или ссылка — как удобнее. Большие архивы лучше грузить через облако.",
      "faq.3.q": "Отдаёшь ли исходный проект?",
      "faq.3.a": "Обычно нет — отдаю готовый мастер. Если нужен проект, обсудим отдельно.",
      "ct.title": "Напиши мне",
      "ct.sub": "Telegram — быстрее всего. Почта — для брифов и ТЗ.",
      "ct.note": "Отвечаю обычно в течение дня.",
      "ct.copy": "копировать",
      "ct.copied": "скопировано",
      "foot.note": "© 2026 xl0re — монтаж и цветокоррекция",
      "foot.top": "Наверх ↑"
    },
    uk: {
      "nav.works": "Роботи",
      "nav.services": "Послуги",
      "nav.faq": "Питання",
      "nav.contact": "Контакт",
      "hero.t1": "Монтаж, колір, звук —",
      "hero.t2": "в одному ритмі.",
      "hero.sub": "Рилси, кліпи та реклама. Беру вихідники — віддаю готовий ролик під усі платформи.",
      "hero.cta": "Дивитися роботи",
      "hero.cta2": "Написати",
      "works.title": "Вибрані роботи",
      "works.cap1": "Рилс для бренду одягу",
      "works.cap2": "Кліп незалежного артиста",
      "works.hint": "Майстер і постер — скоро",
      "srv.title": "Що я роблю",
      "srv.1.t": "Reels і Shorts",
      "srv.1.d": "Вертикальне відео для соцмереж: динаміка, субтитри, акценти на ключових кадрах.",
      "srv.2.t": "Кліпи та іміджеві ролики",
      "srv.2.d": "Монтаж під музику і під сенс: ритм, образ, історія артиста чи бренду.",
      "srv.3.t": "Реклама",
      "srv.3.d": "Продуктові ролики та інтеграції: коротко, по суті, з чистим кадром і звуком.",
      "srv.4.t": "Кольорокорекція",
      "srv.4.d": "Зведу всі сцени до однієї картинки: шкіра, баланс, настрій. Без зайвої кольоровості.",
      "num.l1": "проєктів здано",
      "num.l2": "годин до першої чернетки",
      "num.l3": "безкоштовні кола правок",
      "num.l4": "дні в середньому на проєкт",
      "faq.title": "Часті питання",
      "faq.1.q": "Скільки коштує робота?",
      "faq.1.a": "Залежить від обсягу та строків. Напиши в Telegram — порахую під твоє завдання.",
      "faq.2.q": "Як надіслати вихідники?",
      "faq.2.a": "Хмара, диск чи посилання — як зручніше. Великі архіви краще завантажувати через хмару.",
      "faq.3.q": "Віддаєш ли вихідний проєкт?",
      "faq.3.a": "Зазвичай ні — віддаю готовий майстер. Якщо потрібен проєкт, обговоримо окремо.",
      "ct.title": "Напиши мені",
      "ct.sub": "Telegram — найшвидше. Пошта — для брифів і ТЗ.",
      "ct.note": "Відповідаю зазвичай протягом дня.",
      "ct.copy": "копіювати",
      "ct.copied": "скопійовано",
      "foot.note": "© 2026 xl0re — монтаж і кольорокорекція",
      "foot.top": "Догори ↑"
    },
    pl: {
      "nav.works": "Realizacje",
      "nav.services": "Usługi",
      "nav.faq": "Pytania",
      "nav.contact": "Kontakt",
      "hero.t1": "Montaż, kolor, dźwięk —",
      "hero.t2": "w jednym rytmie.",
      "hero.sub": "Reelsy, teledyski i reklamy. Biorę surowy materiał — oddaję gotową rolę na wszystkie platformy.",
      "hero.cta": "Zobacz realizacje",
      "hero.cta2": "Napisz",
      "works.title": "Wybrane realizacje",
      "works.cap1": "Reels dla marki odzieżowej",
      "works.cap2": "Teledysk niezależnego artysty",
      "works.hint": "Master i plakat — wkrótce",
      "srv.title": "Co robię",
      "srv.1.t": "Reels i Shorts",
      "srv.1.d": "Pionowe wideo do social mediów: dynamika, napisy, akcenty na kluczowych kadrach.",
      "srv.2.t": "Teledyski i filmy wizerunkowe",
      "srv.2.d": "Montaż pod muzykę i pod sens: rytm, wizerunek, historia artysty lub marki.",
      "srv.3.t": "Reklama",
      "srv.3.d": "Filmiki produktowe i integracje: krótko, na temat, z czystym obrazem i dźwiękiem.",
      "srv.4.t": "Kolorystyka",
      "srv.4.d": "Zbijam wszystkie sceny do jednego obrazu: skóra, balans, nastrój. Bez nadmiernej kolorowości.",
      "num.l1": "zrealizowanych projektów",
      "num.l2": "godzin do pierwszej wersji",
      "num.l3": "darmowe rundy poprawek",
      "num.l4": "dni średnio na projekt",
      "faq.title": "Częste pytania",
      "faq.1.q": "Ile kosztuje praca?",
      "faq.1.a": "Zależy od objętości i terminów. Napisz na Telegramie — wycenię pod Twoje zadanie.",
      "faq.2.q": "Jak przesłać materiał?",
      "faq.2.a": "Chmura, dysk lub link — jak wygodniej. Duże archiwa lepiej wysyłać przez chmurę.",
      "faq.3.q": "Czy oddajesz projekt źródłowy?",
      "faq.3.a": "Zwykle nie — oddaję gotowego mistrza. Jeśli potrzebujesz projektu, omówimy osobno.",
      "ct.title": "Napisz do mnie",
      "ct.sub": "Telegram najszybciej. Mail na briefy i specyfikacje.",
      "ct.note": "Odpisuję zwykle w ciągu dnia.",
      "ct.copy": "kopiuj",
      "ct.copied": "skopiowano",
      "foot.note": "© 2026 xl0re — montaż i kolorystyka",
      "foot.top": "Na górę ↑"
    },
    en: {
      "nav.works": "Work",
      "nav.services": "Services",
      "nav.faq": "FAQ",
      "nav.contact": "Contact",
      "hero.t1": "Editing, color, sound —",
      "hero.t2": "in one rhythm.",
      "hero.sub": "Reels, music videos and ads. I take your footage — you get a finished cut for every platform.",
      "hero.cta": "See the work",
      "hero.cta2": "Get in touch",
      "works.title": "Selected work",
      "works.cap1": "Reel for a clothing brand",
      "works.cap2": "Music video for an indie artist",
      "works.hint": "Master and poster — coming soon",
      "srv.title": "What I do",
      "srv.1.t": "Reels & Shorts",
      "srv.1.d": "Vertical video for socials: pace, subtitles, accents on the key frames.",
      "srv.2.t": "Music & brand videos",
      "srv.2.d": "Editing to the music and to the meaning: rhythm, image, the artist's or brand's story.",
      "srv.3.t": "Ads",
      "srv.3.d": "Product videos and integrations: short, to the point, clean picture and sound.",
      "srv.4.t": "Color grading",
      "srv.4.d": "I bring every scene to one look: skin, balance, mood. No extra color for the sake of it.",
      "num.l1": "projects delivered",
      "num.l2": "hours to the first draft",
      "num.l3": "free rounds of revisions",
      "num.l4": "days per project on average",
      "faq.title": "Common questions",
      "faq.1.q": "How much does it cost?",
      "faq.1.a": "Depends on the scope and deadlines. Message me on Telegram — I'll quote your project.",
      "faq.2.q": "How do I send footage?",
      "faq.2.a": "Cloud, drive or a link — whatever is easier. Large archives are best sent via cloud.",
      "faq.3.q": "Do you deliver the project file?",
      "faq.3.a": "Usually not — I deliver the finished master. If you need the project, we'll discuss it separately.",
      "ct.title": "Message me",
      "ct.sub": "Telegram is fastest. Email for briefs and specs.",
      "ct.note": "I usually reply within a day.",
      "ct.copy": "copy",
      "ct.copied": "copied",
      "foot.note": "© 2026 xl0re — editing & color grading",
      "foot.top": "Back to top ↑"
    }
  };
  /* ===== i18n ===== */
  var TITLES = {
    ru: { t: "xl0re — видеомонтажёр", d: "xl0re — монтаж, цветокоррекция и звук. Рилсы, клипы, реклама.", og: "Монтаж, цвет и звук в одном ритме." },
    uk: { t: "xl0re — відеомонтажер", d: "xl0re — монтаж, кольорокорекція та звук. Рилси, кліпи, реклама.", og: "Монтаж, колір і звук в одному ритмі." },
    pl: { t: "xl0re — montaż wideo", d: "xl0re — montaż, kolorystyka i dźwięk. Reelsy, teledyski, reklamy.", og: "Montaż, kolor i dźwięk w jednym rytmie." },
    en: { t: "xl0re — video editor", d: "xl0re — editing, color grading and sound. Reels, music videos, ads.", og: "Editing, color and sound in one rhythm." }
  };

  var langBtns = document.querySelectorAll(".langs button");
  function applyLang(lang) {
    if (!I18N[lang]) lang = "ru";
    var dict = I18N[lang];
    document.documentElement.lang = lang;
    var els = document.querySelectorAll("[data-i18n]");
    for (var i = 0; i < els.length; i++) {
      var k = els[i].getAttribute("data-i18n");
      if (dict[k] != null) els[i].textContent = dict[k];
    }
    var t = TITLES[lang];
    document.title = t.t;
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute("content", t.d);
    var og1 = document.querySelector('meta[property="og:title"]');
    if (og1) og1.setAttribute("content", t.t);
    var og2 = document.querySelector('meta[property="og:description"]');
    if (og2) og2.setAttribute("content", t.og);
    for (var j = 0; j < langBtns.length; j++) {
      langBtns[j].classList.toggle("on", langBtns[j].getAttribute("data-lang") === lang);
    }
    try { localStorage.setItem("xl0re-lang", lang); } catch (e) {}
  }

  for (var b = 0; b < langBtns.length; b++) {
    langBtns[b].addEventListener("click", function () {
      applyLang(this.getAttribute("data-lang"));
    });
  }

  /* выбор языка: сохранённый → язык браузера → ru */
  var saved = null;
  try { saved = localStorage.getItem("xl0re-lang"); } catch (e) {}
  var navLang = (navigator.languages && navigator.languages[0]) || navigator.language || "ru";
  var short = String(navLang).slice(0, 2).toLowerCase();
  applyLang(saved || (I18N[short] ? short : "ru"));
})();
