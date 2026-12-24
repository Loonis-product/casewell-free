/* Header menus, phone menu, questions, forms and motion. No tracking, nothing is stored. */
(function () {
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- Keyboard ---------- */
  function keyButton(el, label, press) {
    if (!/^(A|BUTTON|SUMMARY)$/.test(el.tagName)) el.setAttribute('role', 'button');
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
    if (label && !el.getAttribute('aria-label') && !el.textContent.trim()) el.setAttribute('aria-label', label);
    el.classList.add('lx-key');
    el.addEventListener('keydown', function (e) {
      if (e.target !== el || e.defaultPrevented || (e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault();
      if (!e.repeat) press();
    }, true);
  }
  (function () {
    var st = document.createElement('style');
    st.textContent = '.lx-key:focus-visible{outline:2px solid currentColor;outline-offset:2px}';
    document.head.appendChild(st);
  })();

  /* ---------- Phone menu ---------- */
  var NAV_EASE = { ease: 'power1.inOut', 'ease-in': 'power1.in', 'ease-out': 'power1.out', 'ease-in-out': 'power1.inOut', linear: 'none' };
  var navEase = function (e) {
    if (NAV_EASE[e]) return NAV_EASE[e];
    var m = /^ease-(in|out|in-out)-(quad|cubic|quart|quint|sine|expo|circ|back)$/.exec(e || '');
    if (!m) return 'power1.inOut';
    return ({ quad: 'power1', cubic: 'power2', quart: 'power3', quint: 'power4' }[m[2]] || m[2]) + '.' + m[1].replace('in-out', 'inOut');
  };
  $$('.w-nav').forEach(function (nav) {
    var btn = nav.querySelector('.w-nav-button');
    var menu = nav.querySelector('.w-nav-menu');
    if (!btn || !menu) return;
    var kind = nav.getAttribute('data-animation') || 'default';
    var dur = (parseInt(nav.getAttribute('data-duration') || '400', 10) || 0) / 1000;
    var motion = function () { return window.gsap && dur > 0 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches; };
    var from = function () { return kind === 'over-left' ? { xPercent: -100 } : kind === 'over-right' ? { xPercent: 100 } : { yPercent: -8, opacity: 0 }; };
    function classes(open) {
      $$('.w-nav-link', menu).forEach(function (a) { a.classList.toggle('w--nav-link-open', open); });
      $$('.w-dropdown', menu).forEach(function (d) { d.classList.toggle('w--nav-dropdown-open', open); });
      $$('.w-dropdown-toggle', menu).forEach(function (d) { d.classList.toggle('w--nav-dropdown-toggle-open', open); });
      $$('.w-dropdown-list', menu).forEach(function (d) { d.classList.toggle('w--nav-dropdown-list-open', open); });
    }
    var lockY = 0;
    function lock(on) {
      if (nav.getAttribute('data-no-scroll') !== '1') return;
      var s = document.body.style;
      if (on && s.position !== 'fixed') {
        lockY = window.pageYOffset || 0;
        s.position = 'fixed'; s.top = -lockY + 'px'; s.left = '0'; s.right = '0'; s.width = '100%';
      } else if (!on && s.position === 'fixed') {
        s.position = ''; s.top = ''; s.left = ''; s.right = ''; s.width = '';
        var html = document.documentElement, sb = html.style.scrollBehavior;
        html.style.scrollBehavior = 'auto'; window.scrollTo(0, lockY); html.style.scrollBehavior = sb;
      }
    }
    var COLLAPSE = { medium: 991, small: 767, tiny: 479 };
    var wide = COLLAPSE[nav.getAttribute('data-collapse') || 'medium'];
    if (wide) window.addEventListener('resize', function () { if (window.innerWidth > wide && btn.classList.contains('w--open')) set(false); });
    var ov = null, home = null;
    function overlay(on) {
      if (kind !== 'default') return;
      if (on) {
        if (getComputedStyle(menu).position !== 'absolute') return;
        if (!ov) { ov = document.createElement('div'); ov.className = 'w-nav-overlay'; ov.setAttribute('data-wf-ignore', ''); nav.appendChild(ov); }
        home = { parent: menu.parentNode, next: menu.nextSibling };
        ov.appendChild(menu);
        ov.style.display = 'block';
        ov.style.height = (nav.getAttribute('data-doc-height') === '1' ? document.documentElement.scrollHeight - nav.getBoundingClientRect().bottom - window.pageYOffset : menu.offsetHeight) + 'px';
      } else if (home) {
        home.parent.insertBefore(menu, home.next);
        home = null;
        ov.style.display = 'none'; ov.style.height = '';
      }
    }
    function set(open) {
      btn.classList.toggle('w--open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.documentElement.classList.toggle('lx-nav-open', open);
      lock(open);
      if (open) {
        menu.setAttribute('data-nav-menu-open', '');
        classes(true);
        overlay(true);
        if (motion()) gsap.fromTo(menu, from(), { xPercent: 0, yPercent: 0, opacity: 1, duration: dur, ease: navEase(nav.getAttribute('data-easing')), overwrite: true, clearProps: 'transform,opacity' });
      } else {
        var done = function () { menu.removeAttribute('data-nav-menu-open'); classes(false); overlay(false); };
        if (motion()) gsap.to(menu, Object.assign(from(), { duration: dur, ease: navEase(nav.getAttribute('data-easing2')), overwrite: true, onComplete: function () { done(); gsap.set(menu, { clearProps: 'transform,opacity' }); } }));
        else done();
      }
    }
    btn.addEventListener('click', function () { set(!btn.classList.contains('w--open')); });
    keyButton(btn, 'Menu', function () { btn.click(); });
    btn.setAttribute('aria-expanded', 'false');
    document.addEventListener('keydown', function (e) {
      if (e.defaultPrevented || !btn.classList.contains('w--open')) return;
      if (e.key === 'Escape') { btn.click(); btn.focus({ preventScroll: true }); return; }
      if (e.key !== 'Tab' || (e.target !== btn && !menu.contains(e.target))) return;
      var stops = [btn].concat($$('a[href], button, input, select, textarea, summary, [tabindex]', menu).filter(function (el) {
        return el !== btn && el.tabIndex >= 0 && !el.disabled && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden' && (!el.checkVisibility || el.checkVisibility());
      }));
      var next = stops[(stops.indexOf(e.target) + (e.shiftKey ? -1 : 1) + stops.length) % stops.length];
      e.preventDefault(); next.focus();
    });
    document.addEventListener('click', function (e) { if (btn.classList.contains('w--open') && !menu.contains(e.target) && !btn.contains(e.target)) set(false); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a[href]') && btn.classList.contains('w--open') && !e.target.closest('.w-dropdown-toggle')) set(false); });
  });

  /* ---------- Motion of js/motion.js ---------- */
  if (window.lxIx) document.documentElement.classList.add('lx-ix');

  /* ---------- Sticky elements ---------- */
  if (window.CSS && CSS.supports('overflow', 'clip')) {
    $$('body *').forEach(function (el) {
      var st = getComputedStyle(el);
      if (st.position !== 'sticky' || (st.top === 'auto' && st.bottom === 'auto')) return;
      for (var a = el.parentElement; a && a !== document.body; a = a.parentElement) {
        var cs = getComputedStyle(a);
        if (cs.overflowX !== 'hidden' && cs.overflowY !== 'hidden') continue;
        if (cs.overflowX === 'hidden' && cs.overflowY === 'hidden' && cs.height !== 'auto' && a.scrollHeight > a.clientHeight + 1) continue;
        a.style.overflow = 'clip';
        if (cs.display === 'block') a.style.display = 'flow-root';
      }
    });
  }

  /* ---------- Header menus ---------- */
  $$('.w-dropdown').forEach(function (dd) {
    var toggle = dd.querySelector('.w-dropdown-toggle');
    var list = dd.querySelector('.w-dropdown-list');
    if (!toggle || !list) return;
    var hover = dd.getAttribute('data-hover') === 'true' && window.matchMedia('(min-width: 992px)').matches;
    var inNav = !!dd.closest('.w-nav');
    function set(open) {
      toggle.classList.toggle('w--open', open);
      list.classList.toggle('w--open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (!inNav && window.gsap) {
        if (open) {
          gsap.fromTo(list, { height: 0, overflow: 'hidden' }, { height: 'auto', duration: 0.4, ease: 'power3.out', clearProps: 'height,overflow' });
          gsap.fromTo(list.children, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, delay: 0.1, ease: 'power3.out' });
        }
        var icon = toggle.querySelector('img, svg, [class*="icon"]');
        if (icon) gsap.to(icon, { rotate: open ? 45 : 0, duration: 0.3 });
      }
    }
    if (hover) {
      dd.addEventListener('mouseenter', function () { set(true); });
      dd.addEventListener('mouseleave', function () { set(false); });
    }
    toggle.addEventListener('click', function (e) { e.preventDefault(); set(!list.classList.contains('w--open')); });
    var keyed = false, left = false;
    var isOpen = function () { return list.classList.contains('w--open') && !left; };
    function byKey(open) {
      if (open === isOpen()) return;
      keyed = open;
      left = hover && !open;
      if (!hover) toggle.click();
      [dd, toggle].forEach(function (el) { el.dispatchEvent(new MouseEvent(open ? 'mouseenter' : 'mouseleave')); });
    }
    if (hover) dd.addEventListener('mouseenter', function () { left = false; });
    keyButton(toggle, 'Menu', function () { byKey(!isOpen()); });
    toggle.setAttribute('aria-expanded', 'false');
    if (!inNav && getComputedStyle(list).position !== 'absolute') return;
    dd.addEventListener('pointerdown', function () { keyed = false; });
    dd.addEventListener('keydown', function (e) {
      if (e.key === 'Tab') keyed = true;
      if (e.defaultPrevented || !isOpen()) return;
      if (e.key === 'Escape') { e.preventDefault(); byKey(false); toggle.focus({ preventScroll: true }); return; }
      var links = $$('a[href], button', list).filter(function (a) { return a.getClientRects().length; }), at = links.indexOf(e.target);
      var to = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? Math.min(at + 1, links.length - 1) : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? at - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? links.length - 1 : null;
      if (to === null || !links.length) return;
      e.preventDefault(); (links[to] || toggle).focus();
    });
    dd.addEventListener('focusout', function () {
      setTimeout(function () { if (keyed && isOpen() && !dd.contains(document.activeElement)) byKey(false); }, 0);
    });
  });

  /* ---------- Tabs ---------- */
  $$('.w-tabs').forEach(function (tabs) {
    var links = $$('.w-tab-link', tabs), panes = $$('.w-tab-pane', tabs);
    var active = panes.filter(function (p) { return p.classList.contains('w--tab-active'); })[0];
    var cur = active ? active.getAttribute('data-w-tab') : (links[0] && links[0].getAttribute('data-w-tab'));
    links.forEach(function (l) { l.classList.toggle('w--current', l.getAttribute('data-w-tab') === cur); });
    if (!active && panes[0]) panes[0].classList.add('w--tab-active');
    var focusable = function () { links.forEach(function (l) { l.setAttribute('role', 'tab'); l.setAttribute('tabindex', l.classList.contains('w--current') ? '0' : '-1'); l.setAttribute('aria-selected', l.classList.contains('w--current') ? 'true' : 'false'); }); };
    focusable();
    var tell = function (start) {
      links.forEach(function (l) { l.dispatchEvent(new CustomEvent('lx:tab', { detail: { active: l.classList.contains('w--current'), start: !!start } })); });
    };
    function activate(link) {
      if (link.classList.contains('w--current')) return;
      var id = link.getAttribute('data-w-tab');
      links.forEach(function (l) { l.classList.toggle('w--current', l === link); });
      focusable();
      panes.forEach(function (p) {
        var on = p.getAttribute('data-w-tab') === id;
        p.classList.toggle('w--tab-active', on);
        if (on && window.gsap) gsap.fromTo(p, { opacity: 0 }, { opacity: 1, duration: 0.3 });
        if (on && window.ScrollTrigger) ScrollTrigger.refresh();
      });
      tell(false);
    }
    links.forEach(function (link, k) {
      link.addEventListener('click', function (e) { e.preventDefault(); activate(link); });
      link.addEventListener('keydown', function (e) {
        var step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (!step) return;
        e.preventDefault();
        var next = links[(k + step + links.length) % links.length];
        next.focus(); activate(next);
      });
    });
    tabs.__lxTell = tell;
  });

  /* ---------- Slider ---------- */
  var SLIDE_EASE = { ease: 'ease', linear: 'linear', 'ease-in': 'ease-in', 'ease-out': 'ease-out', 'ease-in-out': 'ease-in-out',
    'ease-in-quad': 'cubic-bezier(.55,.085,.68,.53)', 'ease-out-quad': 'cubic-bezier(.25,.46,.45,.94)', 'ease-in-out-quad': 'cubic-bezier(.455,.03,.515,.955)',
    'ease-in-cubic': 'cubic-bezier(.55,.055,.675,.19)', 'ease-out-cubic': 'cubic-bezier(.215,.61,.355,1)', 'ease-in-out-cubic': 'cubic-bezier(.645,.045,.355,1)',
    'ease-in-quart': 'cubic-bezier(.895,.03,.685,.22)', 'ease-out-quart': 'cubic-bezier(.165,.84,.44,1)', 'ease-in-out-quart': 'cubic-bezier(.77,0,.175,1)',
    'ease-in-quint': 'cubic-bezier(.755,.05,.855,.06)', 'ease-out-quint': 'cubic-bezier(.23,1,.32,1)', 'ease-in-out-quint': 'cubic-bezier(.86,0,.07,1)',
    'ease-in-expo': 'cubic-bezier(.95,.05,.795,.035)', 'ease-out-expo': 'cubic-bezier(.19,1,.22,1)', 'ease-in-out-expo': 'cubic-bezier(1,0,0,1)',
    'ease-in-sine': 'cubic-bezier(.47,0,.745,.715)', 'ease-out-sine': 'cubic-bezier(.39,.575,.565,1)', 'ease-in-out-sine': 'cubic-bezier(.445,.05,.55,.95)',
    'ease-in-circ': 'cubic-bezier(.6,.04,.98,.335)', 'ease-out-circ': 'cubic-bezier(.075,.82,.165,1)', 'ease-in-out-circ': 'cubic-bezier(.785,.135,.15,.86)',
    'ease-in-back': 'cubic-bezier(.6,-.28,.735,.045)', 'ease-out-back': 'cubic-bezier(.175,.885,.32,1.275)', 'ease-in-out-back': 'cubic-bezier(.68,-.55,.265,1.55)' };
  $$('.w-slider').forEach(function (slider) {
    var slides = $$('.w-slide', slider);
    var mask = slider.querySelector('.w-slider-mask') || slider;
    Array.prototype.slice.call(mask.childNodes).forEach(function (n) { if (n.nodeType === 3 && !n.textContent.trim()) mask.removeChild(n); });
    var slideMs = parseInt(slider.getAttribute('data-duration') || '500', 10);
    var slideEase = SLIDE_EASE[slider.getAttribute('data-easing') || 'ease'] || 'ease';
    if (!slides.length) return;
    var i = 0;
    var dotsWrap = slider.querySelector('.w-slider-nav');
    var dots = [];
    function perView() { var w = slides[0].getBoundingClientRect().width || 1; return Math.max(1, Math.round(mask.getBoundingClientRect().width / w)); }
    function last() { return Math.max(0, slides.length - perView()); }
    if (dotsWrap) {
      dotsWrap.innerHTML = '';
      slides.forEach(function (_, n) {
        var d = document.createElement('div');
        d.className = 'w-slider-dot' + (n === 0 ? ' w-active' : '');
        d.setAttribute('role', 'button'); d.setAttribute('tabindex', '0'); d.setAttribute('aria-label', 'Show slide ' + (n + 1) + ' of ' + slides.length);
        d.addEventListener('click', function () { user(n); });
        d.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); user(n); } });
        dotsWrap.appendChild(d); dots.push(d);
      });
    }
    var infinite = slider.getAttribute('data-infinite') !== 'false';
    var anim = slider.getAttribute('data-animation') || 'slide';
    var fade = /^(cross|fade|outin|over)$/.test(anim);
    if (fade) perView = function () { return 1; };
    var depth = 1, shown = null, hideTimer = null;
    var stackX = function (s) { return slides[0].offsetLeft - s.offsetLeft; };
    function go(n) {
      var max = last(), vector = n > i ? 1 : -1;
      i = n > max ? (infinite ? 0 : max) : (n < 0 ? (infinite ? max : 0) : n);
      var dx = slides[i].offsetLeft - slides[0].offsetLeft;
      if (fade) {
        var cur = slides[i], old = shown === null ? null : slides[shown];
        clearTimeout(hideTimer);
        slides.forEach(function (s, k) {
          if (s !== cur && s !== old) { s.style.transition = 'none'; s.style.opacity = '0'; }
          s.style.transform = 'translateX(' + stackX(s) + 'px)';
          s.style.pointerEvents = k === i ? '' : 'none';
          s.setAttribute('aria-hidden', k === i ? 'false' : 'true');
        });
        if (!old || old === cur || !slideMs) {
          cur.style.transition = 'none'; cur.style.opacity = '1'; cur.style.zIndex = String(++depth);
          if (old && old !== cur) old.style.opacity = '0';
        } else {
          var ms = slideMs, half = anim === 'outin' ? Math.round(ms / 2) : ms;
          cur.style.zIndex = String(++depth);
          cur.style.transition = 'none';
          if (anim === 'over') {
            cur.style.opacity = '1';
            cur.style.transform = 'translateX(' + (stackX(cur) + cur.getBoundingClientRect().width * vector) + 'px)';
            void cur.offsetWidth;
            cur.style.transition = 'transform ' + ms + 'ms ' + slideEase;
            cur.style.transform = 'translateX(' + stackX(cur) + 'px)';
          } else {
            cur.style.opacity = '0';
            void cur.offsetWidth;
            cur.style.transition = 'opacity ' + half + 'ms ' + slideEase + (anim === 'outin' ? ' ' + (ms - half) + 'ms' : '');
            cur.style.opacity = '1';
          }
          if (anim === 'cross' || anim === 'outin') { old.style.transition = 'opacity ' + half + 'ms ' + slideEase; old.style.opacity = '0'; }
          else hideTimer = setTimeout(function () { old.style.transition = 'none'; old.style.opacity = '0'; }, ms);
        }
        shown = i;
      } else {
        slides.forEach(function (s, k) {
          s.style.transition = 'transform ' + slideMs + 'ms ' + slideEase;
          s.style.transform = 'translateX(' + (-dx) + 'px)';
          s.setAttribute('aria-hidden', (k >= i && k < i + perView()) ? 'false' : 'true');
        });
      }
      dots.forEach(function (d, k) { d.classList.toggle('w-active', k === i); });
    }
    var l = slider.querySelector('.w-slider-arrow-left'), r = slider.querySelector('.w-slider-arrow-right');
    [[l, -1, 'previous slide'], [r, 1, 'next slide']].forEach(function (a) {
      if (!a[0]) return;
      a[0].setAttribute('role', 'button'); a[0].setAttribute('tabindex', '0');
      if (!a[0].getAttribute('aria-label')) a[0].setAttribute('aria-label', a[2]);
      a[0].addEventListener('click', function () { user(i + a[1]); });
      a[0].addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); user(i + a[1]); } });
    });
    slider.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); user(i + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); user(i - 1); }
    });
    window.addEventListener('resize', function () { go(Math.min(i, last())); });
    if (slider.getAttribute('data-disable-swipe') !== 'true') {
      var sx = null, sy = 0, moved = false;
      mask.style.touchAction = 'pan-y';
      mask.addEventListener('pointerdown', function (e) { if (e.button > 0) return; sx = e.clientX; sy = e.clientY; moved = false; });
      mask.addEventListener('pointermove', function (e) { if (sx !== null && Math.abs(e.clientX - sx) > 8) moved = true; });
      var end = function (e) {
        if (sx === null) return;
        var dx = e.clientX - sx, dy = e.clientY - sy;
        sx = null;
        if (Math.abs(dx) >= 30 && Math.abs(dx) > Math.abs(dy)) user(i + (dx < 0 ? 1 : -1));
      };
      mask.addEventListener('pointerup', end);
      mask.addEventListener('pointercancel', function () { sx = null; });
      mask.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
      mask.addEventListener('dragstart', function (e) { e.preventDefault(); });
    }
    go(0);
    var timer = null, autoMoves = 0, held = { mouse: false, keyboard: false };
    var auto = /^(true|1)$/.test(slider.getAttribute('data-autoplay') || '');
    var delay = Math.max(500, parseInt(slider.getAttribute('data-delay') || '4000', 10) || 4000);
    var limit = parseInt(slider.getAttribute('data-autoplay-limit') || '0', 10) || 0;
    function arm() {
      clearTimeout(timer); timer = null;
      if (!auto || held.mouse || held.keyboard || (limit && autoMoves >= limit)) return;
      timer = setTimeout(function () { autoMoves++; go(i + 1); arm(); }, delay);
    }
    function user(n) { go(n); arm(); }
    if (auto) {
      slider.addEventListener('mouseenter', function () { held.mouse = true; arm(); });
      slider.addEventListener('mouseleave', function () { held.mouse = false; arm(); });
      slider.addEventListener('focusin', function () { held.keyboard = true; arm(); });
      slider.addEventListener('focusout', function (e) { if (slider.contains(e.relatedTarget)) return; held.keyboard = false; arm(); });
    }
    arm();
  });

  /* ---------- Smooth scroll to a section ---------- */
  (function () {
    var HASH = /^#[a-zA-Z0-9][\w:.-]*$/;
    var raf = window.requestAnimationFrame || function (f) { return setTimeout(f, 15); };
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    function headerOffset() {
      var h = document.querySelector('header, body > .header, body > .w-nav:not([data-no-scroll])');
      return h && getComputedStyle(h).position === 'fixed' ? h.offsetHeight : 0;
    }
    function targetY(t) {
      var off = headerOffset();
      var y = t.getBoundingClientRect().top + window.pageYOffset - off;
      if (t.getAttribute('data-scroll') === 'mid') {
        var room = window.innerHeight - off, h = t.offsetHeight;
        if (h < room) y -= Math.round((room - h) / 2);
      }
      return y;
    }
    function duration(t, from, to) {
      if (document.body.getAttribute('data-wf-scroll-motion') === 'none' || reduced.matches) return 0;
      var k = 1;
      [document.body, t].forEach(function (e) { var n = parseFloat(e.getAttribute('data-scroll-time')); if (!isNaN(n) && n >= 0) k = n; });
      return (472.143 * Math.log(Math.abs(from - to) + 125) - 2000) * k;
    }
    function go(t) {
      var from = window.pageYOffset, to = targetY(t);
      var done = function () {
        var had = t.getAttribute('tabindex');
        if (!had) t.setAttribute('tabindex', '-1');
        t.classList.add('wf-force-outline-none');
        t.focus({ preventScroll: true });
        if (!had) t.removeAttribute('tabindex');
        t.classList.remove('wf-force-outline-none');
      };
      if (from === to) return done();
      var ms = duration(t, from, to), start = Date.now();
      var html = document.documentElement, sb = html.style.scrollBehavior;
      html.style.scrollBehavior = 'auto';
      (function step() {
        var e = Date.now() - start, c = ms > 0 ? e / ms : 1;
        var p = e > ms ? 1 : (c < 0.5 ? 4 * c * c * c : (c - 1) * (2 * c - 2) * (2 * c - 2) + 1);
        window.scroll(0, from + (to - from) * p);
        if (e <= ms) raf(step); else { html.style.scrollBehavior = sb; done(); }
      })();
    }
    var st = document.createElement('style');
    st.textContent = '.wf-force-outline-none[tabindex="-1"]:focus{outline:none;}';
    document.head.insertBefore(st, document.head.firstChild);
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a) return;
      if (a.getAttribute('href') === '#') { e.preventDefault(); return; }
      if (a.classList.contains('w-tab-link') || a.hasAttribute('data-wf-ignore') || a.target === '_blank') return;
      if (!HASH.test(a.hash) || a.host + a.pathname !== location.host + location.pathname) return;
      var t = document.getElementById(a.hash.slice(1));
      if (!t) return;
      e.preventDefault(); e.stopPropagation();
      if (location.hash !== a.hash && history.pushState) history.pushState({ hash: a.hash }, '', a.hash);
      go(t);
    });
  })();

  /* ---------- Mark the link of the section in view ---------- */
  var spy = $$('a[href^="#"]').filter(function (a) { var id = a.getAttribute('href').slice(1); return id && document.getElementById(id); });
  if (spy.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        spy.forEach(function (a) { a.classList.toggle('w--current', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    spy.forEach(function (a) { io.observe(document.getElementById(a.getAttribute('href').slice(1))); });
  }

  /* ---------- Mark links to this page ---------- */
  var path = location.pathname.replace(/\/$/, '') || '/';
  $$('a[href]').forEach(function (a) {
    var raw = a.getAttribute('href');
    if (!raw || raw.charAt(0) === '#' || a.hash || a.host !== location.host) return;
    var h = a.pathname.replace(/\/$/, '') || '/';
    if (h === path) { a.classList.add('w--current'); a.setAttribute('aria-current', 'page'); }
  });

  /* ---------- Motion: animate="fade-up", "stagger", "heading-reveal", "image-reveal" ---------- */
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var whenReady = window.lxReady || function (fn) { fn(); };
  function clearStartStates() {
    Array.prototype.forEach.call(document.querySelectorAll('[animate],[data-motion]'), function (el) {
      if (el.style.opacity === '0') el.style.opacity = '';
      ['transform', 'webkitTransform', 'MozTransform', 'msTransform'].forEach(function (k) {
        if (/translate|scale/.test(el.style[k] || '')) el.style[k] = '';
      });
    });
  }
  function showAll() { clearStartStates(); root.classList.remove('lx-motion'); }
  if (reduce || !window.gsap || !window.ScrollTrigger) { whenReady(showAll); return; }
  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);
  var EASE = 'power3.out';
  var ST = function (el) { return { trigger: el, start: 'top 85%', once: true }; };

  var ixDriven = [];

  whenReady(function () {
    var late = !root.classList.contains('lx-motion');
    var vh = window.innerHeight || root.clientHeight;
    var seen = function (el) {
      if (!late) return false;
      var r = el.getBoundingClientRect();
      return r.top < vh && r.bottom > 0;
    };
    clearStartStates();
    var ixOnly = !!window.lxIx;
    var each = function (name, fn) {
      $$('[animate="' + name + '"]').forEach(function (el) {
        if (seen(el) || ixDriven.indexOf(el) >= 0 || (ixOnly && el.getAttribute('data-motion') === 'ix2')) return;
        fn(el);
      });
    };

    each('heading-reveal', function (el) {
      if (window.SplitText && el.textContent.trim()) {
        var split = new SplitText(el, { type: 'lines', linesClass: 'lx-line' });
        gsap.set(el, { opacity: 1 });
        gsap.fromTo(split.lines, { opacity: 0, yPercent: 35 }, { opacity: 1, yPercent: 0, duration: 0.9, ease: EASE, stagger: 0.1, scrollTrigger: ST(el),
          onComplete: function () { split.revert(); } });
      } else {
        gsap.fromTo(el, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9, ease: EASE, scrollTrigger: ST(el) });
      }
    });
    $$('[animate="marquee"]').forEach(function (el) {
      var tw = gsap.to(el, { xPercent: -50, duration: 80, ease: 'none', repeat: -1 });
      el.addEventListener('mouseenter', function () { tw.pause(); });
      el.addEventListener('mouseleave', function () { tw.play(); });
    });
    each('fade-up', function (el) {
      gsap.fromTo(el, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.8, ease: EASE, scrollTrigger: ST(el) });
    });
    each('stagger', function (el) {
      var kids = el.children.length ? el.children : [el];
      gsap.set(el, { opacity: 1 });
      gsap.fromTo(kids, { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: 0.8, ease: EASE, stagger: 0.09, scrollTrigger: ST(el) });
    });
    each('image-reveal', function (el) {
      var media = el.tagName === 'IMG' ? el : (el.querySelector('img, video') || el);
      gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'power2.out', scrollTrigger: ST(el) });
      gsap.fromTo(media, { scale: 1.06 }, { scale: 1, duration: 1.1, ease: EASE, scrollTrigger: ST(el) });
    });
    each('rule-draw', function (el) {
      gsap.fromTo(el, { scaleX: 0, opacity: 1 }, { scaleX: 1, transformOrigin: 'left center', duration: 0.8, ease: EASE, scrollTrigger: ST(el) });
    });
    each('bar-grow', function (el) {
      gsap.fromTo(el, { scaleX: 0, opacity: 1 }, { scaleX: 1, transformOrigin: 'left center', duration: 0.8, ease: EASE, scrollTrigger: ST(el) });
    });
    each('bar-segments', function (el) {
      gsap.set(el, { opacity: 1 });
      gsap.fromTo(el.children, { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left center', duration: 0.8, ease: EASE, stagger: 0.1, scrollTrigger: ST(el) });
    });
    $$('[animate="pin-horizontal"]').forEach(function (sec) {
      var track = sec.querySelector('[class*="track"]') || sec.lastElementChild;
      if (!track || !window.matchMedia('(min-width: 992px)').matches) return;
      var dist = function () { return Math.max(0, track.scrollWidth - document.documentElement.clientWidth + track.getBoundingClientRect().left * 2); };
      gsap.to(track, { x: function () { return -dist(); }, ease: 'none',
        scrollTrigger: { trigger: sec, start: 'top top', end: function () { return '+=' + dist(); }, pin: true, scrub: 0.6, invalidateOnRefresh: true } });
    });
    root.classList.remove('lx-motion');
    ScrollTrigger.refresh();
  });
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  if (window.ResizeObserver && !window.lxIx3) {
    var lastH = root.scrollHeight, rt = null;
    new ResizeObserver(function () {
      var h = root.scrollHeight;
      if (Math.abs(h - lastH) < 2) return;
      lastH = h; clearTimeout(rt);
      rt = setTimeout(function () { ScrollTrigger.refresh(); }, 120);
    }).observe(document.body);
  }
})();

/* ---------- Questions and answers: the height, the text and the plus move together ---------- */
document.querySelectorAll('.faq_accordion').forEach(function (item) {
  var button = item.querySelector('.faq_question'), answer = item.querySelector('.faq_answer'), text = answer.firstElementChild, icon = item.querySelector('.faq_plus');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.gsap;
  var open = false;
  answer.style.overflow = 'hidden';
  // a question is not a <button> here, so it gets the role and the keys of one
  button.setAttribute('role', 'button'); button.setAttribute('tabindex', '0');
  button.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); button.click(); } });
  function set(first) {
    var time = still || first ? 0 : open ? 0.45 : 0.35;
    button.setAttribute('aria-expanded', open ? 'true' : 'false');
    item.classList.toggle('lx-open', open);
    if (open) answer.style.visibility = 'visible';
    if (!window.gsap) { answer.style.height = open ? 'auto' : '0px'; answer.style.visibility = open ? 'visible' : 'hidden'; icon.style.transform = open ? 'rotate(45deg)' : 'none'; return; }
    gsap.to(answer, { height: open ? 'auto' : 0, autoAlpha: open ? 1 : 0, duration: time, ease: 'power3.inOut', overwrite: true });
    gsap.to(text, { y: open ? 0 : -8, duration: time, ease: 'power3.out', overwrite: true });
    gsap.to(icon, { rotate: open ? 45 : 0, duration: time, ease: 'power3.inOut', overwrite: true });
  }
  set(true);
  button.addEventListener('click', function () { open = !open; set(false); });
});
