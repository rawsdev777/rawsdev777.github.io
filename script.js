/* ==========================================================================
   raws — Samet · site etkileşimleri
   Bağımlılık yok, saf JavaScript.
   ========================================================================== */
(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ------------------------------------------------------------------------
     1) Kaydırma ile ortaya çıkma
     ------------------------------------------------------------------------ */
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  const finishReveal = (el) => el.classList.remove('reveal', 'is-visible');

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(finishReveal);
  } else {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add('is-visible');
        revealObserver.unobserve(el);

        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          el.removeEventListener('transitionend', onEnd);
          finishReveal(el);
          el.style.removeProperty('--d');
        };
        const onEnd = (e) => {
          if (e.target === el && e.propertyName === 'transform') finish();
        };
        el.addEventListener('transitionend', onEnd);
        window.setTimeout(finish, 2600);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });

    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     2) Cam yüzeylerde imleci takip eden ışık
     ------------------------------------------------------------------------ */
  document.querySelectorAll('[data-spotlight]:not([data-tilt])').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${((e.clientX - rect.left) / rect.width) * 100}%`);
      el.style.setProperty('--my', `${((e.clientY - rect.top) / rect.height) * 100}%`);
    });
    el.addEventListener('pointerleave', () => {
      el.style.removeProperty('--mx');
      el.style.removeProperty('--my');
    });
  });

  /* ------------------------------------------------------------------------
     3) Kimlik kartı — 3B eğim + parlama
     ------------------------------------------------------------------------ */
  const idCard = document.querySelector('[data-tilt]');
  if (idCard && !reduceMotion && finePointer) {
    const MAX_TILT = 7;
    let rafId = null;
    let target = null;

    const clamp = (v) => Math.min(1, Math.max(0, v));

    const applyTilt = () => {
      rafId = null;
      if (!target) return;
      const { px, py } = target;
      idCard.style.setProperty('--rx', `${((0.5 - py) * MAX_TILT).toFixed(2)}deg`);
      idCard.style.setProperty('--ry', `${((px - 0.5) * MAX_TILT).toFixed(2)}deg`);
      idCard.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      idCard.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
    };

    idCard.addEventListener('pointermove', (e) => {
      const rect = idCard.getBoundingClientRect();
      target = {
        px: clamp((e.clientX - rect.left) / rect.width),
        py: clamp((e.clientY - rect.top) / rect.height)
      };
      if (!rafId) rafId = window.requestAnimationFrame(applyTilt);
    });

    idCard.addEventListener('pointerleave', () => {
      target = null;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      idCard.style.setProperty('--rx', '0deg');
      idCard.style.setProperty('--ry', '0deg');
      idCard.style.setProperty('--mx', '65%');
      idCard.style.setProperty('--my', '18%');
    });
  }

  /* ------------------------------------------------------------------------
     4) Üst menü — kaydırma durumu, aktif bağlantı, mobil menü
     ------------------------------------------------------------------------ */
  const header = document.getElementById('siteHeader');
  const navLinks = Array.from(document.querySelectorAll('[data-nav]'));
  const indicator = document.getElementById('navIndicator');
  const burger = document.getElementById('navBurger');
  const mobileMenu = document.getElementById('mobileMenu');
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  let activeId;
  let ticking = false;

  const moveIndicator = (link) => {
    if (!indicator) return;
    if (!link) {
      indicator.style.opacity = '0';
      return;
    }
    indicator.style.width = `${link.offsetWidth}px`;
    indicator.style.transform = `translate3d(${link.offsetLeft}px, 0, 0)`;
    indicator.style.opacity = '1';
  };

  const updateActive = () => {
    const probe = window.scrollY + 150;
    let current = null;

    for (const sec of sections) {
      const top = sec.getBoundingClientRect().top + window.scrollY;
      if (top <= probe) current = sec;
    }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4 && sections.length) {
      current = sections[sections.length - 1];
    }

    const id = current ? current.id : null;
    if (id === activeId) return;
    activeId = id;

    let activeLink = null;
    navLinks.forEach((link) => {
      const match = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('is-active', match);
      if (match) activeLink = link;
    });
    moveIndicator(activeLink);
  };

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      if (header) header.classList.toggle('is-scrolled', window.scrollY > 12);
      updateActive();
      ticking = false;
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => {
    activeId = undefined;
    updateActive();
  });

  const closeMenu = () => {
    if (!burger || !mobileMenu) return;
    burger.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Menüyü aç');
    mobileMenu.classList.remove('is-open');
  };

  if (burger && mobileMenu) {
    burger.addEventListener('click', () => {
      const open = !mobileMenu.classList.contains('is-open');
      burger.classList.toggle('is-open', open);
      mobileMenu.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
        closeMenu();
        burger.focus();
      }
    });

    document.addEventListener('pointerdown', (e) => {
      if (!mobileMenu.classList.contains('is-open')) return;
      if (mobileMenu.contains(e.target) || burger.contains(e.target)) return;
      closeMenu();
    });

    const desktopQuery = window.matchMedia('(min-width: 881px)');
    const onBreakpoint = (e) => { if (e.matches) closeMenu(); };
    if (desktopQuery.addEventListener) desktopQuery.addEventListener('change', onBreakpoint);
    else if (desktopQuery.addListener) desktopQuery.addListener(onBreakpoint);
  }

  /* ------------------------------------------------------------------------
     5) Terminal
     ------------------------------------------------------------------------ */
  const termBody = document.getElementById('termBody');
  const termOut = document.getElementById('termOut');
  const termForm = document.getElementById('termForm');
  const termInput = document.getElementById('termInput');
  const termWindow = document.getElementById('terminalWindow');
  const termChips = Array.from(document.querySelectorAll('[data-cmd]'));

  const escapeHtml = (str) => str.replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));

  const COMMANDS = {
    yardim: [
      '<span class="t-accent">Kullanılabilir komutlar</span>',
      '  <span class="t-ok">kimsin</span>       ben kimim?',
      '  <span class="t-ok">yetenekler</span>   bildiğim diller ve alanlar',
      '  <span class="t-ok">neler</span>        yaptığım işler',
      '  <span class="t-ok">bug</span>          Google macerası',
      '  <span class="t-ok">iletisim</span>     bana nasıl ulaşırsın',
      '  <span class="t-ok">raws</span>         sürpriz',
      '  <span class="t-ok">temizle</span>      ekranı temizle'
    ].join('\n'),

    kimsin: [
      '<span class="t-accent">Samet</span> — sanal adım <span class="t-ok">raws</span>, bilinen adım <span class="t-ok">bidflysametm</span>.',
      "Eskiden aktif bir developer'dım; hem de en iyisinden.",
      'Şu an pasif moddayım. Kod arşivi açık, efsane kayıtlarda.'
    ].join('\n'),

    yetenekler: [
      '<span class="t-accent">Java</span>        sunucu tarafı, eklentiler, araçlar',
      '<span class="t-accent">C++</span>         sistem ve performans',
      '<span class="t-accent">Web</span>         HTML · CSS · JavaScript',
      '<span class="t-accent">Minecraft</span>   sunucu kurulumu ve eklentiler',
      '<span class="t-accent">Bug Testing</span> Google\'da hata avcılığı',
      '',
      '<span class="t-dim">durum: pasif mod · temel: sağlam</span>'
    ].join('\n'),

    neler: [
      '<span class="t-ok">01</span>  Google\'da bug tester olarak yer aldım',
      '<span class="t-ok">02</span>  Minecraft sunucuları kurdum ve yönettim',
      '<span class="t-ok">03</span>  Web siteleri tasarladım ve kodladım',
      '<span class="t-ok">04</span>  Java ve C++ ile araçlar geliştirdim'
    ].join('\n'),

    bug: [
      'Google\'da <span class="t-accent">bug tester</span> olarak yer aldım.',
      'Hata bulmak sabır ister; bende o sabır fazlasıyla var.',
      '<span class="t-dim">not: bu sitede bilerek bırakılmış bir bug yok. sanırım.</span>'
    ].join('\n'),

    iletisim: [
      'Beni her yerde <span class="t-ok">@bidflysametm</span> olarak bulabilirsin.',
      'Sanal ad: <span class="t-accent">raws</span> · Durum: emekli developer'
    ].join('\n'),

    raws: [
      '<span class="t-violet">  r a w s</span>',
      '<span class="t-dim">  ─────────</span>',
      'Efsane emekli developer. Kayıtlara böyle geçti.',
      '<span class="t-warn">✦ rozet kazanıldı: Efsane Emekli Developer</span>'
    ].join('\n'),

    selam: 'Selam! Hoş geldin. <span class="t-ok">yardim</span> yazmayı unutma.'
  };

  const ALIASES = {
    'yardim': 'yardim', 'help': 'yardim', '?': 'yardim',
    'kimsin': 'kimsin', 'whoami': 'kimsin', 'samet': 'kimsin',
    'yetenekler': 'yetenekler', 'skills': 'yetenekler',
    'neler': 'neler', 'isler': 'neler', 'projeler': 'neler',
    'bug': 'bug', 'google': 'bug',
    'iletisim': 'iletisim', 'contact': 'iletisim',
    'raws': 'raws', 'bidflysametm': 'raws',
    'selam': 'selam', 'merhaba': 'selam', 'hi': 'selam', 'hello': 'selam'
  };

  const CLEAR_WORDS = ['temizle', 'clear', 'cls'];

  if (termOut && termForm && termInput && termBody) {
    const history = [];
    let histIndex = 0;

    const scrollTerminal = () => {
      termBody.scrollTop = termBody.scrollHeight;
    };

    const appendEcho = (raw) => {
      const line = document.createElement('div');
      line.className = 't-line';
      line.innerHTML = '<span class="t-user">raws@bidfly</span><span class="t-sep">:</span><span class="t-path">~</span><span class="t-sep">$</span> <span class="t-cmd">' + escapeHtml(raw) + '</span>';
      termOut.appendChild(line);
    };

    const appendOutput = (html) => {
      const out = document.createElement('div');
      out.className = 't-out';
      out.innerHTML = html;
      termOut.appendChild(out);
    };

    const runCommand = (rawInput) => {
      const raw = rawInput.trim();
      if (!raw) return;

      history.push(raw);
      histIndex = history.length;

      const q = raw.toLocaleLowerCase('tr-TR');

      if (CLEAR_WORDS.includes(q)) {
        termOut.innerHTML = '';
        scrollTerminal();
        return;
      }

      appendEcho(raw);

      if (q === 'sudo' || q.startsWith('sudo ')) {
        appendOutput('<span class="t-err">Yetki reddedildi.</span> Burada tek yetkili <span class="t-ok">raws</span>.');
      } else {
        const key = ALIASES[q];
        if (key && COMMANDS[key]) {
          appendOutput(COMMANDS[key]);
        } else {
          appendOutput(
            '<span class="t-err">komut bulunamadı:</span> <span class="t-cmd">' + escapeHtml(raw) + '</span>\n' +
            '<span class="t-dim">yardim yazarak komutlara bakabilirsin.</span>'
          );
        }
      }

      scrollTerminal();
    };

    termForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const value = termInput.value;
      termInput.value = '';
      runCommand(value);
    });

    termInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp') {
        if (!history.length) return;
        e.preventDefault();
        histIndex = Math.max(0, histIndex - 1);
        termInput.value = history[histIndex] || '';
        const len = termInput.value.length;
        window.requestAnimationFrame(() => termInput.setSelectionRange(len, len));
      } else if (e.key === 'ArrowDown') {
        if (!history.length) return;
        e.preventDefault();
        histIndex = Math.min(history.length, histIndex + 1);
        termInput.value = histIndex < history.length ? history[histIndex] : '';
      }
    });

    termChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const cmd = chip.dataset.cmd;
        if (!cmd) return;
        runCommand(cmd);
        if (finePointer) termInput.focus({ preventScroll: true });
      });
    });

    if (termWindow) {
      termWindow.addEventListener('click', (e) => {
        const selection = window.getSelection();
        if (selection && selection.toString().length > 0) return;
        if (e.target === termInput) return;
        termInput.focus({ preventScroll: true });
      });
    }
  }

  /* ------------------------------------------------------------------------
     6) Kullanıcı adını kopyala + toast
     ------------------------------------------------------------------------ */
  const copyBtn = document.getElementById('copyBtn');
  const toast = document.getElementById('toast');
  let toastTimer = null;

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2400);
  };

  const copyText = async (text) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (err) {
      /* aşağıdaki yedeğe düş */
    }
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '-1000px';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      area.setSelectionRange(0, area.value.length);
      const ok = document.execCommand('copy');
      area.remove();
      return ok;
    } catch (err) {
      return false;
    }
  };

  if (copyBtn) {
    const copyLabel = copyBtn.querySelector('.copy-label');
    let copyTimer = null;

    copyBtn.addEventListener('click', async () => {
      const text = copyBtn.dataset.copy || '';
      const ok = await copyText(text);

      if (ok) {
        copyBtn.classList.add('is-copied');
        if (copyLabel) copyLabel.textContent = 'Kopyalandı';
        showToast(`Kullanıcı adı kopyalandı: @${text}`);
        window.clearTimeout(copyTimer);
        copyTimer = window.setTimeout(() => {
          copyBtn.classList.remove('is-copied');
          if (copyLabel) copyLabel.textContent = 'Kopyala';
        }, 2200);
      } else {
        showToast(`Kopyalanamadı — elle seçebilirsin: @${text}`);
      }
    });
  }

  /* ------------------------------------------------------------------------
     7) Ufak tefekler
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* İlk yükleme + yazı tipleri hazır olunca menü göstergesini tazele */
  activeId = undefined;
  onScroll();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      activeId = undefined;
      updateActive();
    }).catch(() => {});
  }
  window.addEventListener('load', () => {
    activeId = undefined;
    updateActive();
  });
})();
