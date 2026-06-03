/* ByOhana — tracking.js
 * Fondation tracking chargee AVANT main.js (non-defer, dans <head> apres le snippet GTM + le loader Cal).
 * Responsabilites : capture/persistance des UTMs (first-touch), push dataLayer 'page',
 * ouverture du popup Cal.com avec les UTMs, ecoute du succes de booking + redirection vers /merci.
 * AUCUN code fbq / Meta ici — le pixel Meta est gere 100% dans GTM. */
(function (window, document) {
  'use strict';

  // ===== CONFIG — A REMPLIR PAR VALENTIN AVANT MISE EN LIGNE =====
  // Lien Cal.com au format 'user/event' (sans https://cal.com/, sans slash initial).
  // Tant que cette constante vaut '__CAL_LINK_TODO__', le popup Cal est volontairement
  // desactive (les CTA retombent sur la navigation native vers le href cal.com de l'anchor).
  // VALENTIN : remplace '__CAL_LINK_TODO__' par le vrai slug en un seul endroit ici.
  // Valeur probable trouvee dans le markup du site : 'benjamin-poulet-deo6zz/15min'.
  // Autre exemple de format possible : 'benjamin/decouverte-30min'.
  var CAL_LINK = 'benjamin-poulet-deo6zz/15min';
  var CAL_NS = 'byohana'; // doit matcher Cal('init','byohana',...) dans le loader HTML de chaque page.

  window.dataLayer = window.dataLayer || [];

  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
  var CLICK_KEYS = ['gclid', 'fbclid'];
  var ALL_KEYS = UTM_KEYS.concat(CLICK_KEYS);
  var STORAGE_KEY = 'ohana_attribution';

  function readFromUrl() {
    var o = {};
    try {
      var sp = new URLSearchParams(window.location.search);
      ALL_KEYS.forEach(function (k) { var v = sp.get(k); if (v) o[k] = v; });
    } catch (e) {}
    return o;
  }
  function readStored() {
    try { var r = window.sessionStorage.getItem(STORAGE_KEY); return r ? JSON.parse(r) : null; }
    catch (e) { return null; }
  }
  function captureFirstTouch() {
    var s = readStored();
    if (s && Object.keys(s).length) return s; // first-touch wins
    var u = readFromUrl();
    if (Object.keys(u).length) {
      try { window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(u)); } catch (e) {}
      return u;
    }
    return {};
  }
  function getUtms() {
    var s = readStored();
    if (s && Object.keys(s).length) return s;
    return readFromUrl();
  }
  function utmString(u) {
    u = u || getUtms();
    return ALL_KEYS.filter(function (k) { return u[k]; })
      .map(function (k) { return k + '=' + u[k]; }).join('; ');
  }
  function appendUtmsToUrl(url, u) {
    u = u || getUtms();
    var keys = ALL_KEYS.filter(function (k) { return u[k]; });
    if (!keys.length) return url;
    var hashIdx = url.indexOf('#'), hash = '';
    if (hashIdx !== -1) { hash = url.slice(hashIdx); url = url.slice(0, hashIdx); }
    var sep = url.indexOf('?') === -1 ? '?' : '&';
    var qs = keys.map(function (k) {
      return encodeURIComponent(k) + '=' + encodeURIComponent(u[k]);
    }).join('&');
    return url + sep + qs + hash;
  }
  function utmEventFields(u) {
    u = u || getUtms();
    var o = {};
    ALL_KEYS.forEach(function (k) { o[k] = u[k] || ''; });
    return o;
  }

  var attribution = captureFirstTouch();

  // ---- Cal popup opener (programmatique, injecte les UTMs au moment du clic) ----
  function calConfigured() {
    return CAL_LINK.indexOf('__CAL_LINK_TODO__') === -1;
  }
  function calApi() {
    return (window.Cal && window.Cal.ns && window.Cal.ns[CAL_NS]) || window.Cal;
  }
  // Renvoie true si le popup a effectivement ete ouvert, false sinon (laisse l'appelant
  // decider d'un fallback comme la navigation native vers le href cal.com).
  function openCalPopup() {
    var u = getUtms();
    if (!calConfigured()) {
      console.warn('[OhanaTracking] CAL_LINK non configure (__CAL_LINK_TODO__) — popup desactive, fallback navigation native.');
      return false;
    }
    var cal = calApi();
    if (!cal) { console.warn('[OhanaTracking] Cal embed pas charge — fallback navigation native.'); return false; }
    // UTMs en CHAMP CACHÉ : tracking natif Cal (utm_*) + metadata. Plus jamais dans les "additional notes" visibles.
    var config = { layout: 'month_view' };
    ALL_KEYS.forEach(function (k) { if (u[k]) config[k] = u[k]; });
    config.metadata = utmEventFields(u); // remonte dans le payload webhook BOOKING_CREATED (phase 2 Cal -> Notion)
    config.metadata.page_source = window.location.pathname; // LP d'ou le popup est ouvert
    cal('modal', { calLink: CAL_LINK, config: config });
    window.dataLayer.push(Object.assign({ event: 'cal_popup_open' }, utmEventFields(u)));
    return true;
  }

  // ---- Succes du booking : fire-once, push dataLayer + redirection /merci ----
  function handleBookingSuccess(booking) {
    if (window.__ohanaBooked) return;
    window.__ohanaBooked = true;
    var u = getUtms();
    window.dataLayer.push(Object.assign({
      event: 'cal_booking_success',
      booking_uid: (booking && booking.uid) || '',
      event_type_id: (booking && booking.eventTypeId) || ''
    }, utmEventFields(u)));
    // /merci-appel.html : page de remerciement apres reservation Cal. Chemin explicite
    // (independant du reglage Pretty-URLs de Netlify). Un _redirects gere aussi /merci-appel.
    var merci = appendUtmsToUrl('/merci-appel.html', u);
    setTimeout(function () { window.location.assign(merci); }, 600); // laisse les tags GTM/Meta partir
  }
  (function registerCalListeners() {
    var cal = calApi();
    if (!cal) { setTimeout(registerCalListeners, 100); return; }
    cal('on', { action: 'bookingSuccessfulV2', callback: function (e) { handleBookingSuccess(e && e.detail && e.detail.data); } });
    cal('on', { action: 'bookingSuccessful', callback: function (e) { handleBookingSuccess(e && e.detail && e.detail.data); } });
  })();

  // ---- Clic delegue : tous les CTA Cal sans editer chaque anchor ----
  // On n'intercepte (preventDefault) QUE si le popup peut reellement s'ouvrir
  // (CAL_LINK configure ET embed Cal charge). Sinon on laisse l'anchor naviguer
  // vers son href cal.com reel — fallback robuste si Cal est bloque/non charge
  // (adblock, reseau) ou sur /merci ou aucun loader Cal n'est present.
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest('a[href*="cal.com"], [data-cal-open]');
    if (!t) return;
    var isAnchor = t.tagName === 'A' && t.getAttribute('href');
    if (!calConfigured() || !calApi()) {
      // Popup indisponible : pour un <a> on laisse la navigation native suivre son cours.
      // Pour un element non-<a> (data-cal-open sans href), on tente quand meme (log de warning).
      if (isAnchor) return;
      openCalPopup();
      return;
    }
    ev.preventDefault();
    if (!openCalPopup() && isAnchor) {
      // Securite supplementaire : si l'ouverture echoue malgre tout, on retombe sur le href.
      window.location.assign(t.getAttribute('href'));
    }
  });

  // ---- 'page' event au plus tot ----
  window.dataLayer.push(Object.assign({
    event: 'page',
    page_path: window.location.pathname,
    page_title: document.title
  }, utmEventFields(attribution)));

  // ---- Envoi du lead vers la Netlify Function -> Notion (EN PLUS de Formspree) ----
  // Lit les champs du formulaire + les UTMs first-touch, POST JSON same-origin (pas de CORS).
  // Fire-and-forget avec keepalive : ne bloque ni l'email Formspree ni la redirection /merci-demo.
  function sendLead(form, extra) {
    try {
      if (!form) return;
      var val = function (n) { var el = form.querySelector('[name="' + n + '"]'); return el ? el.value : ''; };
      var checked = function (n) { var el = form.querySelector('[name="' + n + '"]'); return el ? !!el.checked : false; };
      var body = Object.assign({
        prenom: val('prenom'),
        email: val('email'),
        lien_lieu: val('lien_lieu'),
        consentement: checked('consentement'),
        marketing: checked('marketing'),
        source: val('source') || 'Site',
        type: 'Aperçu'
      }, utmEventFields(getUtms()), extra || {});
      fetch('/.netlify/functions/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify(body)
      }).catch(function () {});
    } catch (e) {}
  }

  // ---- API publique (consommee par main.js et les scripts inline lp-a/lp-b) ----
  window.OhanaTracking = {
    CAL_LINK: CAL_LINK,
    getUtms: getUtms,
    appendUtmsToUrl: appendUtmsToUrl,
    utmEventFields: utmEventFields,
    openCalPopup: openCalPopup,
    sendLead: sendLead,
    push: function (p) { window.dataLayer.push(p); }
  };
})(window, document);
