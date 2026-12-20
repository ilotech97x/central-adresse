/* ILO Central · Réseau (20/12) : file de validation des annonces et de l'actu, registre des territoires, monétisation, réglages.
   Tout est décidé en SQL (commun/reseau.sql) : l'écran n'affiche et n'envoie que des ordres. Aucun JS en ligne, tout est préfixé rs. */
(() => {
  'use strict';
  const rsCfg = window.KAZ_CONFIG || {};
  const rsSb = window.supabase && rsCfg.url ? window.supabase.createClient(rsCfg.url, rsCfg.cle, { auth: { flowType: 'pkce', persistSession: true, detectSessionInUrl: false } }) : null;
  const rsE = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rsEl = id => document.getElementById(id);
  const RS = { onglet: 'valider', terr: 'MQ', statut: 'a_valider', tab: null, file: [], installe: true };
  const ONGLETS = [['valider', 'À valider'], ['actu', 'Actu'], ['territoires', 'Territoires'], ['monetisation', 'Monétisation'], ['reglages', 'Réglages']];
  const ACTIONS = [['valider', 'Valider'], ['refuser', 'Refuser'], ['corriger', 'Corriger'], ['epingler', 'Épingler'], ['expirer', 'Expirer'], ['vendu', 'Vendu']];

  function rsToast(m) { const t = rsEl('rsToast'); if (!t) return; t.textContent = m; t.hidden = false; clearTimeout(rsToast.h); rsToast.h = setTimeout(() => { t.hidden = true; }, 3500); }
  async function rsRpc(nom, args) {
    const { data, error } = await rsSb.rpc(nom, args || {});
    if (error) { const manque = error.code === 'PGRST202' || error.code === '42883' || /could not find the function/i.test(error.message || ''); const err = new Error(error.message); err.manque = manque; throw err; }
    return data;
  }
  const rsMsgInstalle = () => `<p class="rs-alerte">Base Réseau pas encore installée. Cet écran fonctionnera dès que le fichier « reseau.sql » aura été installé sur la base (accord d’Erwan nécessaire).</p>`;
  async function rsSafe(f) { try { return await f(); } catch (err) { if (err.manque) { RS.installe = false; rsEl('rsVue').innerHTML = rsMsgInstalle(); } else rsToast('Erreur : ' + err.message); return null; } }

  function rsTabs() {
    rsEl('rsTabs').innerHTML = ONGLETS.map(([k, n]) => `<button type="button" data-tab="${k}" class="${RS.onglet === k ? 'on' : ''}">${rsE(n)}</button>`).join('');
  }
  async function rsCharger() {
    const tab = await rsSafe(() => rsRpc('rs_tableau'));
    if (!tab) return false;
    RS.tab = tab; RS.installe = true; return true;
  }
  async function rsAfficher() {
    rsTabs();
    if (!(await rsCharger())) { rsEl('rsEtat').textContent = 'Base Réseau pas installée'; return; }
    rsEl('rsEtat').textContent = RS.tab.reglages?.arret_urgence === true ? 'ARRÊT D’URGENCE ACTIF' : '';
    const v = { valider: rsVueValider, actu: rsVueActu, territoires: rsVueTerritoires, monetisation: rsVueMonetisation, reglages: rsVueReglages }[RS.onglet];
    await v();
  }

  /* ---------- À valider ---------- */
  const rsFiltres = () => `<div class="rs-filtres"><select id="rsSelTerr" aria-label="Territoire">${RS.tab.territoires.map(t => `<option value="${rsE(t.code)}"${t.code === RS.terr ? ' selected' : ''}>${rsE(t.nom)}</option>`).join('')}</select>
    <select id="rsSelStatut" aria-label="Statut">${['a_valider', 'validee', 'epinglee', 'refusee', 'expiree', 'vendue'].map(s => `<option value="${s}"${s === RS.statut ? ' selected' : ''}>${rsE({ a_valider: 'à valider', validee: 'validées', epinglee: 'épinglées', refusee: 'refusées', expiree: 'expirées', vendue: 'vendues' }[s] || s)}</option>`).join('')}</select>
    <button type="button" class="rs-bouton" id="rsExpirer">Expirer les annonces périmées</button></div>`;
  const rsPastilles = c => { const l = Array.isArray(c?.problemes) ? c.problemes : null;
    if (l) return l.length ? l.map(p => `<span class="rs-pastille ${p.bloquant ? 'ko' : ''}">${rsE(String(p.code || p).replace(/_/g, ' '))}${p.detail ? ' : ' + rsE(p.detail) : ''}</span>`).join('') : '<span class="rs-pastille ok">contrôles OK</span>';
    return Object.entries(c || {}).map(([k, v]) => { const ok = v === true || v === 'ok'; return `<span class="rs-pastille ${ok ? 'ok' : 'ko'}">${rsE(k)} : ${rsE(typeof v === 'object' ? JSON.stringify(v) : v)}</span>`; }).join(''); };
  async function rsVueValider() {
    const f = await rsSafe(() => rsRpc('rs_file', { p_statut: RS.statut, p_territoire: RS.terr }));
    if (!f) return;
    RS.file = f;
    rsEl('rsVue').innerHTML = rsFiltres() + (f.length ? f.map(a => {
      const sc = a.score ?? null, cl = sc === null ? '' : sc >= 70 ? 'haut' : sc < 40 ? 'bas' : '';
      return `<article class="rs-carte" data-id="${rsE(a.id)}">
        ${/^https:\/\/[a-z0-9-]+\.supabase\.co\//.test(a.photos?.[0] || '') ? `<img class="rs-photo" src="${rsE(a.photos[0])}" alt="Photo de l’annonce" loading="lazy" referrerpolicy="no-referrer">` : `<div class="rs-photo rs-photo-ref">${a.photos?.length ? '📷 ' + a.photos.length + ' photo(s) reçue(s) sur WhatsApp' : 'Pas de photo'}</div>`}
        <div class="rs-corps"><b>${rsE(a.titre || '(sans titre)')}</b>
          <span>${a.prix != null ? rsE(a.prix) + ' ' + rsE(a.devise || '') : 'prix non indiqué'} · ${rsE(a.commune || 'commune ?')} · ${rsE(a.categorie || '')} ${rsE(a.etat || '')}</span>
          <span>Score <span class="rs-score ${cl}">${sc ?? '?'}</span> · source ${rsE(a.source)} · expire ${rsE((a.expire_le || '').slice(0, 10))}</span>
          <span>${rsPastilles(a.controles)}</span>
          ${a.motif_refus ? `<span class="rs-aide">Refus : ${rsE(a.motif_refus)}</span>` : ''}
          <div class="rs-actions">${ACTIONS.map(([k, n]) => `<button type="button" data-act="${k}">${n}</button>`).join('')}</div></div></article>`;
    }).join('') : '<p class="rs-vide">Rien à afficher pour ce filtre.</p>');
  }
  function rsFormCorriger(id) {
    const a = RS.file.find(x => x.id === id); if (!a) return;
    const carte = document.querySelector(`.rs-carte[data-id="${CSS.escape(id)}"] .rs-corps`);
    carte.insertAdjacentHTML('beforeend', `<form class="rs-corr" data-id="${rsE(id)}">
      <label class="rs-champ">Titre<input name="titre" value="${rsE(a.titre)}"></label>
      <label class="rs-champ">Prix<input name="prix" type="number" step="0.01" min="0" value="${rsE(a.prix ?? '')}"></label>
      <label class="rs-champ">Commune<input name="commune" value="${rsE(a.commune)}"></label>
      <label class="rs-champ">Catégorie<input name="categorie" value="${rsE(a.categorie)}"></label>
      <label class="rs-champ">État<input name="etat" value="${rsE(a.etat)}"></label>
      <button type="submit" class="rs-bouton">Enregistrer la correction</button></form>`);
  }
  async function rsDecider(id, act, corr) {
    let motif = null;
    if (act === 'refuser') { motif = (window.prompt('Motif du refus (obligatoire)') || '').trim(); if (!motif) return; }
    const r = await rsSafe(() => rsRpc('rs_decider', { p_id: id, p_action: act, p_corrections: corr || {}, p_motif: motif }));
    if (r !== null) { rsToast('Fait : ' + r); rsAfficher(); }
  }

  /* ---------- Actu ---------- */
  function rsVueActu() {
    const l = RS.tab.actus;
    rsEl('rsVue').innerHTML = l.length ? l.map(a => `<article class="rs-carte" data-id="${rsE(a.id)}"><div class="rs-corps">
      <b>${a.urgence ? '🚨 ' : ''}${rsE(a.titre)}</b><span>${rsE(a.resume || '')}</span>
      <span class="rs-aide">${rsE(a.territoire)} · ${rsE(a.source_nom || '')} ${a.lien ? `· <a href="${rsE(a.lien)}" target="_blank" rel="noopener noreferrer">source</a>` : ''}</span>
      <div class="rs-actions"><button type="button" data-actu="valider" data-act="valider">Valider</button><button type="button" data-actu="refuser" data-act="refuser">Refuser</button></div></div></article>`).join('')
      : '<p class="rs-vide">Aucune actualité à valider.</p>';
  }

  /* ---------- Territoires ---------- */
  function rsVueTerritoires() {
    rsEl('rsVue').innerHTML = `<table class="rs-tableau"><thead><tr><th>Territoire</th><th>Statut</th><th>Devise</th><th>Communes</th><th></th></tr></thead><tbody>${RS.tab.territoires.map(t =>
      `<tr><td><b>${rsE(t.nom)}</b> <span class="rs-aide">${rsE(t.code)}</span></td><td>${rsE(t.statut)}</td><td>${rsE(t.devise)}</td><td>${t.communes.length}</td>
       <td><button type="button" class="rs-bouton" data-terr="${rsE(t.code)}">Modifier</button></td></tr>`).join('')}</tbody></table><div id="rsEdit"></div>`;
  }
  function rsFormTerritoire(code) {
    const t = RS.tab.territoires.find(x => x.code === code); if (!t) return;
    const ch = (n, lib) => `<label class="rs-champ">${lib}<input name="${n}" type="url" value="${rsE(t[n] || '')}" placeholder="https://…"></label>`;
    rsEl('rsEdit').innerHTML = `<form id="rsFormTerr" data-code="${rsE(code)}"><h3>${rsE(t.nom)}</h3>
      ${ch('groupe_annonces_lien', 'Lien du groupe d’annonces')}${ch('chaine_annonces_lien', 'Lien de la chaîne d’annonces')}${ch('chaine_actu_lien', 'Lien de la chaîne Actu')}${ch('groupe_entraide_lien', 'Lien du groupe d’entraide')}
      <label class="rs-champ">Sources (une par ligne : nom | adresse | type)<textarea name="sources" rows="5">${rsE((t.sources || []).map(s => [s.nom, s.url, s.type].join(' | ')).join('\n'))}</textarea></label>
      <label class="rs-champ">Modérateurs (un par ligne, pseudo ou prénom, jamais de numéro)<textarea name="moderateurs" rows="3">${rsE((t.moderateurs || []).join('\n'))}</textarea></label>
      <label class="rs-champ">Statut<select name="statut">${['ferme', 'preparation', 'ouvert'].map(s => `<option${s === t.statut ? ' selected' : ''}>${s}</option>`).join('')}</select></label>
      <button type="submit" class="rs-bouton">Enregistrer</button></form>`;
  }

  /* ---------- Monétisation ---------- */
  function rsVueMonetisation() {
    const T = RS.tab;
    const sta = { brouillon: 'demande reçue', a_payer: 'à payer', payee: 'payée', annulee: 'annulée' };
    const sui = { brouillon: [['a_payer', 'À payer'], ['annulee', 'Annuler']], a_payer: [['payee', 'Payée'], ['annulee', 'Annuler']] };
    rsEl('rsVue').innerHTML = `<h3>Offres</h3><p class="rs-aide">Prix de lancement proposés : changez-les ici, ils s’affichent aussitôt dans Tropik. Aucun paiement n’est encaissé automatiquement. Une offre sans prix ne peut pas être active.</p>
      <table class="rs-tableau"><thead><tr><th>Offre</th><th>Prix et activation</th></tr></thead><tbody>${T.offres.map(o =>
        `<tr><td><b>${rsE(o.nom)}</b> <span class="rs-aide">(${rsE(o.cible || '')}${o.unite ? ', ' + rsE(o.unite) : ''})</span><br><span class="rs-aide">${rsE(o.description || '')}</span>${o.etiquette ? `<br><span class="rs-pastille ok">Étiquette « ${rsE(o.etiquette)} » en première ligne</span>` : ''}</td>
         <td><form class="rs-offre" data-code="${rsE(o.code)}"><input name="prix" type="number" step="0.01" min="0" max="100000" value="${o.prix == null ? '' : rsE(o.prix)}" placeholder="prix" aria-label="Prix de ${rsE(o.nom)}" required> ${rsE(o.devise)}
           <label><input type="checkbox" name="actif"${o.actif ? ' checked' : ''}> active</label> <button type="submit">Enregistrer</button></form></td></tr>`).join('')}</tbody></table>
      <h3>Demandes et commandes</h3><p class="rs-aide">Une « demande reçue » vient de Tropik : contactez la personne, puis passez-la « à payer », puis « payée » une fois encaissé hors de l’application.</p>
      ${T.commandes.length ? `<table class="rs-tableau" id="rsCommandes"><thead><tr><th>Offre</th><th>Client</th><th>Montant</th><th>Statut</th><th></th></tr></thead><tbody>${T.commandes.map(c =>
        `<tr data-id="${rsE(c.id)}"><td>${rsE(c.offre)}${c.texte_pub ? `<br><span class="rs-aide">${rsE(c.texte_pub)}</span>` : ''}</td><td>${rsE(c.client_nom || '')}<br><span class="rs-aide">${rsE(c.territoire || '')}</span></td>
         <td>${c.montant == null ? '' : rsE(c.montant) + ' ' + rsE(c.devise || '')}</td><td>${rsE(sta[c.statut] || c.statut)}</td>
         <td>${(sui[c.statut] || []).map(([k, n]) => `<button type="button" data-cmd="${k}" data-id="${rsE(c.id)}">${n}</button>`).join(' ')}</td></tr>`).join('')}</tbody></table>` : '<p class="rs-vide">Aucune demande.</p>'}
      <h3>Emplacements</h3>${T.emplacements.length ? `<table class="rs-tableau"><thead><tr><th>Nom</th><th>Type</th><th>Territoire</th><th>Capacité / jour</th></tr></thead><tbody>${T.emplacements.map(e =>
        `<tr><td>${rsE(e.nom)}</td><td>${rsE(e.type)}</td><td>${rsE(e.territoire)}</td><td>${rsE(e.capacite_jour ?? '')}</td></tr>`).join('')}</tbody></table>` : '<p class="rs-vide">Aucun emplacement défini.</p>'}`;
  }

  /* ---------- Réglages ---------- */
  function rsVueReglages() {
    const r = RS.tab.reglages || {}, urg = r.arret_urgence === true, auto = r.publication_auto === true;
    rsEl('rsVue').innerHTML = `<button type="button" class="rs-urgence ${urg ? 'actif' : ''}" id="rsUrgence">${urg ? 'ARRÊT D’URGENCE ACTIF : cliquer pour lever' : 'ARRÊT D’URGENCE'}</button>
      <p class="rs-aide">L’arrêt d’urgence bloque tout nouvel ajout et toute validation, et coupe la publication automatique.</p>
      <label class="rs-champ"><span><input type="checkbox" id="rsAuto" ${auto ? 'checked' : ''}${urg ? ' disabled' : ''}> Publication automatique (désactivée par défaut)</span></label>`;
  }

  /* ---------- événements ---------- */
  document.addEventListener('click', async ev => {
    const b = ev.target.closest('button'); if (!b || !document.querySelector('.reseau-page')?.contains(b)) return;
    if (b.dataset.tab) { RS.onglet = b.dataset.tab; return rsAfficher(); }
    if (b.dataset.cmd) { const r = await rsSafe(() => rsRpc('rs_commande_statut', { p_id: b.dataset.id, p_statut: b.dataset.cmd })); if (r !== null) { rsToast('Demande mise à jour'); rsAfficher(); } return; }
    if (b.id === 'rsExpirer') { const n = await rsSafe(() => rsRpc('rs_expirer')); if (n !== null) { rsToast(n + ' annonce(s) expirée(s)'); rsAfficher(); } return; }
    if (b.id === 'rsUrgence') {
      const urg = RS.tab.reglages?.arret_urgence === true;
      if (!urg && !window.confirm('Arrêter tout le réseau maintenant ?')) return;
      const r = await rsSafe(() => rsRpc('rs_arret_urgence', { p_actif: !urg })); if (r !== null) rsAfficher(); return;
    }
    if (b.dataset.terr) return rsFormTerritoire(b.dataset.terr);
    const carte = b.closest('.rs-carte'); if (!carte || !b.dataset.act) return;
    const id = carte.dataset.id;
    if (b.dataset.actu) { const r = await rsSafe(() => rsRpc('rs_actu_decider', { p_id: id, p_action: b.dataset.actu })); if (r !== null) rsAfficher(); return; }
    if (b.dataset.act === 'corriger') return rsFormCorriger(id);
    rsDecider(id, b.dataset.act);
  });
  document.addEventListener('change', async ev => {
    const t = ev.target;
    if (t.id === 'rsSelTerr') { RS.terr = t.value; rsVueValider(); }
    else if (t.id === 'rsSelStatut') { RS.statut = t.value; rsVueValider(); }
    else if (t.id === 'rsAuto') { const r = await rsSafe(() => rsRpc('rs_publication_auto', { p_actif: t.checked })); rsAfficher(); if (r === null) t.checked = !t.checked; }
  });
  document.addEventListener('submit', async ev => {
    const f = ev.target;
    if (f.classList.contains('rs-offre')) {
      ev.preventDefault(); const d = new FormData(f);
      const r = await rsSafe(() => rsRpc('rs_offre_maj', { p_code: f.dataset.code, p_prix: Number(d.get('prix')), p_actif: d.get('actif') === 'on' }));
      if (r !== null) { rsToast('Offre enregistrée'); rsAfficher(); } return;
    }
    if (f.classList.contains('rs-corr')) {
      ev.preventDefault(); const d = new FormData(f), c = {};
      ['titre', 'prix', 'commune', 'categorie', 'etat'].forEach(k => { const v = String(d.get(k) ?? '').trim(); if (v !== '' || k === 'prix') c[k] = v; });
      const r = await rsSafe(() => rsRpc('rs_decider', { p_id: f.dataset.id, p_action: 'corriger', p_corrections: c, p_motif: null }));
      if (r !== null) { rsToast('Correction enregistrée'); rsAfficher(); }
    } else if (f.id === 'rsFormTerr') {
      ev.preventDefault(); const d = new FormData(f), p = {};
      ['groupe_annonces_lien', 'chaine_annonces_lien', 'chaine_actu_lien', 'groupe_entraide_lien', 'statut'].forEach(k => { p[k] = String(d.get(k) || '').trim(); });
      p.sources = String(d.get('sources') || '').split('\n').map(l => l.split('|').map(x => x.trim())).filter(a => a[0] && a[1]).map(a => ({ nom: a[0], url: a[1], type: a[2] || '' }));
      p.moderateurs = String(d.get('moderateurs') || '').split('\n').map(x => x.trim()).filter(Boolean);
      const r = await rsSafe(() => rsRpc('rs_territoire_maj', { p_code: f.dataset.code, p: p }));
      if (r !== null) { rsToast('Territoire enregistré'); rsAfficher(); }
    }
  });

  // garde.js masque la page tant que le compte n'est pas administrateur ; on charge ensuite les données
  if (rsSb) rsSb.auth.getSession().then(({ data }) => { if (data?.session) rsAfficher(); });
})();
