/* ByOhana — Netlify Function : lead "aperçu offert" -> Notion
 *
 * Reçoit un POST JSON depuis le formulaire (index.html + lp-a/lp-b), via js/main.js
 * et les scripts inline des LP, EN PLUS de Formspree (gardé pour email/backup).
 * Crée une page dans la base Notion "Leads".
 *
 * Variables d'env Netlify (jamais dans le JS public, jamais commitées) :
 *   - NOTION_TOKEN        : secret de l'intégration interne (partagée avec la base par Benjamin)
 *   - NOTION_LEADS_DB_ID  : 1b358b45f0f54f15a9607bf396275e0b
 *
 * Node 18+ sur Netlify => fetch global, aucune dépendance.
 * Même origine que le site (byohana.fr) => pas de CORS nécessaire.
 */
'use strict';

var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function rt(value) {
  return { rich_text: [{ text: { content: String(value == null ? '' : value).slice(0, 2000) } }] };
}

// "Source page" est un select : Site / Landing A / Landing B.
// On normalise les libellés bruts des formulaires ("Landing A — aperçu offert", etc.).
function sourcePage(s) {
  s = String(s || '');
  if (/landing\s*a/i.test(s)) return 'Landing A';
  if (/landing\s*b/i.test(s)) return 'Landing B';
  return 'Site';
}

// "Lien du lieu" est de type url : on préfixe https:// si l'utilisateur a tapé "bonjour.com".
function normalizeUrl(v) {
  v = String(v || '').trim();
  if (!v) return '';
  if (!/^https?:\/\//i.test(v)) v = 'https://' + v;
  return v;
}

function toBool(v) {
  return v === true || v === 'oui' || v === 'on' || v === 1 || v === '1';
}

exports.handler = async function (event) {
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, body: '' };
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'method not allowed' }) };
  }

  var token = process.env.NOTION_TOKEN;
  var dbId = process.env.NOTION_LEADS_DB_ID;
  if (!token || !dbId) {
    console.error('Config manquante : NOTION_TOKEN ou NOTION_LEADS_DB_ID absent');
    return { statusCode: 500, body: JSON.stringify({ error: 'server not configured' }) };
  }

  var b;
  try { b = JSON.parse(event.body || '{}'); } catch (e) {
    return { statusCode: 400, body: JSON.stringify({ error: 'bad json' }) };
  }

  // Anti-spam minimal : email valide obligatoire (Formspree a son honeypot, pas ce POST direct).
  if (!b.email || !EMAIL_RE.test(String(b.email))) {
    return { statusCode: 422, body: JSON.stringify({ error: 'invalid email' }) };
  }

  var lien = normalizeUrl(b.lien_lieu);

  var properties = {
    'Prénom': { title: [{ text: { content: String(b.prenom || 'Inconnu').slice(0, 200) } }] },
    'Email': { email: String(b.email) },
    'Statut': { select: { name: 'Nouveau' } },
    'Type': { select: { name: b.type === 'Appel' ? 'Appel' : 'Aperçu' } },
    'Source page': { select: { name: sourcePage(b.source) } },
    'Consentement': { checkbox: toBool(b.consentement) },
    'Marketing OK': { checkbox: toBool(b.marketing) },
    'utm_source': rt(b.utm_source),
    'utm_medium': rt(b.utm_medium),
    'utm_campaign': rt(b.utm_campaign),
    'utm_term': rt(b.utm_term),
    'utm_content': rt(b.utm_content),
    'gclid': rt(b.gclid),
    'fbclid': rt(b.fbclid)
    // "Reçu le" : NE PAS écrire (auto). "Notes" : laissé vide (pas de source côté form).
  };
  if (lien) properties['Lien du lieu'] = { url: lien };

  var resp = await fetch('https://api.notion.com/v1/pages', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer ' + token,
      'Notion-Version': '2022-06-28',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ parent: { type: 'database_id', database_id: dbId }, properties: properties })
  });

  if (!resp.ok) {
    var detail = await resp.text();
    console.error('Notion error', resp.status, detail);
    return { statusCode: 502, body: JSON.stringify({ error: 'notion', status: resp.status }) };
  }
  return { statusCode: 200, body: JSON.stringify({ ok: true }) };
};
