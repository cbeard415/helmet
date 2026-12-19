/* Helmet — shared site behaviour (index, portfolio, local-series)
 * 1. Mobile menu (<= 820px): the desktop nav is hidden on phones, so this adds a Menu button + full-screen list.
 * 2. Deep links: jumping to /#faq etc. from another page lands on the section (late layout shifts used to cancel it).
 * 3. Video modals: keyboard focus stays inside the open dialog and returns to the card on close.
 */
(function () {
  'use strict';

  /* ---------- 0. shared accessibility basics ---------- */
  var a11y = document.createElement('style');
  a11y.textContent = '.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}' +
    '.skip-link{position:fixed;left:12px;top:-60px;z-index:200;padding:10px 16px;background:#EAE5DC;color:#141210;font:500 13px/1 system-ui,sans-serif;border-radius:4px;transition:top .2s}' +
    '.skip-link:focus{top:12px}' +
    'a:focus-visible,button:focus-visible,[role="button"]:focus-visible,[tabindex]:focus-visible{outline:2px solid #BFA77A;outline-offset:3px}' +
    '@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto!important}*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}';
  document.head.appendChild(a11y);

  // Portfolio / local-series cards are clickable divs: make them reachable and operable by keyboard.
  Array.prototype.forEach.call(document.querySelectorAll('.monolith-card[onclick]'), function (c) {
    c.setAttribute('tabindex', '0'); c.setAttribute('role', 'button');
    c.setAttribute('aria-label', 'Play: ' + (c.getAttribute('data-brief') || 'video'));
    c.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.click(); }
    });
  });

  /* ---------- 1. mobile menu ---------- */
  var header = document.querySelector('header#hdr');
  var nav = header && header.querySelector('nav');
  if (nav) {
    var css = '' +
      '.m-btn{display:none;margin-left:auto;margin-right:14px;background:none;border:0;border-bottom:1px solid var(--champagne,#BFA77A);' +
      'color:var(--bone,#EAE5DC);font:inherit;font-size:11px;letter-spacing:.14em;text-transform:uppercase;padding:6px 1px;cursor:pointer}' +
      '.m-btn:focus-visible,#mnav a:focus-visible{outline:1px solid var(--champagne,#BFA77A);outline-offset:4px}' +
      '#mnav{position:fixed;inset:0;z-index:65;display:flex;flex-direction:column;justify-content:center;padding:96px 28px 40px;' +
      'background:rgba(20,18,16,.97);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);' +
      'opacity:0;visibility:hidden;transition:opacity .35s ease,visibility .35s}' +
      '#mnav.open{opacity:1;visibility:visible}' +
      '#mnav a{display:block;padding:10px 0;border-bottom:1px solid var(--line,rgba(234,229,220,.13));' +
      'font-family:"Instrument Serif",Georgia,serif;font-size:clamp(34px,10.5vw,54px);line-height:1.1;color:var(--bone,#EAE5DC);' +
      'opacity:0;transform:translateY(12px);transition:opacity .45s ease,transform .45s ease,color .3s}' +
      '#mnav.open a{opacity:1;transform:none}' +
      '#mnav a:nth-child(2){transition-delay:.05s}#mnav a:nth-child(3){transition-delay:.1s}#mnav a:nth-child(4){transition-delay:.15s}' +
      '#mnav a:nth-child(5){transition-delay:.2s}#mnav a:nth-child(6){transition-delay:.25s}' +
      '#mnav a.alt{color:var(--champagne,#BFA77A);font-style:italic}' +
      '#mnav a:hover{color:var(--champagne,#BFA77A)}' +
      '@media (max-width:820px){header nav{display:none!important}.m-btn{display:inline-block}}' +
      '@media (min-width:821px){#mnav{display:none}}' +
      '@media (prefers-reduced-motion:reduce){#mnav,#mnav a{transition:none}}';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'm-btn mono'; btn.textContent = 'Menu';
    btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'mnav');
    nav.parentNode.insertBefore(btn, nav.nextSibling);

    var panel = document.createElement('div');
    panel.id = 'mnav'; panel.setAttribute('aria-label', 'Main menu');
    Array.prototype.forEach.call(nav.querySelectorAll('a'), function (a) {
      var l = document.createElement('a'); l.href = a.getAttribute('href'); l.textContent = a.textContent;
      panel.appendChild(l);
    });
    var loc = document.createElement('a'); loc.href = 'local-series.html'; loc.className = 'alt'; loc.textContent = 'Local Series';
    panel.appendChild(loc);
    document.body.appendChild(panel);

    var open = false;
    function setMenu(v) {
      open = v;
      panel.classList.toggle('open', v);
      btn.textContent = v ? 'Close' : 'Menu';
      btn.setAttribute('aria-expanded', String(v));
      document.body.style.overflow = v ? 'hidden' : '';
    }
    btn.addEventListener('click', function () { setMenu(!open); });
    panel.addEventListener('click', function (e) { if (e.target.tagName === 'A') setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) { setMenu(false); btn.focus(); } });
    window.addEventListener('resize', function () { if (innerWidth > 820 && open) setMenu(false); });
  }

  /* ---------- 2. deep links across pages ---------- */
  function jumpToHash() {
    var h = location.hash;
    if (!h || h.length < 2) return;
    var el = document.getElementById(decodeURIComponent(h.slice(1)));
    if (!el) return;
    var root = document.documentElement, prev = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, el.getBoundingClientRect().top + window.pageYOffset);
    root.style.scrollBehavior = prev;
  }
  if (location.hash.length > 1 && location.hash.indexOf('#video=') !== 0) {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.addEventListener('load', function () {
      jumpToHash();
      setTimeout(jumpToHash, 350);     // lazy images / reveal transforms can shift the layout after load
      setTimeout(jumpToHash, 1200);
    });
  }

  /* ---------- 3. modal focus management ---------- */
  var modals = document.querySelectorAll('#vmodal, #video-modal');
  Array.prototype.forEach.call(modals, function (m) {
    var returnTo = null;
    function isOpen() { return m.classList.contains('open') || m.classList.contains('active'); }
    new MutationObserver(function () {
      if (isOpen()) {
        returnTo = document.activeElement;
        var c = m.querySelector('.close, .close-btn, button');
        if (c) c.focus();
      } else if (returnTo && returnTo.focus) {
        try { returnTo.focus(); } catch (e) {}
        returnTo = null;
      }
    }).observe(m, { attributes: true, attributeFilter: ['class'] });
    m.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab' || !isOpen()) return;
      var f = m.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      if (!f.length) { e.preventDefault(); return; }
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  });
})();
