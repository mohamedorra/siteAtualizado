/* Casa de Repouso Parque da Mooca: interações */
(() => {
  'use strict';

  // Número de WhatsApp usado nas mensagens pré-preenchidas (formato internacional, só dígitos).
  // (11) 2528-9318: confirmado pelo cliente.
  const WHATSAPP_NUMBER = '5511937085536';
  // Link oficial do WhatsApp (o mesmo do botão flutuante)
  const WHATSAPP_LINK = 'https://wa.me/message/GXI3B45JQPGKN1';
  let quizMessage = '';
  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    }
  };
  const waLink = (text) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  /* ---------- Acessibilidade: tamanho do texto + contraste ---------- */
  const SCALES = [1, 1.125, 1.25, 1.375];
  let scaleIdx = Number(localStorage.getItem('crpm-font') || 0);
  const applyScale = () => {
    root.style.setProperty('--font-scale', SCALES[scaleIdx]);
    localStorage.setItem('crpm-font', scaleIdx);
  };
  applyScale();
  $$('[data-font]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const d = Number(btn.dataset.font);
      scaleIdx = d === 0 ? 0 : Math.min(SCALES.length - 1, Math.max(0, scaleIdx + d));
      applyScale();
    });
  });

  const contrastBtn = $('#contrastToggle');
  const setContrast = (on) => {
    root.classList.toggle('high-contrast', on);
    contrastBtn.setAttribute('aria-pressed', String(on));
    contrastBtn.setAttribute('aria-label', on ? 'Desativar alto contraste' : 'Ativar alto contraste');
    localStorage.setItem('crpm-contrast', on ? '1' : '0');
  };
  setContrast(localStorage.getItem('crpm-contrast') === '1');
  contrastBtn.addEventListener('click', () => setContrast(!root.classList.contains('high-contrast')));

  /* ---------- Header + menu mobile ---------- */
  const header = $('.header');
  const firstSection = $('#sobre');
  const onScroll = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 10);
    // No topo da página, nenhum item do menu fica destacado
    if (firstSection && window.scrollY + window.innerHeight * 0.5 < firstSection.offsetTop) {
      $$('.nav__list a.is-active').forEach((a) => a.classList.remove('is-active'));
    }
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const toggle = $('.nav-toggle');
  const nav = $('#menu');
  const closeMenu = () => {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menu');
  };
  toggle.addEventListener('click', () => {
    const open = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  });
  $$('a', nav).forEach((a) => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

  // Destaca o item do menu da seção visível
  const navLinks = $$('.nav__list a');
  const sections = navLinks.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${entry.target.id}`));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- Revelar ao rolar ---------- */
  const reveals = $$('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-visible'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((el) => io.observe(el));
  }

  /* ---------- Abas da rotina (teclado acessível) ---------- */
  const tabs = $$('[role="tab"]');
  const selectTab = (tab) => {
    tabs.forEach((t) => {
      const sel = t === tab;
      t.setAttribute('aria-selected', String(sel));
      t.tabIndex = sel ? 0 : -1;
      $(`#${t.getAttribute('aria-controls')}`).hidden = !sel;
    });
    tab.focus();
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') selectTab(tabs[(i + 1) % tabs.length]);
      if (e.key === 'ArrowLeft') selectTab(tabs[(i - 1 + tabs.length) % tabs.length]);
    });
  });

  /* ---------- Quiz: cuidado ideal ---------- */
  const quiz = $('#quiz');
  const steps = $$('.quiz__step', quiz);
  const bar = $('#quizBar');
  const stepLabel = $('#quizStepLabel');
  const prevBtn = $('#quizPrev');
  const nextBtn = $('#quizNext');
  const quizNav = $('#quizNav');
  const quizErr = $('#quizError');
  const result = $('#quizResult');
  let step = 0;

  const RESULTS = {
    1: {
      tag: 'Grau de dependência I',
      title: 'Convivência, segurança e qualidade de vida',
      text: 'Seu familiar tem boa independência. O ideal é um ambiente acolhedor, com atividades, socialização, alimentação balanceada e enfermagem por perto para dar segurança à família.',
    },
    2: {
      tag: 'Grau de dependência II',
      title: 'Apoio diário com cuidadoras e enfermagem',
      text: 'Seu familiar precisa de ajuda em algumas atividades. Cuidadoras 24h para banho, higiene e alimentação, junto à fisioterapia diária, ajudam a manter a autonomia pelo maior tempo possível.',
    },
    3: {
      tag: 'Grau de dependência III',
      title: 'Cuidado integral e acompanhamento contínuo',
      text: 'Seu familiar precisa de assistência na maior parte das atividades. Enfermagem 24h, controle diário de sinais vitais, administração de medicamentos e acompanhamento médico mensal são essenciais.',
    },
  };

  const showStep = (i) => {
    step = i;
    steps.forEach((s, idx) => { s.hidden = idx !== i; });
    bar.style.width = `${((i + 1) / steps.length) * 100}%`;
    stepLabel.textContent = `Pergunta ${i + 1} de ${steps.length}`;
    prevBtn.hidden = i === 0;
    nextBtn.textContent = i === steps.length - 1 ? 'Ver resultado' : 'Próxima';
    quizErr.hidden = true;
  };

  const answerOf = (i) => {
    const checked = $(`input[name="q${i + 1}"]:checked`, quiz);
    return checked ? Number(checked.value) : null;
  };

  const showResult = () => {
    const answers = steps.map((_, i) => answerOf(i));
    // Usa o maior nível de necessidade informado (mais seguro para o idoso)
    const level = Math.max(...answers);
    const r = RESULTS[level];
    $('#resultTag').textContent = r.tag;
    $('#resultTitle').textContent = r.title;
    $('#resultText').textContent = r.text;
    const summary = steps.map((s, i) => {
      const q = $('legend', s).textContent.trim();
      const a = $(`input[name="q${i + 1}"]:checked`, quiz).nextElementSibling.textContent.trim();
      return `• ${q}\n  ${a}`;
    }).join('\n');
    quizMessage = `Olá! Fiz o teste "Qual o cuidado ideal" no site.\nResultado: ${r.tag}\n\n${summary}\n\nGostaria de conversar e agendar uma visita.`;
    $('#resultCopied').hidden = true;
    steps.forEach((s) => { s.hidden = true; });
    quizNav.hidden = true;
    stepLabel.textContent = 'Resultado';
    bar.style.width = '100%';
    result.hidden = false;
    result.focus();
  };

  nextBtn.addEventListener('click', () => {
    if (answerOf(step) === null) {
      quizErr.hidden = false;
      return;
    }
    if (step < steps.length - 1) {
      showStep(step + 1);
      $('input', steps[step]).focus();
    } else {
      showResult();
    }
  });
  prevBtn.addEventListener('click', () => showStep(step - 1));
  // Avança automaticamente ao escolher uma opção
  steps.forEach((s, i) => {
    $$('input', s).forEach((input) => input.addEventListener('change', () => {
      quizErr.hidden = true;
      if (i < steps.length - 1) setTimeout(() => { if (step === i) { showStep(i + 1); } }, reduceMotion ? 0 : 280);
    }));
  });
  $('#quizRestart').addEventListener('click', () => {
    quiz.reset();
    result.hidden = true;
    quizNav.hidden = false;
    showStep(0);
    $('input', steps[0]).focus();
  });
  // Abre o WhatsApp oficial e copia as respostas para o cliente colar na conversa
  $('#resultWhats').addEventListener('click', async () => {
    const ok = await copyText(quizMessage);
    $('#resultCopied').hidden = !ok;
  });
  quiz.addEventListener('submit', (e) => e.preventDefault());
  showStep(0);

  /* ---------- Galeria + lightbox ---------- */
  const lightbox = $('#lightbox');
  const lbImg = $('#lightboxImg');
  $$('.gallery__item').forEach((item) => {
    item.addEventListener('click', () => {
      const img = $('img', item);
      lbImg.src = item.dataset.full;
      lbImg.alt = img.alt;
      if (typeof lightbox.showModal === 'function') lightbox.showModal();
      else window.open(item.dataset.full, '_blank');
    });
  });
  $('#lightboxClose').addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.close(); });

  /* ---------- Vídeo (carrega o YouTube só ao clicar) ---------- */
  const playBtn = $('.video__play');
  playBtn.addEventListener('click', () => {
    const iframe = document.createElement('iframe');
    // iframe.src = `https://www.youtube-nocookie.com/embed/${playBtn.dataset.id}?autoplay=1&rel=0`;
    iframe.src = `https://www.youtube-nocookie.com/embed/${playBtn.dataset.id}?autoplay=1&rel=0`;
    iframe.title = 'Vídeo: um pouco da nossa história';
    iframe.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture';
    iframe.allowFullscreen = true;
    $('#videoPlayer').replaceChildren(iframe);
  });

  /* ---------- Carrossel de depoimentos ---------- */
  const slides = $$('.quote');
  const dotsWrap = $('#carouselDots');
  let current = 0;
  let timer = null;
  const dots = slides.map((_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', `Depoimento ${i + 1}`);
    b.addEventListener('click', () => { go(i); restart(); });
    dotsWrap.appendChild(b);
    return b;
  });
  const go = (i) => {
    current = (i + slides.length) % slides.length;
    slides.forEach((s, idx) => {
      const active = idx === current;
      s.classList.toggle('is-active', active);
      s.setAttribute('aria-hidden', String(!active));
    });
    dots.forEach((d, idx) => d.setAttribute('aria-current', String(idx === current)));
  };
  const restart = () => {
    clearInterval(timer);
    if (!reduceMotion) timer = setInterval(() => go(current + 1), 8000);
  };
  $('#prevQuote').addEventListener('click', () => { go(current - 1); restart(); });
  $('#nextQuote').addEventListener('click', () => { go(current + 1); restart(); });
  const carousel = $('.carousel');
  carousel.addEventListener('mouseenter', () => clearInterval(timer));
  carousel.addEventListener('mouseleave', restart);
  carousel.addEventListener('focusin', () => clearInterval(timer));
  carousel.addEventListener('focusout', restart);
  go(0);
  restart();

  /* ---------- Formulário de visita → WhatsApp ---------- */
  const form = $('#visitForm');
  const dateInput = $('#fData');
  const pad = (n) => String(n).padStart(2, '0');
  const today = new Date();
  const todayISO = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
  dateInput.min = todayISO;

  const setError = (input, errEl, show) => {
    input.setAttribute('aria-invalid', String(show));
    if (show) input.setAttribute('aria-describedby', errEl.id);
    else input.removeAttribute('aria-describedby');
    errEl.hidden = !show;
  };

  // Máscara simples de telefone brasileiro
  const tel = $('#fTel');
  tel.addEventListener('input', () => {
    const d = tel.value.replace(/\D/g, '').slice(0, 11);
    let out = d;
    if (d.length > 2) out = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length > 7) out = `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
    tel.value = out;
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nome = $('#fNome');
    const data = dateInput;
    const nomeBad = nome.value.trim().length < 2;
    const telBad = tel.value.replace(/\D/g, '').length < 10;
    const dataBad = !data.value || data.value < todayISO;
    setError(nome, $('#fNomeErr'), nomeBad);
    setError(tel, $('#fTelErr'), telBad);
    setError(data, $('#fDataErr'), dataBad);
    const firstBad = [nomeBad && nome, telBad && tel, dataBad && data].find(Boolean);
    if (firstBad) { firstBad.focus(); return; }

    const [y, m, d] = data.value.split('-');
    const periodo = $('input[name="periodo"]:checked', form).value;
    const msg = $('#fMsg').value.trim();
    const text =
      `Olá! Vim atraves do site e gostaria de agendar uma visita à Casa de Repouso Parque da Mooca.\n\n` +
      `Nome: ${nome.value.trim()}\n` +
      `Telefone: ${tel.value}\n` +
      `Para: ${$('#fPara').value}\n` +
      `Data preferida: ${d}/${m}/${y} (${periodo})` +
      (msg ? `\n\nMensagem: ${msg}` : '');
    window.open(waLink(text), '_blank', 'noopener');
  });


  /* ---------- Efeitos de rolagem: seções fixas, parallax e galeria horizontal ---------- */
  const motionOk = root.classList.contains('motion-ok');
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const scrollBar = $('#scrollBar');
  const hero = $('.hero');
  const story = $('.story');
  const storySteps = $$('.story__step');
  const storyVisuals = $$('.story__visual');
  const storyBars = $$('.story__progress span');
  const hs = $('.hscroll');
  const track = $('#hscrollTrack');
  const hsCards = $$('.hscroll__card');
  const headerH = () => parseFloat(getComputedStyle(root).getPropertyValue('--header-h')) || 84;

  const layout = () => {
    if (!motionOk) return;
    story.style.setProperty('--steps', storySteps.length);
    const stickyH = window.innerHeight - headerH();
    const dist = Math.max(0, track.scrollWidth - window.innerWidth);
    hs.style.height = `${dist + stickyH}px`;
  };

  // Progresso (0 a 1) de uma seção fixa: 0 quando ela "gruda" no topo, 1 quando solta
  const pinProgress = (el) => {
    const stickyH = window.innerHeight - headerH();
    const range = el.offsetHeight - stickyH;
    if (range <= 0) return 0;
    return clamp((headerH() - el.getBoundingClientRect().top) / range, 0, 1);
  };

  let ticking = false;
  const update = () => {
    ticking = false;
    const y = window.scrollY;
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    scrollBar.style.transform = `scaleX(${docH > 0 ? y / docH : 0})`;
    if (!motionOk) return;

    // Hero: imagem desce devagar, texto sobe e esmaece
    const hh = hero.offsetHeight;
    if (y < hh * 1.2) {
      hero.style.setProperty('--hero-img', `${y * 0.12}px`);
      hero.style.setProperty('--hero-copy', `${-y * 0.18}px`);
      hero.style.setProperty('--hero-badge', `${-y * 0.3}px`);
      hero.style.setProperty('--hero-fade', String(clamp(1 - y / (hh * 0.9), 0, 1)));
    }

    // Pilares: troca de texto e imagem conforme o progresso
    const sp = pinProgress(story);
    const n = storySteps.length;
    const raw = sp * n;
    const idx = Math.min(n - 1, Math.floor(raw));
    storySteps.forEach((el, i) => {
      el.classList.toggle('is-active', i === idx);
      el.classList.toggle('is-past', i < idx);
      el.setAttribute('aria-current', i === idx ? 'step' : 'false');
    });
    storyVisuals.forEach((el, i) => {
      el.classList.toggle('is-active', i === idx);
      el.classList.toggle('is-past', i < idx);
    });
    storyBars.forEach((bar, i) => bar.style.setProperty('--p', String(clamp(raw - i, 0, 1))));
    story.style.setProperty('--story-img', `${(raw - idx - 0.5) * -30}px`);
    story.classList.toggle('is-ending', sp > 0.92);

    // Galeria: rolagem vertical vira deslocamento horizontal
    const gp = pinProgress(hs);
    const dist = Math.max(0, track.scrollWidth - window.innerWidth);
    track.style.transform = `translate3d(${-gp * dist}px, 0, 0)`;
    const mid = window.innerWidth / 2;
    hsCards.forEach((card) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--px', `${((r.left + r.width / 2) - mid) * -0.06}px`);
    });
  };
  const requestUpdate = () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  };

  layout();
  update();
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', () => { layout(); requestUpdate(); });
  window.addEventListener('load', () => { layout(); requestUpdate(); });
  $$('img', track).forEach((img) => img.addEventListener('load', () => { layout(); requestUpdate(); }));

  /* ---------- Ano no rodapé ---------- */
  $('#year').textContent = new Date().getFullYear();
})();
