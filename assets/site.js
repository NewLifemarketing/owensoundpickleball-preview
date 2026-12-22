/* Owen Sound Pickleball Club — site behaviour (no dependencies) */
(function () {
  var cfg = window.OSPC || {};

  /* ---- desktop dropdowns: click / keyboard, hover handled by CSS ---- */
  var items = document.querySelectorAll('.nav > li.has-dd');
  items.forEach(function (li) {
    var btn = li.querySelector('button');
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = li.classList.contains('open');
      items.forEach(function (o) { o.classList.remove('open'); o.querySelector('button').setAttribute('aria-expanded', 'false'); });
      if (!open) { li.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
    });
  });
  document.addEventListener('click', function () { items.forEach(function (o) { o.classList.remove('open'); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { items.forEach(function (o) { o.classList.remove('open'); }); closeDrawer(); }
  });

  /* ---- mobile drawer ---- */
  var drawer = document.querySelector('.drawer');
  function openDrawer() { drawer.classList.add('open'); document.body.style.overflow = 'hidden'; }
  function closeDrawer() { if (!drawer) return; drawer.classList.remove('open'); document.body.style.overflow = ''; }
  var burger = document.querySelector('.burger');
  if (burger && drawer) {
    burger.addEventListener('click', openDrawer);
    drawer.querySelector('.drawer-close').addEventListener('click', closeDrawer);
    drawer.addEventListener('click', function (e) { if (e.target === drawer) closeDrawer(); });
  }

  /* ---- rotating utility-bar message ---- */
  var msgs = cfg.utilityMessages || [];
  var slot = document.querySelector('.u-mid span');
  if (slot && msgs.length > 1) {
    var i = 0;
    setInterval(function () {
      slot.style.opacity = 0;
      setTimeout(function () { i = (i + 1) % msgs.length; slot.textContent = msgs[i]; slot.style.opacity = 1; }, 400);
    }, 4500);
  }

  /* ---- highlight today's hours ---- */
  var day = new Date().getDay(); // 0 = Sunday
  document.querySelectorAll('.hours li[data-day="' + day + '"]').forEach(function (li) { li.classList.add('today'); });

  /* ---- Meta Pixel: track join / booking clicks ---- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (!a || !window.fbq) return;
    if (a.dataset.track === 'join') fbq('track', 'InitiateCheckout', { content_name: a.dataset.plan || 'Membership', currency: 'CAD', value: parseFloat(a.dataset.value || 0) || undefined });
    else if (a.dataset.track === 'book') fbq('track', 'Schedule', { content_name: a.dataset.plan || 'Court booking' });
    else if (a.href && a.href.indexOf('tel:') === 0) fbq('track', 'Contact', { content_name: 'Phone call' });
  });

  /* ---- forms: until WordPress forms are connected, open a pre-filled email ---- */
  document.querySelectorAll('form[data-mailto]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var lines = [];
      Array.prototype.forEach.call(f.elements, function (el) {
        if (el.name && el.value) lines.push((el.dataset.label || el.name) + ': ' + el.value);
      });
      var subject = f.dataset.subject || 'Website enquiry';
      window.location.href = 'mailto:' + f.dataset.mailto + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
      var ok = f.querySelector('.form-ok'); if (ok) ok.style.display = 'block';
      if (window.fbq) fbq('track', 'Lead', { content_name: subject });
    });
  });

  /* ---- newsletter (GoHighLevel form): count a Lead once GHL confirms the sign-up ---- */
  var lastLead = 0;
  window.addEventListener('message', function (e) {
    if (!/leadconnectorhq\.com|msgsndr\.com/i.test(e.origin || '') || !Array.isArray(e.data)) return;
    var p = e.data[2];
    if (typeof p !== 'string' || p.indexOf('customer_id') === -1 || p.indexOf('email') === -1 || Date.now() - lastLead < 5000) return;
    lastLead = Date.now();
    if (window.fbq) fbq('track', 'Lead', { content_name: 'Newsletter' });
  });

  /* ---- hide offer blocks once the offer has ended ---- */
  if (cfg.offerEnds && new Date(cfg.offerEnds).getTime() < Date.now()) {
    document.querySelectorAll('[data-offer]').forEach(function (el) { el.hidden = true; el.style.display = 'none'; });
  }

  /* ---- offer countdown (any element with data-countdown) ---- */
  var cds = document.querySelectorAll('[data-countdown]');
  if (cds.length && cfg.offerEnds) {
    var end = new Date(cfg.offerEnds).getTime();
    var tick = function () {
      var t = end - Date.now();
      cds.forEach(function (el) {
        if (t <= 0) { el.textContent = 'This offer has ended'; return; }
        var d = Math.floor(t / 864e5), h = Math.floor(t / 36e5) % 24, m = Math.floor(t / 6e4) % 60;
        el.textContent = 'Ends in ' + d + 'd ' + h + 'h ' + m + 'm';
      });
      if (t > 0) setTimeout(tick, 30000);
    };
    tick();
  }
})();
