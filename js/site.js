/* Dirt Happens Mobile Detailing — small, dependency-free behaviour */
(function () {
  'use strict';
  var PHONE = '+19034222810';
  var EMAIL = 'justin98glass@gmail.com';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  $$('.js-year').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- mobile menu ---------- */
  var burger = $('.burger'), nav = $('#nav');
  function closeNav() { nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); }
  burger.addEventListener('click', function () {
    var open = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
  });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', closeNav); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeNav(); });

  /* ---------- reveal on scroll: only below the first screen, so nothing visible blinks ---------- */
  var targets = $$('.sec__head, .menu__row, .cta-row, .offroad__copy, .gal li, .justin__photo, .justin__copy > *, .towns, .contact, .faq, .quote__intro, .form');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var vh = window.innerHeight;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (el) {
      if (el.getBoundingClientRect().top < vh) return;
      el.classList.add('rv');
      var i = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.transitionDelay = (i % 4) * 60 + 'ms';
      io.observe(el);
    });
    /* failsafe: never leave content hidden */
    setTimeout(function () { $$('.rv').forEach(function (el) { el.classList.add('is-in'); }); }, 5000);
  }

  /* ---------- floating "Get a quote" (desktop): after the hero, hidden while the form is on screen ---------- */
  var fq = $('.float-quote'), hero = $('.hero'), quote = $('#quote');
  function floatCheck() {
    var past = hero.getBoundingClientRect().bottom < 60;
    var r = quote.getBoundingClientRect();
    var atForm = r.top < window.innerHeight * 0.9 && r.bottom > 0;
    fq.classList.toggle('is-on', past && !atForm);
  }
  window.addEventListener('scroll', floatCheck, { passive: true });
  window.addEventListener('resize', floatCheck);
  floatCheck();

  /* ---------- gallery filter ---------- */
  var gal = $('.gal');
  $$('.filters button').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-filter');
      $$('.filters button').forEach(function (o) {
        var on = o === b;
        o.classList.toggle('is-on', on);
        o.setAttribute('aria-pressed', String(on));
      });
      $$('li', gal).forEach(function (li) {
        li.hidden = f !== 'all' && li.getAttribute('data-tags').split(' ').indexOf(f) < 0;
        li.classList.add('is-in');
      });
    });
  });

  /* ---------- lightbox (only visible photos) ---------- */
  var lb = $('.lb');
  if (lb && typeof lb.showModal === 'function') {
    var img = $('img', lb), cap = $('.lb__cap', lb), list = [], cur = 0;
    function show(i) {
      cur = (i + list.length) % list.length;
      var li = list[cur], b = $('button', li), t = $('img', li);
      img.src = b.getAttribute('data-full');
      img.alt = t.alt;
      cap.textContent = $('span', li).textContent + '  ·  ' + (cur + 1) + ' / ' + list.length;
    }
    $$('li', gal).forEach(function (li) {
      $('button', li).addEventListener('click', function () {
        list = $$('li', gal).filter(function (x) { return !x.hidden; });
        show(list.indexOf(li));
        lb.showModal();
      });
    });
    $('.lb__x', lb).addEventListener('click', function () { lb.close(); });
    $('.lb__prev', lb).addEventListener('click', function () { show(cur - 1); });
    $('.lb__next', lb).addEventListener('click', function () { show(cur + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'ArrowRight') show(cur + 1);
    });
    var x0 = null;
    lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  }

  /* ---------- quote form ---------- */
  var form = $('#quote-form');
  var err = $('.form__err', form), done = $('.form__done', form);
  var pkg = $('#q-package'), day = $('#q-day');

  /* earliest selectable day = today (local) */
  var t = new Date();
  day.min = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');

  function setVehicle(v) {
    var r = $('input[name="vehicle"][value="' + v + '"]', form);
    if (r) { r.checked = true; $('.chips', form).classList.remove('is-bad'); }
  }
  /* "Book this" / "Quote my SxS" links pre-fill the form */
  $$('[data-package], [data-vehicle]').forEach(function (a) {
    a.addEventListener('click', function () {
      var p = a.getAttribute('data-package'), v = a.getAttribute('data-vehicle');
      if (p) pkg.value = p;
      if (v) setVehicle(v);
    });
  });
  form.addEventListener('change', function (e) {
    if (e.target.name === 'vehicle') $('.chips', form).classList.remove('is-bad');
    e.target.removeAttribute && e.target.removeAttribute('aria-invalid');
  });
  form.addEventListener('input', function (e) { e.target.removeAttribute('aria-invalid'); });

  function niceDay(v) {
    if (!v) return '';
    var p = v.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]);
    return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var fd = new FormData(form);
    var d = {
      vehicle: fd.get('vehicle') || '',
      pkg: fd.get('package') || '',
      area: (fd.get('area') || '').trim(),
      day: fd.get('day') || '',
      name: (fd.get('name') || '').trim(),
      phone: (fd.get('phone') || '').trim(),
      notes: (fd.get('notes') || '').trim()
    };
    var miss = [];
    if (!d.vehicle) { miss.push('vehicle type'); $('.chips', form).classList.add('is-bad'); }
    if (!d.area) { miss.push('address or area'); $('#q-area').setAttribute('aria-invalid', 'true'); }
    if (!d.name) { miss.push('name'); $('#q-name').setAttribute('aria-invalid', 'true'); }
    if (d.phone.replace(/\D/g, '').length < 7) { miss.push('phone number'); $('#q-phone').setAttribute('aria-invalid', 'true'); }
    if (miss.length) {
      err.textContent = 'Please add your ' + miss.join(', ').replace(/, ([^,]*)$/, ' and $1') + '.';
      err.hidden = false;
      return;
    }
    err.hidden = true;

    var lines = ["Hi Justin, I'd like a quote for a detail."];
    lines.push('Vehicle: ' + d.vehicle);
    lines.push('Package: ' + (d.pkg || 'Not sure yet'));
    lines.push('Address/area: ' + d.area);
    lines.push('Preferred day: ' + (niceDay(d.day) || 'Flexible'));
    lines.push('Name: ' + d.name);
    lines.push('Phone: ' + d.phone);
    if (d.notes) lines.push('Notes: ' + d.notes);
    var msg = lines.join('\n');

    var sms = 'sms:' + PHONE + '?&body=' + encodeURIComponent(msg);
    var mail = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Detail quote: ' + d.vehicle + (d.pkg ? ', ' + d.pkg : '')) + '&body=' + encodeURIComponent(msg);
    $('.form__msg', form).textContent = msg;
    $('.js-sms', form).href = sms;
    $('.js-mail', form).href = mail;
    done.hidden = false;
    done.focus({ preventScroll: true });
    done.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    if (matchMedia('(pointer: coarse)').matches) window.location.href = sms;
  });

  $('.js-copy', form).addEventListener('click', function (e) {
    var btn = e.currentTarget, text = $('.form__msg', form).textContent;
    var ok = function () { btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = 'Copy'; }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(ok, function () {});
  });
})();
