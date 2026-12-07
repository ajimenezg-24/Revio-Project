/* =========================================================================
   CONFIGURACIÓN — pega aquí tu endpoint de Formspree (sustituye TU_ID).
   Ejemplo: "https://formspree.io/f/xyzabcde"
   Mientras diga TU_ID, los formularios abrirán el correo del cliente
   (mailto) con los datos ya escritos.
   ========================================================================= */
var FORM_ENDPOINT = "https://formspree.io/f/TU_ID";
var CONTACT_EMAIL = "revio.contacto.empresa@gmail.com";

(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var hooks = [];

  /* ---------- idioma (se guarda y se mantiene en todas las páginas) ---------- */
  var LS = { get: function () { try { return localStorage.getItem('revio-lang'); } catch (e) { return null; } },
             set: function (l) { try { localStorage.setItem('revio-lang', l); } catch (e) {} } };
  var q = new URLSearchParams(location.search).get('lang');
  if (q && window.TR[q]) LS.set(q);
  var lang = (LS.get() && window.TR[LS.get()]) ? LS.get() : 'es';
  function t(k) { return (window.TR[lang] && window.TR[lang][k]) || window.TR.es[k] || k; }

  function applyLang() {
    document.documentElement.lang = lang;
    $$('[data-i18n]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
    $$('[data-i18n-ph]').forEach(function (el) { el.placeholder = t(el.getAttribute('data-i18n-ph')); });
    $$('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'))); });
    var opt = $('.lang-opt[data-lang="' + lang + '"]');
    if (opt) { $('#langFlag').innerHTML = $('.flag', opt).outerHTML; $('#langName').textContent = $('span', opt).textContent; }
    $$('.lang-opt').forEach(function (o) { o.classList.toggle('on', o.getAttribute('data-lang') === lang); });
    hooks.forEach(function (f) { f(); });
  }
  function setLang(l) { lang = l; LS.set(l); applyLang(); closeLang(); }
  window.addEventListener('storage', function (e) { if (e.key === 'revio-lang' && window.TR[e.newValue]) { lang = e.newValue; applyLang(); } });

  /* ---------- cabecera: menú móvil + selector de idioma ---------- */
  var menuBtn = $('#menuBtn'), nav = $('#nav'), langBox = $('#lang'), langBtn = $('#langBtn');
  function closeLang() { langBox.classList.remove('open'); langBtn.setAttribute('aria-expanded', 'false'); }
  menuBtn.addEventListener('click', function () { var o = nav.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', String(o)); });
  $$('#nav a').forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }); });
  langBtn.addEventListener('click', function (e) { e.stopPropagation(); var o = langBox.classList.toggle('open'); langBtn.setAttribute('aria-expanded', String(o)); });
  $$('.lang-opt').forEach(function (b) { b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); }); });
  document.addEventListener('click', function (e) { if (!langBox.contains(e.target)) closeLang(); });

  /* ---------- envío de formularios ---------- */
  function send(payload, subject, body) {
    if (FORM_ENDPOINT.indexOf('TU_ID') !== -1) {
      window.location.href = 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      return Promise.resolve('mailto');
    }
    return fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(payload) })
      .then(function (r) { if (!r.ok) throw new Error('send'); return 'ok'; });
  }
  function say(el, key, kind) { el.className = 'msg ' + (kind || ''); el.textContent = key ? t(key) : ''; el.setAttribute('data-key', key || ''); }
  hooks.push(function () { $$('.msg[data-key]').forEach(function (m) { if (m.getAttribute('data-key')) m.textContent = t(m.getAttribute('data-key')); }); });
  var validEmail = function (v) { return /^\S+@\S+\.\S+$/.test(v); };

  /* =====================  PÁGINA PRINCIPAL  ===================== */
  if ($('#cardImg')) {
    var S = { product: 'reviews', color: 'white', lang: 'en', stand: 'no', qty: 1, cart: [] };
    try { var saved = JSON.parse(sessionStorage.getItem('revio-cart') || '[]'); if (Array.isArray(saved)) S.cart = saved; } catch (e) {}
    var P1S = 2082, P1W = 2469, P2 = 1963, LN = { es: 'Español', en: 'English', ca: 'Català' };
    var money = function (c) { var v = (c / 100).toFixed(2); return lang === 'en' ? '€' + v : v.replace('.', ',') + ' €'; };
    var unitPrice = function (total, stand) { return total >= 2 ? P2 : (stand === 'yes' ? P1W : P1S); };
    var totalUnits = function () { return S.cart.reduce(function (a, c) { return a + c.qty; }, 0); };
    var cardSrc = function (c) { return 'assets/' + (c.product === 'reviews' ? 'rev' : 'ig') + '-' + c.color + '-' + c.lang + '.jpg'; };
    var nameOf = function (c) { return t(c.product === 'reviews' ? 'n_reviews' : 'n_insta'); };
    var colorOf = function (c) { return t(c.color === 'black' ? 'cn_black' : 'cn_white'); };
    var save = function () { try { sessionStorage.setItem('revio-cart', JSON.stringify(S.cart)); } catch (e) {} };

    function renderPick() {
      [['gProduct', 'product'], ['gColor', 'color'], ['gLang', 'lang'], ['gStand', 'stand']].forEach(function (g) {
        $$('#' + g[0] + ' .pill').forEach(function (b) { var on = b.getAttribute('data-v') === S[g[1]]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
      });
      var wst = S.stand === 'yes';
      $('#cardImg').src = wst ? 'assets/stand.jpg' : cardSrc(S);
      $('#stage').classList.toggle('nodim', wst);
      $('#summary').textContent = [nameOf(S), colorOf(S), LN[S.lang], t(wst ? 'ss_yes' : 'ss_no')].join(' · ');
      var selUnits = totalUnits() + S.qty, tier2 = selUnits >= 2, up = unitPrice(selUnits, S.stand);
      $('#tile1').classList.toggle('active', !tier2); $('#tile2').classList.toggle('active', tier2);
      $('#p1s').textContent = money(P1S); $('#p1w').textContent = money(P1W); $('#p2').textContent = money(P2);
      $('#pline').textContent = t('pr_sel') + ': ' + ((S.qty > 1 || tier2) ? S.qty + ' × ' + money(up) + ' = ' + money(up * S.qty) : money(up));
      $('#pnote').hidden = !tier2;
      $('#qVal').textContent = S.qty;
    }
    function renderCart() {
      var total = totalUnits(), tier2 = total >= 2, list = $('#cartList'), cents = 0, n = 0;
      $('#cartEmpty').hidden = total > 0; $('#cartFull').hidden = total === 0;
      $('#cartCount').textContent = total + ' ' + t(total === 1 ? 'cart_one' : 'cart_many');
      list.innerHTML = ''; $('#osumList').innerHTML = ''; $('#ulinks').innerHTML = '';
      S.cart.forEach(function (c, idx) {
        var up = unitPrice(total, c.stand); cents += up * c.qty;
        var sub = [colorOf(c), LN[c.lang], tier2 ? t('ss_inc') : t(c.stand === 'yes' ? 'ss_yes' : 'ss_no')].join(' · ');
        var ptxt = money(up) + ' ' + t('pr_unit') + (c.qty > 1 ? ' × ' + c.qty + ' = ' + money(up * c.qty) : '');
        var row = document.createElement('div'); row.className = 'crow';
        row.innerHTML = '<img src="' + cardSrc(c) + '" alt="" width="132" height="99"><div class="info"><p class="t"></p><p class="s"></p><p class="p"></p></div>' +
          '<div class="stepper"><button type="button" aria-label="' + t('cart_less') + '">−</button><span>' + c.qty + '</span><button type="button" aria-label="' + t('cart_more') + '">+</button></div><button type="button" class="rm"></button>';
        $('.t', row).textContent = nameOf(c); $('.s', row).textContent = sub; $('.p', row).textContent = ptxt; $('.rm', row).textContent = t('cart_rm');
        var b = $$('.stepper button', row);
        b[0].onclick = function () { c.qty -= 1; if (c.qty <= 0) S.cart.splice(idx, 1); save(); renderAll(); };
        b[1].onclick = function () { c.qty = Math.min(99, c.qty + 1); save(); renderAll(); };
        $('.rm', row).onclick = function () { S.cart.splice(idx, 1); save(); renderAll(); };
        list.appendChild(row);
        var li = document.createElement('li'); li.textContent = c.qty + ' × ' + nameOf(c) + ' — ' + sub + ' — ' + ptxt; $('#osumList').appendChild(li);
        for (var k = 0; k < c.qty; k++) {
          n++; var u = document.createElement('div'); u.className = 'ulink';
          u.innerHTML = '<div class="h"><b></b><span></span></div><input type="url" inputmode="url" autocomplete="off" id="ulink-' + n + '">';
          $('b', u).textContent = t('fm_card_n') + ' ' + n; $('span', u).textContent = nameOf(c) + ' · ' + colorOf(c) + ' · ' + LN[c.lang];
          $('input', u).placeholder = t('fm_links_ph'); $('#ulinks').appendChild(u);
        }
      });
      $('#cartTotal').textContent = money(cents);
      $('#osumTot').hidden = total === 0; $('#osumTot').textContent = t('cart_total') + ': ' + money(cents);
      $('#osumEmpty').hidden = total > 0;
    }
    function renderHero() { $('#heroBlack').src = 'assets/rev-black-' + lang + '.jpg'; $('#heroWhite').src = 'assets/rev-white-' + lang + '.jpg'; }
    function renderAll() { renderPick(); renderCart(); renderHero(); }
    hooks.push(renderAll);
    [['gProduct', 'product'], ['gColor', 'color'], ['gLang', 'lang'], ['gStand', 'stand']].forEach(function (g) {
      $$('#' + g[0] + ' .pill').forEach(function (b) { b.addEventListener('click', function () { S[g[1]] = b.getAttribute('data-v'); renderPick(); }); });
    });
    $('#qMinus').onclick = function () { S.qty = Math.max(1, S.qty - 1); renderPick(); };
    $('#qPlus').onclick = function () { S.qty = Math.min(99, S.qty + 1); renderPick(); };
    $('#addBtn').onclick = function () {
      var key = [S.product, S.color, S.lang, S.stand].join('|'), f = S.cart.filter(function (c) { return c.key === key; })[0];
      if (f) f.qty = Math.min(99, f.qty + S.qty); else S.cart.push({ key: key, product: S.product, color: S.color, lang: S.lang, stand: S.stand, qty: S.qty });
      S.qty = 1; save(); renderAll(); $('#pedido').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    $('#sendOrder').onclick = function () {
      var msg = $('#orderMsg'), v = function (id) { return $('#' + id).value.trim(); };
      if ($('#hp').value) return;
      if (!S.cart.length) return say(msg, 'cart_err', 'err');
      if (!v('nombre')) return say(msg, 'v_name', 'err');
      if (!validEmail(v('email'))) return say(msg, 'cf_err', 'err');
      if (!v('direccion')) return say(msg, 'v_addr', 'err');
      var total = totalUnits(), units = [], n = 0, missing = false, cents = 0, lines = [];
      S.cart.forEach(function (c) {
        var up = unitPrice(total, c.stand); cents += up * c.qty;
        var desc = [c.product === 'reviews' ? 'Google reviews' : 'Instagram', c.color, c.lang, (total >= 2 || c.stand === 'yes') ? 'con soporte' : 'sin soporte'].join(' / ');
        lines.push(c.qty + ' x ' + desc + ' @ ' + (up / 100).toFixed(2) + ' EUR');
        for (var k = 0; k < c.qty; k++) { n++; var link = ($('#ulink-' + n).value.trim()) || v('enlace'); if (!link) missing = true; units.push('Tarjeta ' + n + ': ' + desc + ' -> ' + (link || '(sin enlace)')); }
      });
      if (missing) return say(msg, 'fm_link_err', 'err');
      var body = 'Nombre: ' + v('nombre') + '\nEmail: ' + v('email') + '\nDirección de envío: ' + v('direccion') + '\nEnlace general: ' + v('enlace') + '\n\nPedido:\n- ' + lines.join('\n- ') + '\n\nTotal: ' + (cents / 100).toFixed(2) + ' EUR\n\nEnlaces por tarjeta:\n- ' + units.join('\n- ');
      var payload = { _subject: 'Nueva solicitud de tarjetas Revio', nombre: v('nombre'), email: v('email'), direccion_envio: v('direccion'), enlace_general: v('enlace'), pedido: lines.join(' | '), total_eur: (cents / 100).toFixed(2), enlaces_por_tarjeta: units.join(' | ') };
      var btn = $('#sendOrder'); btn.disabled = true;
      send(payload, 'Solicitud de tarjetas Revio', body).then(function (r) {
        if (r === 'mailto') { say(msg, 'opening', 'ok'); return; }
        say(msg, 'sent_ok', 'ok'); S.cart = []; save(); ['nombre', 'email', 'direccion', 'enlace'].forEach(function (id) { $('#' + id).value = ''; }); renderAll();
      }).catch(function () { say(msg, 'sent_err', 'err'); }).then(function () { btn.disabled = false; });
    };
  }

  /* =====================  SERVICIOS  ===================== */
  if ($('#cform')) {
    var plan = '';
    var planLabel = function (id, l) {
      var T = window.TR[l || lang];
      return { r0: T.pl_rep + ' · ' + T.pl_basic, r1: T.pl_rep + ' · Pro', r2: T.pl_rep + ' · Premium', w0: T.pl_web + ' · Web Impulso', w1: T.pl_web + ' · Web Pro' }[id] || '';
    };
    function renderPlan() { $('#planChip').hidden = !plan; $('#planName').textContent = planLabel(plan); }
    hooks.push(renderPlan);
    function openForm(p) {
      plan = p || plan; $('#cform').hidden = false; renderPlan();
      $('#contacto').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    $('#openContact').onclick = function () { if ($('#cform').hidden) openForm(); else $('#cform').hidden = true; };
    $$('[data-plan]').forEach(function (b) { b.addEventListener('click', function () { openForm(b.getAttribute('data-plan')); }); });
    $('#sendContact').onclick = function () {
      var out = $('#cfMsgOut'), em = $('#cfEmail').value.trim(), m = $('#cfMsg').value.trim();
      if ($('#hp').value) return;
      if (!validEmail(em)) return say(out, 'cf_err', 'err');
      var pl = plan ? planLabel(plan, 'es') : '';
      var body = (m ? m + '\n\n' : '') + 'Email: ' + em + (pl ? '\nPlan: ' + pl : '');
      var btn = $('#sendContact'); btn.disabled = true;
      send({ _subject: 'Consulta de servicios Revio', email: em, mensaje: m, plan: pl }, 'Consulta de servicios Revio', body).then(function (r) {
        if (r === 'mailto') { say(out, 'opening', 'ok'); return; }
        say(out, 'sent_ok', 'ok'); $('#cfEmail').value = ''; $('#cfMsg').value = '';
      }).catch(function () { say(out, 'sent_err', 'err'); }).then(function () { btn.disabled = false; });
    };
  }

  applyLang();
})();
Paddle.Environment.set("sandbox");
Paddle.Initialize({ token: "test_abaf4f5ec2a52ff85e5478421d8" });
