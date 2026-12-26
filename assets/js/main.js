(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Theme toggle --------------------------------------------------- */
  var themeBtn = document.querySelector('[data-theme-toggle]');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  /* ---- Mobile navigation ---------------------------------------------- */
  var navBtn = document.querySelector('[data-nav-toggle]');
  var navLinks = document.getElementById('nav-links');
  if (navBtn && navLinks) {
    var closeNav = function () {
      navBtn.setAttribute('aria-expanded', 'false');
      navBtn.setAttribute('aria-label', 'Open menu');
      navLinks.classList.remove('is-open');
    };
    navBtn.addEventListener('click', function () {
      var open = navBtn.getAttribute('aria-expanded') === 'true';
      if (open) { closeNav(); return; }
      navBtn.setAttribute('aria-expanded', 'true');
      navBtn.setAttribute('aria-label', 'Close menu');
      navLinks.classList.add('is-open');
    });
    navLinks.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeNav();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
    });
  }

  /* ---- Sticky nav, reading progress, back to top ---------------------- */
  var nav = document.getElementById('site-nav');
  var progress = document.querySelector('[data-progress]');
  var toTop = document.querySelector('[data-to-top]');

  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    if (nav) nav.classList.toggle('is-stuck', y > 8);
    if (toTop) toTop.classList.toggle('is-shown', y > 600);
    if (progress) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + '%';
    }
    spy();
  }

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---- Scroll spy ------------------------------------------------------ */
  var spyLinks = Array.prototype.slice.call(document.querySelectorAll('[data-spy]'));
  var sections = spyLinks
    .map(function (a) {
      var el = document.getElementById(a.getAttribute('data-spy'));
      return el ? { link: a, el: el } : null;
    })
    .filter(Boolean);

  var current = null;
  function spy() {
    if (!sections.length) return;
    // Measure against the viewport so sticky-nav height and scroll padding
    // are both accounted for. offsetTop was off by one section.
    var line = (nav ? nav.offsetHeight : 0) + 36;
    var active = null;
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].el.getBoundingClientRect().top <= line) active = sections[i];
    }
    // Past the last spied section (contact, footer), keep the last one lit.
    if (active === current) return;
    spyLinks.forEach(function (a) { a.classList.remove('is-active'); });
    if (active) active.link.classList.add('is-active');
    current = active;
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  /* ---- Project filters -------------------------------------------------- */
  var group = document.querySelector('[data-filter-group]');
  var target = document.querySelector('[data-filter-target]');
  var emptyMsg = document.querySelector('[data-filter-empty]');

  if (group && target) {
    var cards = Array.prototype.slice.call(target.querySelectorAll('[data-category]'));
    group.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-filter]');
      if (!btn) return;
      var want = btn.getAttribute('data-filter');

      group.querySelectorAll('[data-filter]').forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });

      var shown = 0;
      cards.forEach(function (c) {
        var match = want === 'all' || c.getAttribute('data-category') === want;
        c.classList.toggle('is-hidden', !match);
        if (match) shown++;
      });
      if (emptyMsg) emptyMsg.hidden = shown !== 0;
    });
  }

  /* ---- Project detail overlay ------------------------------------------ */
  var dlg = document.getElementById('project-dialog');
  if (dlg) {
    var dlgBody = dlg.querySelector('[data-dialog-body]');
    var opener = null;

    document.querySelectorAll('[data-open-project]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tpl = document.querySelector('[data-project-detail="' + btn.getAttribute('data-open-project') + '"]');
        if (!tpl) return;
        dlgBody.replaceChildren(tpl.content.cloneNode(true));
        dlgBody.scrollTop = 0;
        opener = btn;
        // showModal gives the focus trap, Escape handling and inertness of
        // the rest of the page without any of it being written by hand.
        if (typeof dlg.showModal === 'function') dlg.showModal();
        else dlg.setAttribute('open', '');
      });
    });

    dlg.addEventListener('click', function (e) {
      if (e.target.closest('[data-close-dialog]')) { dlg.close(); return; }
      // Hit-test against the dialog box: comparing e.target to the dialog
      // is unreliable, and detail === 0 means the event came from the
      // keyboard, where there is no pointer position to test.
      if (e.detail === 0) return;
      var r = dlg.getBoundingClientRect();
      var inside = e.clientX >= r.left && e.clientX <= r.right &&
                   e.clientY >= r.top  && e.clientY <= r.bottom;
      if (!inside) dlg.close();
    });

    dlg.addEventListener('close', function () {
      dlgBody.replaceChildren();
      if (opener) { opener.focus(); opener = null; }
    });
  }

  /* ---- Copy buttons on code blocks ------------------------------------- */
  var pres = document.querySelectorAll('.prose pre');
  Array.prototype.forEach.call(pres, function (pre) {
    if (!navigator.clipboard) return;
    var wrap = document.createElement('div');
    wrap.className = 'codewrap';
    pre.parentNode.insertBefore(wrap, pre);
    wrap.appendChild(pre);

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy-btn';
    btn.textContent = 'Copy';
    btn.setAttribute('aria-label', 'Copy code to clipboard');
    wrap.appendChild(btn);

    btn.addEventListener('click', function () {
      navigator.clipboard.writeText(pre.innerText).then(function () {
        btn.textContent = 'Copied';
        btn.classList.add('is-done');
        setTimeout(function () {
          btn.textContent = 'Copy';
          btn.classList.remove('is-done');
        }, 1600);
      }).catch(function () {
        btn.textContent = 'Press Ctrl C';
        setTimeout(function () { btn.textContent = 'Copy'; }, 1600);
      });
    });
  });

  /* ---- Scroll reveal ---------------------------------------------------- */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var targets = document.querySelectorAll(
      '.stat, .pillar, .card, .tl, .wu, .skillgroup, .edu, .cert, .about p'
    );
    Array.prototype.forEach.call(targets, function (el) { el.classList.add('reveal'); });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var idx = el.parentNode ? Array.prototype.indexOf.call(el.parentNode.children, el) : 0;
        el.style.transitionDelay = Math.min(idx, 5) * 50 + 'ms';
        el.classList.add('is-in');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });

    Array.prototype.forEach.call(targets, function (el) { io.observe(el); });
  }
})();
