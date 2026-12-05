/* ILO Central — « Flux » (05/12/2026) : Claude au centre, les sources de l'écosystème autour (applis, robots, Studio, assistant…), le fil des relevés
   en temps réel et l'analyse d'une page web (PageSpeed, gratuit, sans clé). Administrateur seulement. Base : commun/central.sql
   (central_sources_liste, central_releves_liste ; lecture seule). Chargé après pilotage.js : en partage la portée ; tout est dans une IIFE. */
window.FLUX = (() => {
  const FUSEAU = 'America/Martinique', AUTO_MS = 20000, RECENT_MS = 10 * 60000, SILENCE_MS = 7 * 864e5, LIMITE = 500, AFFICHES = 60;
  // nœuds toujours affichés, même sans relevé : [code, nom court, nom complet, codes de source acceptés]
  const FIXES = [
    ['moteur-google', 'Moteur Google', 'Moteur Google (prospection)', ['moteur-google']], ['ilotech-videos', 'Robot vidéos', 'Robot vidéos', ['ilotech-videos']],
    ['studio', 'Studio (PC)', 'Studio (PC)', ['studio']], ['assistant', 'Assistant', 'Assistant clients', ['assistant', 'assistant-clients']],
    ['whatsapp', 'WhatsApp', 'Chaîne WhatsApp', ['whatsapp', 'chaine-whatsapp']], ['google-business', 'Google Business', 'Google Business', ['google-business', 'gbp']],
    ['woolib', 'Woolib', 'Woolib', ['woolib', 'woulib']], ['sousou', 'Sousou', 'Sousou', ['sousou']], ['eventpass', 'EventPass', 'EventPass', ['eventpass', 'pass']],
    ['kaz', 'Kaz An Nou', 'Kaz An Nou', ['kaz', 'kaz-an-nou']], ['nexora', 'NEXORA', 'NEXORA', ['nexora']]];
  const TYPES = { journal: ['Journal', '#64748B'], stat: ['Chiffre', '#0E7490'], alerte: ['Alerte', '#B42318'], client: ['Client', '#1A7A4B'], suivi: ['Suivi', '#A15C00'] };
  const fluxCleGoogle = () => { try { return localStorage.getItem('fluxCleGoogle') || ''; } catch (e) { return ''; } };
  const ETAPES = { 1: '1er message', 2: '2e message', 3: '3e message' };
  let noeuds = [], releves = [], filtre = { source: '', type: '' }, minuteur = null, enCours = false, derniere = null, dernierEtat = null;

  const jourDe = d => new Date(d).toLocaleDateString('fr-CA', { timeZone: FUSEAU });
  const heure = d => fmt(d, { hour: '2-digit', minute: '2-digit' }, FUSEAU);
  const ilYa = d => {
    const s = Math.max(0, (Date.now() - new Date(d).getTime()) / 1000);
    if (s < 60) return 'à l’instant';
    if (s < 3600) return `il y a ${Math.floor(s / 60)} min`;
    if (s < 86400) return `il y a ${Math.floor(s / 3600)} h`;
    return `il y a ${Math.floor(s / 86400)} j`;
  };
  const absente = e => /42883|PGRST202|Could not find the function|does not exist/i.test((e?.code || '') + ' ' + (e?.message || ''));

  // ---------- phrases lisibles : clé + données → phrase ; clé inconnue : affichée telle quelle
  const nombre = (r, d) => { const n = r.valeur ?? d.nb ?? d.n ?? d.total ?? d.nombre; if (n == null) throw new Error('sans nombre'); return Number(n); };   // sans nombre : la clé brute est affichée (phrase)
  const etape = d => d.etape == null ? '' : (ETAPES[d.etape] || String(d.etape));
  const entre = (...l) => { const x = l.filter(Boolean); return x.length ? ` (${x.join(', ')})` : ''; };
  const pl = (n, un, plus) => `${nbFr(n)} ${n > 1 ? plus : un}`;
  const LIBELLES = {
    email_envoye: (r, d) => `Email envoyé à ${d.nom || 'un prospect'}${entre(d.marque, etape(d))}`,
    relance_envoyee: (r, d) => `Relance envoyée à ${d.nom || 'un prospect'}${entre(d.marque, etape(d))}`,
    reponse_recue: (r, d) => `Réponse reçue de ${d.nom || 'un prospect'}${entre(d.marque)}`,
    demande_site: (r, d) => `Nouvelle demande sur le site : ${d.type || 'devis'}${d.agence ? ' (agence ' + d.agence + ')' : ''}`,
    test_moteur: (r, d) => d.message || 'Test du moteur Google',
    stop_recu: (r, d) => `Demande d’arrêt (STOP) de ${d.nom || 'un prospect'}${entre(d.marque)}`,
    prospects_trouves: (r, d) => `${pl(nombre(r, d), 'prospect trouvé', 'prospects trouvés')}${entre(d.marque, d.ville)}`,
    bilan_prospection: (r, d) => `Bilan de prospection${entre(...Object.entries(d).filter(([, v]) => typeof v === 'number').slice(0, 3).map(([k, v]) => `${k.replace(/_/g, ' ')} : ${nbFr(v)}`))}`,
    video_publiee: (r, d) => `Vidéo publiée${d.titre ? ` : ${d.titre}` : ''}${entre(d.plateforme || d.reseau)}`,
    posts_programmes_passage: (r, d) => `${pl(nombre(r, d), 'publication programmée', 'publications programmées')} à ce passage`,
    posts_a_venir: (r, d) => `${pl(nombre(r, d), 'publication à venir', 'publications à venir')}`,
    reserve_contenus: (r, d) => `Réserve de contenus : ${pl(nombre(r, d), 'contenu prêt', 'contenus prêts')}`,
    commentaires_collectes: (r, d) => `${pl(nombre(r, d), 'commentaire collecté', 'commentaires collectés')}`,
    analyse_videos: (r, d) => `${pl(nombre(r, d), 'vidéo analysée', 'vidéos analysées')}`
  };
  const phrase = r => { const f = LIBELLES[r.cle]; try { return f ? f(r, r.donnees || {}) : r.cle; } catch (e) { return r.cle; } };

  // ---------- nœuds : fixes + sources inconnues de la liste ; état calculé depuis les sources et les relevés
  const construire = (sources, rel) => {
    const auj = jourDe(Date.now()), pris = new Set(), l = [];
    const dessus = (codes, appCodes) => sources.filter(s => codes.includes(s.code) || (s.app_code && appCodes.includes(s.app_code)));
    const defs = FIXES.map(([code, court, nom, codes]) => ({ code, court, nom, codes, fixe: true }));
    for (const s of sources) if (!FIXES.some(f => f[3].includes(s.code) || (s.app_code && f[3].includes(s.app_code)))) defs.push({ code: s.code, court: s.nom.length > 16 ? s.nom.slice(0, 15) + '…' : s.nom, nom: s.nom, codes: [s.code] });
    for (const d of defs) {
      const ss = dessus(d.codes, d.codes); ss.forEach(s => pris.add(s.code));
      const mes = rel.filter(r => ss.some(s => s.code === r.source));
      const dernier = [...ss.map(s => s.dernier_envoi), ...mes.map(r => r.cree_le)].filter(Boolean).sort().pop() || null;
      const jour = mes.filter(r => jourDe(r.cree_le) === auj);
      const actif = ss.some(s => s.actif);
      l.push({ ...d, existe: ss.length > 0, actif, dernier, aujourdhui: jour.length, alerte: jour.some(r => r.type === 'alerte'),
        vif: !!dernier && Date.now() - new Date(dernier).getTime() < RECENT_MS && actif,
        silencieux: !dernier || Date.now() - new Date(dernier).getTime() > SILENCE_MS || !actif, codesSource: ss.map(s => s.code) });
    }
    return l;
  };
  const statut = n => !n.existe ? 'en attente de branchement' : !n.actif ? 'en pause' : n.silencieux ? 'en attente de branchement' : `${ilYa(n.dernier)} · ${pl(n.aujourdhui, 'événement', 'événements')} aujourd’hui`;

  // ---------- dessin
  const L = 680, H = 480, CX = L / 2, CY = H / 2, RX = 270, RY = 175;
  const pos = (i, n) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [Math.round(CX + RX * Math.cos(a)), Math.round(CY + RY * Math.sin(a))]; };
  const graphe = () => {
    const n = noeuds.length;
    const liens = noeuds.map((x, i) => { const [px, py] = pos(i, n);
      return `<line class="flux-lien${x.vif ? ' vif' : ''}${x.alerte ? ' alerte' : ''}${x.silencieux ? ' mort' : ''}" data-lien="${esc(x.code)}" x1="${CX}" y1="${CY}" x2="${px}" y2="${py}"/>${
        x.vif ? `<circle class="flux-point${x.alerte ? ' alerte' : ''}" data-point="${esc(x.code)}" cx="${CX}" cy="${CY}" r="5" style="--dx:${px - CX}px;--dy:${py - CY}px"/>` : ''}`; }).join('');
    const bulles = noeuds.map((x, i) => { const [px, py] = pos(i, n);
      return `<g class="flux-noeud${x.silencieux ? ' mort' : ''}${x.alerte ? ' alerte' : ''}${filtre.source === x.code ? ' choisi' : ''}" data-noeud="${esc(x.code)}" role="button" tabindex="0" aria-pressed="${filtre.source === x.code}" aria-label="${esc(x.nom + ' : ' + statut(x))}">
        <title>${esc(x.nom + ' : ' + statut(x))}</title><circle cx="${px}" cy="${py}" r="27"/><text class="flux-n" x="${px}" y="${py + 6}" text-anchor="middle">${x.silencieux ? '–' : nbFr(x.aujourdhui)}</text>
        <text class="flux-nom" x="${px}" y="${py + 46}" text-anchor="middle">${esc(x.court)}</text>
        <text class="flux-sous" x="${px}" y="${py + 60}" text-anchor="middle">${esc(x.silencieux ? 'en attente' : ilYa(x.dernier))}</text></g>`; }).join('');
    return `<svg class="flux-svg" id="fluxSvg" viewBox="0 0 ${L} ${H}" role="group" aria-label="Schéma : Claude au centre, les sources de l’écosystème autour">${liens}
      <g class="flux-centre" data-noeud="" role="button" tabindex="0" aria-label="Claude : tout afficher"><circle cx="${CX}" cy="${CY}" r="46"/><text x="${CX}" y="${CY + 6}" text-anchor="middle">Claude</text></g>${bulles}</svg>`;
  };
  const puces = () => `<div class="flux-puces" id="fluxPuces" role="group" aria-label="Sources"><button type="button" class="flux-puce" data-noeud="" aria-pressed="${filtre.source === ''}">Toutes les sources</button>
    ${noeuds.map(x => `<button type="button" class="flux-puce${x.silencieux ? ' mort' : ''}${x.alerte ? ' alerte' : ''}" data-noeud="${esc(x.code)}" aria-pressed="${filtre.source === x.code}"><b>${esc(x.nom)}</b><small>${esc(statut(x))}</small></button>`).join('')}</div>`;
  const compteurs = () => {
    const auj = jourDe(Date.now()), j = releves.filter(r => jourDe(r.cree_le) === auj), c = k => j.filter(r => r.cle === k).length;
    const kp = (t, v, s, ton = '') => `<div class="ctl-kpi ${ton}"><span>${t}</span><b>${nbFr(v)}</b><small>${s}</small></div>`;
    const al = j.filter(r => r.type === 'alerte').length;
    return `<div class="ctl-kpis flux-kpis" id="fluxKpis">${kp('Emails envoyés', c('email_envoye') + c('relance_envoyee'), 'aujourd’hui, relances comprises')}${kp('Réponses', c('reponse_recue'), 'reçues aujourd’hui')}
      ${kp('Alertes', al, 'aujourd’hui', al ? 'att' : '')}${kp('Vidéos publiées', c('video_publiee'), 'aujourd’hui')}</div>`;
  };
  const filtresType = () => `<div class="puces" id="fluxTypes" role="group" aria-label="Type">${[['', 'Tout'], ...Object.entries(TYPES).map(([k, t]) => [k, t[0]])].map(([k, t]) => `<button type="button" data-type="${k}" aria-pressed="${filtre.type === k}">${t}</button>`).join('')}</div>`;
  const fil = () => {
    const nom = Object.fromEntries(noeuds.flatMap(x => x.codesSource.map(c => [c, x.court])));
    const l = releves.filter(r => (!filtre.source || noeuds.find(x => x.code === filtre.source)?.codesSource.includes(r.source)) && (!filtre.type || r.type === filtre.type)).slice(0, AFFICHES);
    if (!l.length) return '<div class="vide-etat"><h3>Rien à afficher pour l’instant</h3><p class="muted">Aucun relevé ne correspond. Les robots et les applis écrivent ici dès qu’ils sont branchés.</p></div>';
    return `<ul class="flux-liste">${l.map(r => { const t = TYPES[r.type] || [r.type, '#64748B'];
      return `<li class="flux-ligne" data-type="${esc(r.type)}"><time datetime="${esc(r.cree_le)}">${esc(heure(r.cree_le))}</time><span class="flux-pastille" style="background:${t[1]}" title="${esc(t[0])}"></span>
        <span class="flux-texte"><b>${esc(phrase(r))}</b><small>${esc(nom[r.source] || r.source)} · ${esc(t[0])}</small></span></li>`; }).join('')}</ul>`;
  };
  const majEcran = () => {
    const g = $('#fluxGraphe'); if (g) g.innerHTML = graphe();
    const p = $('#fluxPuces'); if (p) p.outerHTML = puces();
    const k = $('#fluxKpis'); if (k) k.outerHTML = compteurs();
    const t = $('#fluxTypes'); if (t) t.outerHTML = filtresType();
    const f = $('#fluxFil'); if (f) f.innerHTML = fil();
    const c = $('#fluxCompte'); if (c) c.textContent = `mis à jour à ${heure(derniere)} · toutes les 20 s`;
  };
  const charger = async () => {
    const [s, r] = await Promise.all([q(sb.rpc('central_sources_liste')), q(sb.rpc('central_releves_liste', { p_source: null, p_type: null, p_limite: LIMITE }))]);
    releves = r || []; noeuds = construire(s || [], releves); derniere = Date.now();
  };
  const actualiser = async (silence) => {
    if (enCours || !$('#fluxFil')) return; enCours = true;
    try { await charger(); majEcran(); } catch (e) { if (!silence) toast(erreur(e), true); } finally { enCours = false; }
  };
  const armer = () => {
    clearInterval(minuteur);
    minuteur = setInterval(() => { if (!$('#fluxFil') || !location.hash.startsWith('#/flux')) return clearInterval(minuteur); if (!document.hidden) actualiser(true); }, AUTO_MS);
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && $('#fluxFil') && location.hash.startsWith('#/flux')) actualiser(true); });

  // ---------- analyse d'une page web (PageSpeed Insights : gratuit, sans clé)
  const CATS = [['performance', 'Vitesse'], ['seo', 'Référencement'], ['accessibility', 'Accessibilité'], ['best-practices', 'Bonnes pratiques']];
  const court = (t, n = 150) => { const s = String(t || '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/`/g, '').replace(/\s+/g, ' ').trim(), p = s.split(/(?<=[.!?])\s/)[0] || s; return (p.length > n ? p.slice(0, n - 1) + '…' : p); };
  const ton = s => s >= 90 ? 'ok' : s >= 50 ? 'att' : 'ko';
  const urlPropre = v => { let u = String(v || '').trim(); if (!u) return null; if (!/^https?:\/\//i.test(u)) u = 'https://' + u; try { const x = new URL(u); return /\./.test(x.hostname) ? x.href : null; } catch (e) { return null; } };
  const resultat = j => {
    const lr = j.lighthouseResult; if (!lr?.categories) throw new Error('Réponse inattendue du service d’analyse.');
    const cercles = CATS.map(([k, t]) => { const s = Math.round((lr.categories[k]?.score ?? 0) * 100);
      return `<div class="flux-score ${ton(s)}" data-cat="${k}"><span class="flux-cercle" style="--p:${s}"><b>${s}</b></span><small>${t}</small></div>`; }).join('');
    const poids = {}; CATS.forEach(([k]) => (lr.categories[k]?.auditRefs || []).forEach(a => { poids[a.id] = Math.max(poids[a.id] || 0, a.weight || 0); }));
    const pbs = Object.values(lr.audits || {}).filter(a => typeof a.score === 'number' && a.score < 0.9 && a.scoreDisplayMode !== 'informative' && a.scoreDisplayMode !== 'notApplicable')
      .sort((a, b) => (1 - b.score) * (poids[b.id] || 0.5) - (1 - a.score) * (poids[a.id] || 0.5)).slice(0, 5);
    return `<div class="flux-scores" id="fluxScores">${cercles}</div><h3 class="flux-h3">À améliorer en priorité</h3>${pbs.length ? `<ol class="flux-pbs" id="fluxPbs">${pbs.map(a => `<li><b>${esc(a.title)}</b><small>${esc(court(a.description))}</small></li>`).join('')}</ol>`
      : '<p class="muted">Aucun problème important : tous les points contrôlés sont bons.</p>'}`;
  };
  const analyser = async v => {
    const sortie = $('#fluxAnalyseSortie'), bouton = $('#fluxAnalyser'), u = urlPropre(v);
    if (!u) { sortie.innerHTML = '<p class="erreur-c" role="alert">Adresse invalide. Exemple : ilo-tech.com ou https://ilo-tech.com</p>'; return; }
    bouton.disabled = true; sortie.innerHTML = '<p class="muted" aria-busy="true">Analyse en cours… cela prend 15 à 30 secondes.</p>';
    try {
      const api = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=' + encodeURIComponent(u) + '&strategy=mobile&locale=fr' + CATS.map(([k]) => '&category=' + k).join('') + (fluxCleGoogle() ? '&key=' + encodeURIComponent(fluxCleGoogle()) : '');
      const r = await fetch(api), j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(r.status === 429 ? (fluxCleGoogle() ? 'Trop d’analyses pour le moment (quota de votre clé atteint). Réessayez demain.' : 'Le quota gratuit partagé de Google est atteint. Collez votre clé Google gratuite ci-dessous (« Clé Google »), puis relancez.') : r.status === 400 ? 'Cette page est introuvable ou refuse l’analyse. Vérifiez l’adresse.' : (j.error?.message ? 'Le service d’analyse a répondu : ' + String(j.error.message).slice(0, 160) : 'Le service d’analyse ne répond pas (code ' + r.status + ').'));
      sortie.innerHTML = `<p class="petit muted">Résultat pour ${esc(u)} (affichage téléphone)</p>${resultat(j)}`;
    } catch (e) {
      sortie.innerHTML = `<p class="erreur-c" role="alert">${esc(e instanceof TypeError ? 'Connexion impossible au service d’analyse. Vérifiez votre réseau.' : e.message)}</p>`;
    } finally { bouton.disabled = false; }
  };

  APP.pages.flux = async () => {
    if (!garde('flux')) return;
    attente();
    try { await charger(); }
    catch (e) { return vue(page('Flux', `<div class="vide-etat"><h3>Impossible de charger le flux</h3><p class="muted">${esc(absente(e) ? 'Les relevés ne sont pas encore installés dans la base.' : erreur(e))}</p><button type="button" class="btn btn-p" id="fluxReessayer">Réessayer</button></div>`)); }
    vue(page('Flux', `<p class="muted flux-intro">Tout ce qui arrive dans l’écosystème, en direct : Claude au centre, les applis et les robots autour. Cliquez sur une source pour ne voir que son fil.</p>
      ${compteurs()}
      <div class="flux-zone"><section class="ctl-carte flux-carte"><h2>Les sources</h2><div id="fluxGraphe" class="flux-graphe">${graphe()}</div>${puces()}</section>
      <section class="ctl-carte flux-carte flux-filcarte"><div class="act-haut"><h2>Fil en direct</h2><span class="petit muted" id="fluxCompte"></span></div>${filtresType()}<div id="fluxFil">${fil()}</div></section></div>
      <section class="ctl-carte flux-carte" id="fluxAnalyse"><h2>Analyser une page web</h2><p class="muted petit">Vitesse, référencement, accessibilité et bonnes pratiques d’une page, mesurés par Google (gratuit).</p>
        <form class="flux-form" id="fluxForm" novalidate><input class="champ" id="fluxUrl" aria-label="Adresse de la page" type="text" inputmode="url" placeholder="ilo-tech.com" autocomplete="off">
          <button type="submit" class="btn btn-p" id="fluxAnalyser">Analyser</button><button type="button" class="btn btn-s" id="fluxIlo">Analyser ilo-tech.com</button></form>
        <details class="petit"><summary>Clé Google gratuite (si le quota est atteint)</summary><p class="muted petit">console.cloud.google.com › API et services › activer « PageSpeed Insights API » › Identifiants › Créer une clé API (gratuit). Collez-la ici : elle reste sur cet appareil.</p>
          <input class="champ" id="fluxCle" type="password" autocomplete="off" aria-label="Clé Google PageSpeed" value="${esc(fluxCleGoogle())}"></details>
        <div id="fluxAnalyseSortie" aria-live="polite"></div></section>`));
    $('#fluxCle')?.addEventListener('change', e => { try { localStorage.setItem('fluxCleGoogle', e.target.value.trim()); } catch (er) {} toast('Clé enregistrée sur cet appareil.'); });
    majEcran(); nav(); armer();
    const choisir = (src, type) => { if (src !== undefined) filtre.source = src === filtre.source ? '' : src; if (type !== undefined) filtre.type = type; majEcran(); };
    $('#app').onclick = e => {
      const t = e.target;
      if (t.closest('#fluxReessayer')) return rendre();
      if (t.closest('#fluxIlo')) { $('#fluxUrl').value = 'ilo-tech.com'; return analyser('ilo-tech.com'); }
      const n = t.closest('[data-noeud]'); if (n) return choisir(n.dataset.noeud);
      const b = t.closest('#fluxTypes [data-type]'); if (b) choisir(undefined, b.dataset.type);
    };
    $('#app').onkeydown = e => { const n = e.target.closest?.('g[data-noeud]'); if (n && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); filtre.source = n.dataset.noeud === filtre.source ? '' : n.dataset.noeud; majEcran(); } };
    $('#app').onsubmit = e => { if (e.target.id !== 'fluxForm') return; e.preventDefault(); analyser($('#fluxUrl').value); };
  };
  return {};
})();
