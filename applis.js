/* ILO Central — « Mes applis » (29/11/2026) : une page par appli (#/appli/<code>), les tuiles du tableau de bord, la décision sur sa propre demande.
   Base : commun/central_applis.sql (central_appli, central_applis_resume, central_file, central_decider_propre, central_woulib_regler). Tout est calculé en SQL ;
   ici on affiche. Cachée tant que central_applis_version() manque en base (APPLIS.dispo). Chargé après pilotage.js et central.js : en partage la portée
   (page, carte, courbe, esc, nbFr, cartePartenaire…) ; tout le code neuf est dans cette IIFE. Composants communs : UI (commun/composants.js). */
window.APPLIS = (() => {
  'use strict';
  // code (celui de la mesure d'audience), nom, adresse de l'appli
  const LISTE = [['woolib', 'Woolib', 'https://woolib.ilo-tech.com/'], ['eventpass', 'EventPass', 'https://ilo-tech.com/pass/'], ['kaz', 'Kaz An Nou', 'https://immo.ilo-tech.com/'], ['sousou', 'Sousou', 'https://sousou.ilo-tech.com/'],
    ['nexora', 'NEXORA', 'https://ilo-tech.com/nexora/'], ['emploi', 'Travay', 'https://ilo-tech.com/emploi/'], ['tropik', 'Tropik', 'https://ilo-tech.com/tropik/'], ['lakaynou', 'La Kay Nou', 'https://ilo-tech.com/lakaynou/'], ['annouparis', 'An Nou Paris', 'https://ilo-tech.com/annouparis/'], ['site', 'Site IloTech', 'https://ilo-tech.com/']];
  const UNIVERS_APPLI = { food: 'woolib', move: 'woolib', express: 'woolib', events: 'eventpass', experiences: 'eventpass', living: 'kaz', services: 'kaz', tropik: 'tropik' };
  const MODULES_W = [['maison', 'Plats maison'], ['restaurants', 'Restaurants'], ['courses', 'Courses'], ['commerce', 'Commerce'], ['colis', 'Colis'], ['mobility', 'Trajets']];
  const ETAT_APPLI = { en_ligne: ['ok', 'En ligne'], en_test: ['att', 'En test'], en_projet: ['gris', 'En projet'], en_pause: ['ko', 'En pause'] };
  const ST_UNIVERS = { actif: ['ok', 'Actif'], bientot: ['att', 'Bientôt'], externe: ['info', 'Appli externe'], masque: ['gris', 'Masqué'] };
  const INSTALLER_APPLIS = '<div class="bandeau att"><span><b>« Mes applis » n’est pas encore installé.</b> La base doit recevoir <b>sites\\commun\\central_applis.sql</b>, puis rechargez la page.</span></div>';
  let dispo = false;
  const comptes = {};   // code d'appli -> à valider + signalements (pastille du menu), rempli par les tuiles

  const sonder = async () => {
    try { dispo = Number(await q(sb.rpc('central_applis_version'))) >= 1; } catch (e) { dispo = false; }
    return dispo;
  };
  const visible = code => estAdmin() || mesModerations.some(u => UNIVERS_APPLI[u] === code);
  const menu = () => dispo ? LISTE.filter(([c]) => visible(c)).map(([c, nom]) => ['#/appli/' + c, '', nom, comptes[c] || 0]) : [];

  // ------------------------------------------------------------ tuiles du tableau de bord : une par appli, le chiffre du jour
  const tuiles = res => {
    if (!res?.applis?.length) return '';
    for (const a of res.applis) comptes[a.code] = Number(a.a_valider || 0) + Number(a.signalements || 0);
    setTimeout(nav, 0);
    const lien = x => x[1] ? `<a class="btn btn-s" href="${esc(x[1])}">${esc(x[0])}</a>` : '';
    return carte('Mes applis', `<div class="ap-grille" id="apTuiles">${res.applis.map(a => `<a class="ap-tuile" href="#/appli/${esc(a.code)}" data-appli="${esc(a.code)}">
        <span class="ap-nom">${esc(a.nom)}</span>
        <b class="ap-n">${a.jour == null ? '—' : nbFr(a.jour)}</b>
        <small>${a.jour == null ? (res.admin ? 'pas encore installé' : 'votre file') : 'aujourd’hui · ' + esc((a.libelle || '').toLowerCase())}</small>
        <span class="ap-pastilles">${a.a_valider ? `<span class="tag att">${nbFr(a.a_valider)} à valider</span>` : ''}${a.signalements ? `<span class="tag ko">${nbFr(a.signalements)} signalement${a.signalements > 1 ? 's' : ''}</span>` : ''}</span></a>`).join('')}</div>`, 'ap-tuiles');
  };

  // ------------------------------------------------------------ décider de SA PROPRE demande : le propriétaire seulement, confirmation, journal
  const deciderPropre = async (fo, decision, motif, apres) => {
    const valider = decision === 'valider', nom = fo.closest('article')?.querySelector('.ctl-part-t b')?.textContent || 'cette demande';
    const oui = await UI.confirmer(valider ? `Vous allez valider VOTRE PROPRE demande : « ${nom} ». Cette décision est inscrite au journal de l’administration.`
      : `Vous allez refuser VOTRE PROPRE demande : « ${nom} » (motif : ${motif}). Cette décision est inscrite au journal de l’administration.`,
      { titre: 'Votre propre demande', oui: valider ? 'Valider ma demande' : 'Refuser ma demande', non: 'Annuler', danger: !valider });
    if (!oui) return;
    fo.querySelectorAll('button').forEach(b => { b.disabled = true; });
    try {
      await q(sb.rpc('central_decider_propre', { p_type: fo.dataset.type, p_cible: fo.dataset.id, p_decision: decision, p_motif: motif || null, p_confirmation: true }));
      toast(valider ? 'Votre demande est validée (inscrite au journal).' : 'Votre demande est refusée (inscrite au journal).'); apres();
    } catch (err) { toast(erreur(err), true); fo.querySelectorAll('button').forEach(b => { b.disabled = false; }); }
  };

  // ------------------------------------------------------------ la page d'une appli
  const kpi = (titre, v, s) => `<div class="ctl-kpi"><span>${esc(titre)}</span><b>${v}</b><small>${s}</small></div>`;
  const chiffre = (c, jours) => !c.installe ? kpi(c.libelle, '—', 'pas encore installé')
    : c.genre === 'stock' ? kpi(c.libelle, nbFr(c.total), 'en ce moment') : kpi(c.libelle, nbFr(c.periode), `${jours} jours · aujourd’hui : ${nbFr(c.jour)}`);
  const ligneSignal = x => `<div class="ctl-ligne"><span><b>${esc(MOTIFS[x.motif] || x.motif)}</b><small>${esc(x.univers)} · ${esc(x.objet_type)} · ${ilYa(x.created_at)}${x.details ? ' · ' + esc(x.details) : ''}</small></span>
    <a class="btn btn-s" href="#/moderation">Traiter</a></div>`;
  const reglagesWoolib = w => {
    if (!w?.installe) return UI.vide('Pas encore installé', 'Le mode lancement de Woolib (woolib/lancement.sql) n’est pas dans la base : les interrupteurs apparaîtront après son installation.');
    return `<form class="f ap-regl" id="apWoolib"><p class="muted petit">Ce qui est ouvert aux clients de Woolib. Chaque changement est inscrit au journal de l’administration.</p>
      <div class="ap-cases">${MODULES_W.map(([k, t]) => `<label class="ap-case"><input type="checkbox" name="${k}" ${w[k] ? 'checked' : ''}> <span><b>${esc(t)}</b>
        <small>${w[k] ? 'Ouvert' : 'Fermé'}${!w[k] && w.interets?.[k] ? ` · ${nbFr(w.interets[k])} personne${w.interets[k] > 1 ? 's attendent' : ' attend'} l’ouverture` : ''}</small></span></label>`).join('')}</div>
      <div class="actions"><button class="btn btn-p" id="apEnregistrer">Enregistrer</button><a class="btn" href="https://woolib.ilo-tech.com/#/lancement">Lancement et livreurs (dans Woolib)</a></div></form>`;
  };
  const reglagesEtat = rg => `${rg.applications?.length ? `<div class="ctl-liste">${rg.applications.map(a => { const e = ETAT_APPLI[a.etat] || ['gris', a.etat];
      return `<div class="ctl-ligne"><span><b>${esc(a.nom)}</b></span><span><span class="tag ${e[0]}">${esc(e[1])}</span>${a.adresse ? ` <a class="btn btn-s" href="${esc(a.adresse)}" target="_blank" rel="noopener">Ouvrir</a>` : ''}</span></div>`; }).join('')}</div>` : ''}
    ${rg.univers?.length ? `<div class="ctl-liste">${rg.univers.map(u => { const e = ST_UNIVERS[u.statut] || ['gris', u.statut];
      return `<div class="ctl-ligne"><span><b>${esc(u.nom)}</b><small>univers « ${esc(u.code)} »</small></span><span class="tag ${e[0]}">${esc(e[1])}</span></div>`; }).join('')}</div>` : ''}
    ${!rg.applications?.length && !rg.univers?.length ? '<p class="muted">Rien à régler ici pour le moment.</p>' : ''}
    <p class="petit"><a href="#/applications">Applications et modérateurs</a> · <a href="#/territoires">Territoires</a> · <a href="#/configuration">Configuration</a></p>`;

  APP.pages.appli = async (code) => {
    if (!garde('appli')) return;
    const def = LISTE.find(x => x[0] === code);
    if (!def) return vue(page('Mes applis', UI.vide('Appli inconnue', 'Choisissez une appli dans le menu.', { texte: 'Tableau de bord', lien: '#/' })));
    if (!dispo) return vue(page(def[1], INSTALLER_APPLIS));
    if (!visible(code)) return vue(page(def[1], UI.vide('Réservé à l’administration', 'Un modérateur ne voit que les applis de son univers.', { texte: 'Tableau de bord', lien: '#/' })));
    attente();
    const jours = Number(param().jours) || 30;
    let r;
    try { r = await q(sb.rpc('central_appli', { p_code: code, p_jours: jours })); }
    catch (err) { return vue(page(def[1], UI.erreur('Impossible de charger cette appli.'))); }
    const admin = r.portee === 'admin', aValider = r.a_valider || [];
    majCompteurs({ partenaires: aValider.length });
    comptes[code] = aValider.length + (r.signalements || []).length;
    const haut = `<a class="btn btn-s" href="${esc(def[2])}" target="_blank" rel="noopener">Ouvrir ${esc(def[1])}</a>`;
    const aud = r.audience?.installe ? kpi('Visites', nbFr(r.audience.vues), `${jours} jours · aujourd’hui : ${nbFr(r.audience.vues_jour)} · ${nbFr(r.audience.clics)} clics`) : kpi('Visites', '—', 'pas encore installé');
    const preuves = r.preuves ? carte('Preuves de service', r.preuves.installe
      ? `<p><b>${nbFr(r.preuves.contestees)}</b> contestée${r.preuves.contestees > 1 ? 's' : ''} · ${nbFr(r.preuves.a_confirmer)} en attente de confirmation du client.</p><p class="petit muted">Photo, position et échange avec le client : écran à venir.</p>`
      : '<p class="muted">Pas encore installé (woolib/preuves.sql).</p>') : '';
    vue(page(def[1], `${admin ? `<div class="ctl-kpis" id="apChiffres">${aud}${r.chiffres.map(c => chiffre(c, jours)).join('')}</div>
      <div class="courbes" id="apCourbes">${courbe(r.serie, 'vues', 'Visites par jour', nbFr, '#0E7490')}${r.titre_courbe ? courbe(r.serie, 'activite', r.titre_courbe + ' par jour', nbFr, '#0E7490') : ''}</div>` : '<p class="muted">Vous voyez ici seulement la file et les signalements de votre univers.</p>'}
      ${carte(`À valider · ${aValider.length}`, aValider.length ? `<div class="ctl-file" id="apFile">${aValider.map(cartePartenaire).join('')}</div>` : UI.vide('Rien à valider', `Les nouvelles demandes de ${def[1]} apparaîtront ici.`), 'ap-valider')}
      ${r.signalements.length || ['woolib', 'eventpass', 'kaz', 'nexora'].includes(code) ? carte(`Signalements · ${r.signalements.length}`, r.signalements.length ? `<div class="ctl-liste" id="apSignal">${r.signalements.map(ligneSignal).join('')}</div>` : '<p class="muted">Aucun signalement ouvert.</p>') : ''}
      ${preuves}
      ${admin ? carte('Réglages', code === 'woolib' ? reglagesWoolib(r.reglages?.woolib) + reglagesEtat(r.reglages || {}) : reglagesEtat(r.reglages || {}), 'ap-reglages') : ''}`,
      `<div class="ctl-droite">${admin ? periodes(jours, '#/appli/' + code) : ''}${haut}</div>`));
    if (admin) brancherCourbes();
    $('#app').onsubmit = async e => {
      const fo = e.target.closest('form.ctl-decision, #apWoolib'); if (!fo) return;
      e.preventDefault();
      if (fo.id === 'apWoolib') {
        const modules = Object.fromEntries(MODULES_W.map(([k]) => [k, fo.elements[k].checked])), avant = r.reglages.woolib;
        const fermes = MODULES_W.filter(([k]) => avant[k] && !modules[k]).map(([, t]) => t);
        if (!MODULES_W.some(([k]) => avant[k] !== modules[k])) return toast('Rien n’a changé.');
        if (fermes.length && !await UI.confirmer(`Fermer ${fermes.join(', ')} ? Les clients de Woolib ne pourront plus l’utiliser tout de suite.`, { titre: 'Fermer un module', oui: 'Fermer', non: 'Garder ouvert', danger: true })) return;
        fo.querySelectorAll('button').forEach(b => { b.disabled = true; });
        try { await q(sb.rpc('central_woulib_regler', { p_modules: modules })); toast('Réglages de Woolib enregistrés (inscrits au journal).'); APP.pages.appli(code); }
        catch (err) { toast(erreur(err), true); fo.querySelectorAll('button').forEach(b => { b.disabled = false; }); }
        return;
      }
      const decision = e.submitter?.value || 'valider', motif = fo.motif.value.trim();
      if (decision === 'refuser' && motif.length < 5) { fo.motif.setAttribute('aria-invalid', 'true'); fo.motif.focus(); return toast('Écrivez le motif du refus : il est envoyé au pro.', true); }
      if (fo.dataset.propre) return deciderPropre(fo, decision, motif, () => APP.pages.appli(code));
      fo.querySelectorAll('button').forEach(b => { b.disabled = true; });
      try { await q(sb.rpc('decider_partenaire', { type_p: fo.dataset.type, cible: fo.dataset.id, decision, motif: motif || null })); toast(decision === 'valider' ? 'Validé : le pro est prévenu.' : 'Refusé : le motif est envoyé au pro.'); APP.pages.appli(code); }
      catch (err) { toast(erreur(err), true); fo.querySelectorAll('button').forEach(b => { b.disabled = false; }); }
    };
  };

  return { get dispo() { return dispo; }, sonder, menu, tuiles, deciderPropre };
})();
