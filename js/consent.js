/* ByOhana — Consentement cookies (RGPD / CNIL)
   --------------------------------------------------------------
   GTM (GTM-WF8XLRSK) + pixel Meta NE se chargent QU'APRÈS accord
   explicite du visiteur. Consent Mode v2 : tout refusé par défaut.
   Le choix (granted / denied) est mémorisé dans localStorage.
   Lien "Gérer les cookies" injecté dans le footer pour pouvoir
   revenir sur son choix à tout moment.
   -------------------------------------------------------------- */
(function () {
  var GTM_ID = 'GTM-WF8XLRSK';
  var STORE_KEY = 'ohana_consent';      // 'granted' | 'denied'
  var POLICY_URL = 'confidentialite.html';

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  /* 1) Consent Mode v2 — tout refusé tant que pas d'accord explicite */
  gtag('consent', 'default', {
    ad_storage: 'denied',
    analytics_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    functionality_storage: 'granted',
    security_storage: 'granted',
    wait_for_update: 500
  });

  /* 2) Chargement réel de GTM (déclenché uniquement après consentement) */
  var gtmLoaded = false;
  function loadGTM() {
    if (gtmLoaded) return;
    gtmLoaded = true;
    (function (w, d, s, l, i) {
      w[l] = w[l] || [];
      w[l].push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
      var f = d.getElementsByTagName(s)[0],
        j = d.createElement(s),
        dl = l != 'dataLayer' ? '&l=' + l : '';
      j.async = true;
      j.src = 'https://www.googletagmanager.com/gtm.js?id=' + i + dl;
      f.parentNode.insertBefore(j, f);
    })(window, document, 'script', 'dataLayer', GTM_ID);
  }

  function getStored() { try { return localStorage.getItem(STORE_KEY); } catch (e) { return null; } }
  function setStored(v) { try { localStorage.setItem(STORE_KEY, v); } catch (e) {} }

  function grant() {
    gtag('consent', 'update', {
      ad_storage: 'granted',
      analytics_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted'
    });
    window.dataLayer.push({ event: 'ohana_consent_granted' });
    loadGTM();
  }

  /* Visite suivante : si déjà accepté, on charge GTM tout de suite */
  if (getStored() === 'granted') grant();

  /* 3) Bandeau (styles auto-injectés, indépendants de la feuille principale) */
  function injectStyles() {
    if (document.getElementById('ohana-consent-style')) return;
    var css =
      '#ohana-consent{position:fixed;left:0;right:0;bottom:0;z-index:9999;' +
      'background:rgba(28,22,17,0.97);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);' +
      'border-top:1px solid rgba(233,169,130,0.35);box-shadow:0 -10px 34px rgba(0,0,0,0.28);' +
      'transform:translateY(110%);transition:transform .45s cubic-bezier(.2,.7,.2,1);}' +
      '#ohana-consent.is-visible{transform:translateY(0);}' +
      '#ohana-consent .ohc-inner{max-width:1100px;margin:0 auto;padding:18px 26px;display:flex;' +
      'align-items:center;gap:24px;flex-wrap:wrap;justify-content:space-between;}' +
      '#ohana-consent .ohc-text{color:#F1E9E0;font-family:Raleway,system-ui,-apple-system,sans-serif;' +
      'font-size:.92rem;line-height:1.55;flex:1 1 380px;margin:0;}' +
      '#ohana-consent .ohc-text a{color:#E9A982;text-decoration:underline;}' +
      '#ohana-consent .ohc-actions{display:flex;gap:12px;flex-shrink:0;}' +
      '#ohana-consent button{font-family:Raleway,system-ui,-apple-system,sans-serif;font-weight:600;' +
      'font-size:.9rem;padding:12px 28px;border-radius:999px;cursor:pointer;border:1px solid transparent;' +
      'transition:all .2s ease;-webkit-appearance:none;appearance:none;}' +
      '#ohana-consent .ohc-refuse{background:transparent;color:#F1E9E0;border-color:rgba(241,233,224,0.42);}' +
      '#ohana-consent .ohc-refuse:hover{border-color:#F1E9E0;background:rgba(255,255,255,0.05);}' +
      '#ohana-consent .ohc-accept{background:#B94A2F;color:#fff;}' +
      '#ohana-consent .ohc-accept:hover{background:#a23f28;}' +
      '@media(max-width:640px){#ohana-consent .ohc-inner{flex-direction:column;align-items:stretch;' +
      'gap:14px;padding:18px 18px 20px;}#ohana-consent .ohc-actions{justify-content:stretch;}' +
      '#ohana-consent button{flex:1;padding:13px 18px;}}';
    var st = document.createElement('style');
    st.id = 'ohana-consent-style';
    st.appendChild(document.createTextNode(css));
    document.head.appendChild(st);
  }

  var bannerEl = null;
  function removeBanner() {
    if (!bannerEl) return;
    bannerEl.classList.remove('is-visible');
    var el = bannerEl;
    setTimeout(function () { if (el && el.parentNode) el.parentNode.removeChild(el); }, 500);
    bannerEl = null;
  }

  function showBanner() {
    injectStyles();
    if (bannerEl) return;
    var bar = document.createElement('div');
    bar.id = 'ohana-consent';
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-live', 'polite');
    bar.setAttribute('aria-label', 'Consentement aux cookies');
    bar.innerHTML =
      '<div class="ohc-inner">' +
      '<p class="ohc-text">Nous utilisons des cookies de mesure d’audience (Google, Meta) pour comprendre la navigation ' +
      'et améliorer le site. Vous pouvez les accepter ou les refuser — votre choix n’affecte pas votre navigation. ' +
      '<a href="' + POLICY_URL + '">En savoir plus</a>.</p>' +
      '<div class="ohc-actions">' +
      '<button type="button" class="ohc-refuse">Refuser</button>' +
      '<button type="button" class="ohc-accept">Accepter</button>' +
      '</div></div>';
    document.body.appendChild(bar);
    bannerEl = bar;
    bar.querySelector('.ohc-accept').addEventListener('click', function () {
      setStored('granted'); grant(); removeBanner();
    });
    bar.querySelector('.ohc-refuse').addEventListener('click', function () {
      setStored('denied'); removeBanner();
    });
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { bar.classList.add('is-visible'); });
    });
  }

  /* 4) Lien "Gérer les cookies" dans le footer (retour sur le choix) */
  function addFooterLink() {
    var fl = document.querySelector('.footer-links');
    if (!fl || document.getElementById('ohana-cookie-link')) return;
    var a = document.createElement('a');
    a.id = 'ohana-cookie-link';
    a.href = '#';
    a.textContent = 'Gérer les cookies';
    a.addEventListener('click', function (e) { e.preventDefault(); showBanner(); });
    fl.appendChild(a);
  }

  function onReady() {
    addFooterLink();
    if (!getStored()) showBanner();   // bandeau seulement si aucun choix mémorisé
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onReady);
  } else {
    onReady();
  }

  /* API publique (ex : bouton "Gérer les cookies" ailleurs) */
  window.OhanaConsent = {
    reopen: showBanner,
    accept: function () { setStored('granted'); grant(); removeBanner(); },
    deny: function () { setStored('denied'); removeBanner(); },
    state: getStored
  };
})();
