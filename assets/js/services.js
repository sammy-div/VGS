/* Vatous service pages: apply admin-managed content from Supabase when published.
   Static page content remains as the fallback if the fetch fails. */
(function () {
  'use strict';
  var slug = document.body.getAttribute('data-service-slug');
  if (!slug) return;
  var SB_URL = 'https://drpvjnzuqhtlvgmtrthj.supabase.co';
  var SB_KEY = 'sb_publishable_-mBP1hR2CmFPTBg5KumEKg_AMbyTB9p';
  function setText(sel, text) { var el = document.querySelector(sel); if (el && text) el.textContent = text; }
  function listItems(ul, items) {
    if (!ul) return;
    ul.textContent = '';
    (items || []).forEach(function (item) {
      var li = document.createElement('li');
      li.textContent = typeof item === 'string' ? item : (item.title || item.text || '');
      ul.appendChild(li);
    });
  }
  function applyService(s, all) {
    if (s.seo_title) document.title = s.seo_title;
    var meta = document.querySelector('meta[name="description"]');
    if (meta && (s.seo_description || s.description)) meta.content = s.seo_description || s.description;
    setText('h1', s.name);
    setText('.hero-lede', s.description);
    var img = document.querySelector('.svc-media img');
    if (img && s.hero_image) { img.src = s.hero_image; if (s.hero_image_alt) img.alt = s.hero_image_alt; }
    listItems(document.querySelector('.service-caps'), s.deliverables);
    listItems(document.querySelector('.svc-panel-list'), s.deliverables);
    setText('section[aria-label="What we deliver"] .section-head h2', s.intro_heading);
    setText('section[aria-label="What we deliver"] .section-head .lede', s.intro_text);
    var oc = document.querySelector('.svc-outcomes');
    if (oc && Array.isArray(s.outcomes) && s.outcomes.length) {
      oc.textContent = '';
      s.outcomes.forEach(function (o) {
        var div = document.createElement('div');
        div.className = 'svc-outcome';
        var h = document.createElement('h3'); h.className = 'h3'; h.textContent = o.title || '';
        var p = document.createElement('p'); p.className = 'card-text mt-2'; p.textContent = o.text || '';
        div.appendChild(h); div.appendChild(p); oc.appendChild(div);
      });
    }
    var bySlug = {};
    (all || []).forEach(function (r) { bySlug[r.slug] = r; });
    var relGrid = document.querySelector('section[aria-label="Related services"] .grid-3');
    if (relGrid && Array.isArray(s.related_slugs) && s.related_slugs.length) {
      relGrid.textContent = '';
      s.related_slugs.forEach(function (rs) {
        var r = bySlug[rs]; if (!r) return;
        var a = document.createElement('a');
        a.className = 'card card--link reveal'; a.href = '/services/' + rs;
        var h = document.createElement('h3'); h.className = 'card-title'; h.textContent = r.name;
        var p = document.createElement('p'); p.className = 'card-text'; p.textContent = r.description || '';
        var foot = document.createElement('p'); foot.className = 'card-foot link';
        foot.appendChild(document.createTextNode('Explore '));
        var arrow = document.createElement('span'); arrow.className = 'arrow'; arrow.setAttribute('aria-hidden', 'true'); arrow.innerHTML = '&rarr;';
        foot.appendChild(arrow);
        a.appendChild(h); a.appendChild(p); a.appendChild(foot);
        relGrid.appendChild(a);
      });
    }
    if (s.cta_label) {
      document.querySelectorAll('a[href^="/contact?topic="]').forEach(function (a) {
        a.href = '/contact?topic=' + encodeURIComponent(s.name);
        a.textContent = s.cta_label;
      });
    }
  }
  function showUnavailable() {
    var main = document.querySelector('main');
    if (!main) return;
    var box = document.createElement('div');
    box.className = 'shell';
    box.innerHTML = '<div class="card card--pad-lg" style="margin-top:24px"><h2 class="h2">This service is currently unavailable.</h2><p class="card-text mt-2">Please browse our other services or <a class="link" href="/contact">contact us</a> to discuss your needs.</p><div class="actions mt-4"><a class="btn" href="/services">All services</a></div></div>';
    var hero = main.querySelector('section.hero');
    if (hero && hero.nextSibling) main.insertBefore(box, hero.nextSibling); else main.appendChild(box);
  }
  fetch(SB_URL + '/rest/v1/services?select=*&published=eq.true&order=sort_order.asc', {
    headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY }, cache: 'no-store'
  }).then(function (r) { return r.ok ? r.json() : []; }).then(function (rows) {
    var mine = (rows || []).filter(function (r) { return r.slug === slug; })[0];
    if (!mine) { showUnavailable(); return; }
    applyService(mine, rows);
  }).catch(function () { /* static fallback stands */ });
})();
