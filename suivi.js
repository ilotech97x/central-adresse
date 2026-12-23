/* ILO Central — suivi quotidien (22/12/2026) : Ma journée, Appels, Agenda, Affaires, Rechercher. Base : commun/central_suivi.sql.
   Les devis, factures, dépenses et la trésorerie restent dans « Devis et factures » (gestion/) : ici on les résume et on y mène.
   Chargé après clients.js : en partage la portée (page, carte, esc, nbFr, eurC, jourCourt, ilYa, garde, UI…). Aucun calcul d'argent ici : tout vient de la base. */
window.SUIVI = (() => {
  'use strict';
  let dispo = false;
  const GESTION = './gestion/';
  const GENRES = { tache: ['gris', 'À faire'], appel: ['att', 'Appel'], rdv: ['info', 'Rendez-vous'], intervention: ['ok', 'Intervention'] };
  const ETAPES = [['a_qualifier', 'À qualifier'], ['rdv', 'Rendez-vous'], ['devis', 'Devis envoyé'], ['negociation', 'En discussion'], ['gagnee', 'Gagnée'], ['perdue', 'Perdue']];
  const ST_DEVIS = { brouillon: ['gris', 'Devis en brouillon'], envoye: ['att', 'Devis envoyé'], accepte: ['ok', 'Devis accepté'], refuse: ['ko', 'Devis refusé'] };
  const rpc = (f, a) => q(sb.rpc(f, a || {}));
  const sonder = async () => { try { dispo = Number(await rpc('cs_version')) >= 1; } catch (e) { dispo = false; } return dispo; };
  const tag = ([ton, t]) => `<span class="tag ${ton}">${esc(t)}</span>`;
  const pl = n => n > 1 ? 's' : '';
  const chiffres = t => String(t || '').replace(/[^\d+]/g, '');
  const auj = () => new Date().toLocaleDateString('fr-CA', { timeZone: 'America/Martinique' });
  const plus = (j, n) => { const d = new Date(j + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const jourLong = j => { const x = fmt(j + 'T12:00:00Z', { weekday: 'long', day: 'numeric', month: 'long' }, 'UTC'); return x[0].toUpperCase() + x.slice(1); };
  const nomJour = j => j === auj() ? 'Aujourd’hui' : j === plus(auj(), 1) ? 'Demain' : jourLong(j);
  const occupe = async (b, fn) => { if (b) b.disabled = true; try { await fn(); } catch (err) { toast(erreur(err), true); } finally { if (b) b.disabled = false; } };
  const ouvrir = (code, titre) => { if (!garde(code)) return false; if (!dispo) { vue(page(titre, UI.vide('Pas encore disponible', 'Le module Suivi n’est pas installé dans la base (commun/central_suivi.sql).'))); return false; } attente(); return true; };
  const rate = (titre, err) => vue(page(titre, UI.erreur('Impossible de charger cette page. ' + erreur(err))));
  const boutonAjout = '<button type="button" class="btn btn-p btn-s" data-cs-ajout="tache">Ajouter</button>';

  // ------------------------------------------------------------ une tâche = une ligne
  const ligneTache = t => `<div class="ctl-ligne cs-tache${t.fait_le ? ' cs-faite' : ''}" data-tache="${esc(t.id)}">
      <span>${tag(GENRES[t.genre] || GENRES.tache)} <b>${esc(t.titre)}</b>
        <small>${t.retard ? `<b class="cs-retard">En retard : ${esc(jourCourt(t.jour))}</b>` : esc(nomJour(t.jour))}${t.heure ? ' à ' + esc(t.heure) : ''}${t.nom ? ` · <a href="#/client/${esc(t.fiche_id)}">${esc(t.nom)}</a>` : ''}${t.lieu ? ` · <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(t.lieu)}" target="_blank" rel="noopener">${esc(t.lieu)}</a>` : ''}${t.note ? ' · ' + esc(t.note) : ''}</small></span>
      <span class="actions">${t.tel && !t.fait_le ? `<a class="btn btn-s" href="tel:${esc(chiffres(t.tel))}">Appeler</a>` : ''}
        ${t.fait_le ? '<button type="button" class="btn btn-s" data-cs-tache="rouvrir">Rouvrir</button>' : '<button type="button" class="btn btn-s btn-p" data-cs-tache="faite">Fait</button><button type="button" class="btn btn-s" data-cs-tache="reporter">Reporter</button>'}
        <button type="button" class="btn btn-s" data-cs-tache="supprimer" aria-label="Supprimer : ${esc(t.titre)}">Supprimer</button></span></div>`;
  const listeTaches = l => `<div class="ctl-liste">${l.map(ligneTache).join('')}</div>`;

  // ------------------------------------------------------------ fenêtres : tâche, affaire, report, motif
  const fenetre = (titre, corps, valider) => {
    const d = UI.feuille(`<form class="f cs-form">${corps}<div class="actions"><button type="button" class="btn" data-fermer>Annuler</button><button class="btn btn-p">Enregistrer</button></div></form>`, { titre });
    const fo = d.querySelector('form');
    d.querySelector('[data-fermer]').addEventListener('click', () => d.close());
    fo.addEventListener('submit', e => { e.preventDefault(); occupe(fo.querySelector('.btn-p'), async () => { await valider(fo); d.close(); }); });
    return d;
  };
  const champClient = f => f ? `<p class="petit muted">Pour : <b>${esc(f.nom)}</b></p><input type="hidden" name="fiche_id" value="${esc(f.id)}">`
    : `<label>Client <span class="aide">(facultatif pour une tâche)</span><input name="cherche" type="search" autocomplete="off" placeholder="Tapez un nom ou un téléphone"></label><input type="hidden" name="fiche_id"><div class="cs-choix" aria-live="polite"></div>`;
  const brancherClient = fo => {
    const i = fo.elements.cherche, z = fo.querySelector('.cs-choix'); if (!i) return;
    let minut, tour = 0;
    i.addEventListener('input', () => { clearTimeout(minut); fo.elements.fiche_id.value = ''; const moi_ = ++tour;
      minut = setTimeout(async () => {
        const l = (await rpc('cs_rechercher', { p_q: i.value }).catch(() => [])).filter(x => x.genre === 'fiche').slice(0, 5);
        if (moi_ === tour) z.innerHTML = l.map(x => `<button type="button" class="btn btn-s" data-id="${esc(x.fiche_id)}">${esc(x.titre)}</button>`).join('') || (i.value.trim().length > 1 ? '<small class="muted">Personne à ce nom.</small>' : '');
      }, 250); });
    z.addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (!b) return; tour++; fo.elements.fiche_id.value = b.dataset.id; i.value = b.textContent; z.innerHTML = '<small class="cs-ok">Client choisi.</small>'; });
  };
  const ajouterTache = (fiche, apres, genre = 'tache') => {
    const d = fenetre('Ajouter à l’agenda', `<div class="puces" role="radiogroup" aria-label="Type">${Object.entries(GENRES).map(([k, [, t]]) => `<label class="cs-radio"><input type="radio" name="genre" value="${k}" ${k === genre ? 'checked' : ''}><span>${esc(t)}</span></label>`).join('')}</div>
      <label>Quoi<input name="titre" required minlength="2" maxlength="200" placeholder="Rappeler pour le devis, poser la box…"></label>
      <div class="ctl-grille-f"><label>Jour<input type="date" name="jour" required value="${auj()}"></label><label>Heure <span class="aide">(facultatif)</span><input type="time" name="heure"></label></div>
      ${champClient(fiche)}<details><summary class="btn btn-s">Lieu et note</summary><label>Lieu<input name="lieu" maxlength="200"></label><label>Note<textarea name="note" maxlength="2000" rows="3"></textarea></label></details>`,
    async fo => {
      if (fo.elements.cherche?.value.trim() && !fo.elements.fiche_id.value) throw new Error('Touchez le nom du client dans la liste, ou videz le champ.');
      await rpc('cs_tache_enregistrer', { p_id: null, p: { genre: fo.elements.genre.value, titre: fo.elements.titre.value, jour: fo.elements.jour.value, heure: fo.elements.heure.value, fiche_id: fo.elements.fiche_id.value, lieu: fo.elements.lieu.value, note: fo.elements.note.value } });
      toast('Ajouté à l’agenda.'); apres();
    });
    brancherClient(d.querySelector('form'));
  };
  const ajouterAffaire = (fiche, apres, a) => {
    const d = fenetre(a ? 'Modifier l’affaire' : 'Nouvelle affaire', `${a ? '' : champClient(fiche)}<label>De quoi s’agit-il<input name="titre" required minlength="2" maxlength="160" value="${esc(a?.titre || '')}" placeholder="Site vitrine, Wi-Fi de l’hôtel…"></label>
      <label>Montant estimé en euros <span class="aide">(facultatif)</span><input name="montant" inputmode="decimal" maxlength="14" value="${esc(a?.montant ?? '')}"></label>`,
    async fo => {
      if (!a && !fo.elements.fiche_id.value) throw new Error('Choisissez d’abord un client dans la liste.');
      await rpc('cs_affaire_enregistrer', { p_id: a?.id || null, p: { fiche_id: fo.elements.fiche_id?.value || null, titre: fo.elements.titre.value, montant: fo.elements.montant.value } });
      toast(a ? 'Affaire modifiée.' : 'Affaire ouverte.'); apres();
    });
    if (!a) brancherClient(d.querySelector('form'));
  };
  const changerEtape = (id, etape, apres) => etape === 'perdue'
    ? fenetre('Affaire perdue', '<label>Pourquoi <span class="aide">(utile pour la suite)</span><input name="motif" maxlength="300" placeholder="Trop cher, déjà équipé, plus de nouvelles…"></label>', async fo => { await rpc('cs_affaire_etape', { p_id: id, p_etape: etape, p_motif: fo.elements.motif.value }); toast('Noté.'); apres(); }).addEventListener('close', apres)
    : rpc('cs_affaire_etape', { p_id: id, p_etape: etape }).then(() => { toast(etape === 'gagnee' ? 'Bravo, affaire gagnée ! Pensez à faire la facture.' : 'Étape changée.'); apres(); }, err => { toast(erreur(err), true); apres(); });

  // clics communs : renvoie vrai si le clic a été traité
  const clicCommun = (e, apres, fiche) => {
    const aj = e.target.closest('[data-cs-ajout]');
    if (aj) { aj.dataset.csAjout === 'affaire' ? ajouterAffaire(fiche, apres) : ajouterTache(fiche, apres, aj.dataset.csAjout); return true; }
    const b = e.target.closest('[data-cs-tache]');
    if (!b) return false;
    const id = b.closest('[data-tache]').dataset.tache, act = b.dataset.csTache;
    if (act === 'reporter') fenetre('Reporter', `<label>Nouveau jour<input type="date" name="jour" required min="${auj()}" value="${plus(auj(), 1)}"></label>`, async fo => { await rpc('cs_tache_action', { p_id: id, p_action: 'reporter', p_jour: fo.elements.jour.value }); toast('Reporté.'); apres(); });
    else occupe(b, async () => {
      if (act === 'supprimer' && !await UI.confirmer('Supprimer cette ligne de l’agenda ?', { titre: 'Supprimer', oui: 'Supprimer', non: 'Garder', danger: true })) return;
      await rpc('cs_tache_action', { p_id: id, p_action: act }); toast(act === 'faite' ? 'Fait !' : act === 'rouvrir' ? 'Remis dans l’agenda.' : 'Supprimé.'); apres();
    });
    return true;
  };

  // ------------------------------------------------------------ #/jour : la page à ouvrir le matin
  APP.pages.jour = async () => {
    if (!estAdmin()) return APP.pages['']();
    if (!ouvrir('jour', 'Ma journée')) return;
    let d; try { d = await rpc('cs_journee'); } catch (err) { return rate('Ma journée', err); }
    const af = d.a_faire || [], a = d.argent || {}, rob = d.robot || {}, urgents = af.filter(x => x.genre !== 'valider_email' && x.genre !== 'rappel');
    majCompteurs({ jour: d.taches.length + urgents.length, clients: af.length });
    const kpi = (titre, v, s, h, ton = '') => `<a class="ctl-kpi ce-kpi ${ton}" href="${h}"><span>${titre}</span><b>${v}</b><small>${s}</small></a>`;
    const alertes = [
      d.douteux ? `<div class="bandeau att"><span><b>${nbFr(d.douteux)} email${pl(d.douteux)} peut-être déjà parti${pl(d.douteux)}.</b> Le robot ne les renvoie pas sans votre avis.</span> <a class="btn btn-s" href="#/douteux">Décider</a></div>` : '',
      rob.arrete ? `<div class="bandeau att"><span><b>Le robot d’envoi ne répond plus</b>${rob.dernier_passage ? ` (dernier passage ${esc(ilYa(rob.dernier_passage))})` : ''} : aucun email ne part.</span> <a class="btn btn-s" href="#/connexions">Voir</a></div>` : '',
      rob.coinces ? `<div class="bandeau att"><span><b>${nbFr(rob.coinces)} email${pl(rob.coinces)} attend${rob.coinces > 1 ? 'ent' : ''} depuis plus de 4 jours.</b></span> <a class="btn btn-s" href="#/prospection">Voir</a></div>` : ''].join('');
    vue(page('Ma journée', `<p class="muted">${esc(jourLong(d.jour))}${d.faites ? ` · ${nbFr(d.faites)} chose${pl(d.faites)} faite${pl(d.faites)}` : ''}</p>${formRecherche('')}${alertes}
      <div class="ctl-2">
        ${carte(`Mon agenda du jour · ${nbFr(d.taches.length)}`, (d.taches.length ? listeTaches(d.taches) : '<p class="muted">Rien de prévu aujourd’hui.</p>') + `<div class="actions"><button type="button" class="btn btn-s" data-cs-ajout="tache">Ajouter une tâche</button><button type="button" class="btn btn-s" data-cs-ajout="rdv">Ajouter un rendez-vous</button></div>`, 'cs-jour')}
        ${carte(`Clients qui attendent · ${nbFr(urgents.length)}`, urgents.length ? CRM.blocAFaire(urgents, 8) : '<p class="muted">Personne n’attend de réponse.</p>', 'cs-attendent')}
      </div>
      ${carte('Trouver des clients', `<div class="ctl-ligne"><span><b>${nbFr(d.appels_faits)} appel${pl(d.appels_faits)} fait${pl(d.appels_faits)} aujourd’hui</b><small>Quatre appels par jour suffisent pour avancer. La liste et ce qu’il faut dire sont prêts.</small></span><a class="btn btn-p btn-s" href="#/appels">Appeler</a></div>
        <div class="ctl-ligne"><span><b>${nbFr(rob.partis_hier)} email${pl(rob.partis_hier)} parti${pl(rob.partis_hier)} en 24 h</b><small>Le robot écrit aux entreprises les jours ouvrés.</small></span><a class="btn btn-s" href="#/prospection">Prospection</a></div>`)}
      <h2 class="cs-h2">Argent</h2>
      <div class="ctl-kpis cs-kpis">${kpi('Affaires en cours', eurC(d.affaires?.montant), `${nbFr(d.affaires?.nb)} affaire${pl(d.affaires?.nb)}, montants estimés`, '#/affaires')}${kpi('Devis sans réponse', nbFr(a.devis_attente?.nb), eurC(a.devis_attente?.montant), '#/facturation')}
        ${kpi('À facturer', nbFr(a.a_facturer?.nb), `${eurC(a.a_facturer?.montant)} de devis acceptés`, '#/facturation', a.a_facturer?.nb ? 'crm-kpi-att' : '')}${kpi('À encaisser', eurC(a.a_encaisser), a.en_retard?.nb ? `dont ${eurC(a.en_retard.montant)} en retard` : 'aucun retard', '#/facturation', a.en_retard?.nb ? 'crm-kpi-ko' : '')}</div>
      ${d.a_venir.length ? carte('Les 7 prochains jours', listeTaches(d.a_venir)) : ''}`, boutonAjout));
    const recharger = () => APP.pages.jour();
    CRM.brancherActions(recharger);
    const clic = $('#app').onclick;
    $('#app').onclick = e => clicCommun(e, recharger) || clic(e);
    $('#app').onsubmit = soumettreRecherche;
  };

  // ------------------------------------------------------------ #/agenda
  APP.pages.agenda = async () => {
    if (!ouvrir('agenda', 'Agenda')) return;
    const faites = param().faites === '1';
    let d; try { d = await rpc('cs_agenda', { p_du: faites ? plus(auj(), -30) : null, p_au: plus(auj(), 45), p_faites: faites }); } catch (err) { return rate('Agenda', err); }
    const jours = [...new Set(d.taches.map(t => t.jour))];
    vue(page('Agenda', `<nav class="puces" aria-label="Affichage"><a href="#/agenda" class="${faites ? '' : 'on'}">À venir</a><a href="#/agenda?faites=1" class="${faites ? 'on' : ''}">Avec ce qui est fait</a></nav>
      ${d.retard.length ? carte(`En retard · ${nbFr(d.retard.length)}`, listeTaches(d.retard)) : ''}
      ${jours.map(j => carte(esc(nomJour(j)), listeTaches(d.taches.filter(t => t.jour === j)))).join('')}
      ${!jours.length && !d.retard.length ? UI.vide('Agenda vide', 'Ajoutez vos rendez-vous, interventions, rappels et tâches : ils apparaîtront aussi dans « Ma journée ».') : ''}`, boutonAjout));
    $('#app').onclick = e => { clicCommun(e, () => APP.pages.agenda()); };
  };

  // ------------------------------------------------------------ #/affaires : du premier contact à la signature
  APP.pages.affaires = async () => {
    if (!ouvrir('affaires', 'Affaires')) return;
    let d; try { d = await rpc('cs_affaires'); } catch (err) { return rate('Affaires', err); }
    const l = d.affaires, recharger = () => APP.pages.affaires();
    const uneCarte = a => `<article class="cs-affaire" data-affaire="${esc(a.id)}"><a href="#/client/${esc(a.fiche_id)}"><b>${esc(a.nom)}</b></a><span>${esc(a.titre)}</span><b class="cs-montant">${a.montant == null ? '<span class="muted">Pas chiffré</span>' : eurC(a.montant)}</b>
        ${a.devis ? tag(ST_DEVIS[a.devis.statut] || ['gris', 'Devis ' + a.devis.statut]) : ''}
        ${a.prochaine ? `<small>Prochaine action : ${esc(a.prochaine.titre)}, ${esc(nomJour(a.prochaine.jour).toLowerCase())}</small>` : a.dort ? '<small class="cs-retard">Rien depuis 10 jours : relancer</small>' : ''}${a.motif_perte ? `<small>${esc(a.motif_perte)}</small>` : ''}
        <div class="cs-affaire-b"><label class="cache-visuel" for="et-${esc(a.id)}">Étape de ${esc(a.titre)}</label><select id="et-${esc(a.id)}" class="champ" data-etape>${ETAPES.map(([k, t]) => `<option value="${k}" ${a.etape === k ? 'selected' : ''}>${t}</option>`).join('')}</select>
        <button type="button" class="btn btn-s" data-modifier>Modifier</button></div></article>`;
    vue(page('Affaires', `<div class="ctl-kpis cs-kpis"><div class="ctl-kpi"><span>En cours</span><b>${eurC(d.en_cours.montant)}</b><small>${nbFr(d.en_cours.nb)} affaire${pl(d.en_cours.nb)}${d.en_cours.sans_montant ? `, dont ${nbFr(d.en_cours.sans_montant)} sans montant` : ''}</small></div>
        <div class="ctl-kpi"><span>Gagnées en 30 jours</span><b>${eurC(d.gagnees_30j.montant)}</b><small>${nbFr(d.gagnees_30j.nb)} affaire${pl(d.gagnees_30j.nb)}</small></div><div class="ctl-kpi"><span>Perdues en 30 jours</span><b>${nbFr(d.perdues_30j)}</b><small>notez toujours la raison</small></div></div>
      ${l.length ? `<div class="cs-colonnes">${ETAPES.map(([k, t]) => { const c = l.filter(a => a.etape === k); return `<section class="cs-colonne${c.length ? '' : ' cs-vide'}" aria-label="${t}"><h2>${t} <span class="muted">${nbFr(c.length)}</span></h2>${c.map(uneCarte).join('') || '<p class="petit muted">Aucune</p>'}</section>`; }).join('')}</div>`
        : UI.vide('Aucune affaire pour l’instant', 'Une affaire s’ouvre toute seule quand vous notez « Intéressé » après un appel. Vous pouvez aussi en ajouter une.')}
      <p class="petit muted">Les montants sont vos estimations. Les vrais devis et factures se font dans <a href="${GESTION}#/devis">Devis et factures</a>.</p>`, '<button type="button" class="btn btn-p btn-s" data-cs-ajout="affaire">Nouvelle affaire</button>'));
    $('#app').onclick = e => { if (clicCommun(e, recharger)) return; if (e.target.closest('[data-modifier]')) ajouterAffaire(null, recharger, l.find(a => a.id === e.target.closest('[data-affaire]').dataset.affaire)); };
    $('#app').onchange = e => { if (e.target.matches('[data-etape]')) changerEtape(e.target.closest('[data-affaire]').dataset.affaire, e.target.value, recharger); };
  };

  // ------------------------------------------------------------ #/appels : une entreprise à la fois, un bouton par résultat
  const ACCROCHE = { resto: 'le Wi-Fi des clients, la caisse et la réservation en ligne', commerce: 'la caisse, les caméras et votre présence sur internet', sante: 'la sauvegarde de vos fichiers et le dépannage rapide de vos postes',
    hebergement: 'le Wi-Fi des chambres et la réservation en direct', beaute: 'la prise de rendez-vous en ligne', bureau: 'le réseau, les postes et les sauvegardes', artisan: 'les devis, les factures et un site simple', auto: 'les postes de l’atelier et la prise de rendez-vous' };
  const RESULTATS = [['interesse', 'Intéressé', 'btn-p'], ['pas_repondu', 'Pas de réponse', ''], ['rappeler', 'À rappeler', ''], ['refus', 'Pas intéressé', ''], ['faux_numero', 'Mauvais numéro', ''], ['stop', 'Ne plus appeler', 'btn-danger']];
  APP.pages.appels = async () => {
    if (!ouvrir('appels', 'Appels')) return;
    let d; try { d = await rpc('cs_appels', { p_limite: 12 }); } catch (err) { return rate('Appels', err); }
    const recharger = () => APP.pages.appels(), [x, ...suite] = d.liste;
    vue(page('Appels', x ? `<p class="muted">${nbFr(d.faits)} appel${pl(d.faits)} fait${pl(d.faits)} aujourd’hui.</p>
      ${carte(esc(x.nom), `<p>${tag([x.statut === 'interesse' ? 'ok' : 'info', x.pourquoi])}</p>
        <p class="muted">${[x.contact_nom, x.activite, x.commune].filter(Boolean).map(esc).join(' · ')}${/^https?:\/\//i.test(x.site || '') ? ` · <a href="${esc(x.site)}" target="_blank" rel="noopener">leur site</a>` : ''}${x.essais ? ` · déjà appelé ${nbFr(x.essais)} fois` : ''}</p>
        ${x.dernier ? `<p class="petit">Dernière note : ${esc(x.dernier)}</p>` : ''}${x.notes ? `<p class="petit">${esc(x.notes)}</p>` : ''}
        <a class="btn btn-p btn-g cs-appeler" href="tel:${esc(chiffres(x.tel))}">Appeler le ${esc(x.tel)}</a>
        <div class="cs-script"><b>Ce que vous pouvez dire</b><p>« Bonjour, Erwan d’IloTech, on s’occupe de l’informatique des entreprises en Martinique. Je vous appelle au sujet de ${esc(ACCROCHE[x.segment] || 'votre informatique, votre réseau et votre site internet')}. Est-ce que c’est vous qui gérez ça ? »</p>
          <p>« Qu’est-ce qui vous fait perdre le plus de temps en ce moment ? » Puis laissez parler.</p><p>« Je peux passer voir et vous faire un devis gratuit. Plutôt en début ou en fin de semaine ? »</p></div>
        <form class="f" id="csAppel"><label>Ce qui a été dit <span class="aide">(facultatif)</span><input name="note" maxlength="300" placeholder="Veut refaire son site, rappeler après 14 h…"></label></form>
        <div class="cs-resultats" role="group" aria-label="Résultat de l’appel">${RESULTATS.map(([k, t, c]) => `<button type="button" class="btn ${c}" data-resultat="${k}">${t}</button>`).join('')}</div>
        <div class="actions"><a class="btn btn-s" href="#/client/${esc(x.id)}">Voir la fiche</a></div>`, 'cs-appel')}
      ${suite.length ? carte(`Ensuite · ${nbFr(suite.length)}`, `<div class="ctl-liste">${suite.map(s => `<div class="ctl-ligne"><span><b>${esc(s.nom)}</b><small>${[s.commune, s.pourquoi].filter(Boolean).map(esc).join(' · ')}</small></span><a class="btn btn-s" href="#/client/${esc(s.id)}">Fiche</a></div>`).join('')}</div>`) : ''}
      <p class="petit muted">Entreprises seulement. Celles qui ont dit STOP n’apparaissent jamais.</p>` : UI.vide('Plus personne à appeler', 'Tout est fait, ou des rappels sont prévus plus tard dans l’agenda.', { texte: 'Voir l’agenda', lien: '#/agenda' })));
    if (!x) return;
    $('#csAppel').addEventListener('submit', e => e.preventDefault());
    $('#app').onclick = e => {
      const b = e.target.closest('[data-resultat]'); if (!b) return;
      const r = b.dataset.resultat, note = $('#csAppel').elements.note.value.trim();
      const noter = async jour => { const rep = await rpc('cs_appel_resultat', { p_fiche: x.id, p_resultat: r, p_note: note || null, p_jour: jour || null }); toast(rep.message); recharger(); };
      if (r === 'rappeler') return fenetre('Quand rappeler ?', `<label>Jour<input type="date" name="jour" required min="${auj()}" value="${plus(auj(), 1)}"></label>`, fo => noter(fo.elements.jour.value));
      occupe(b, async () => {
        if (r === 'stop' && !await UI.confirmer(`${x.nom} ne sera plus jamais contacté par IloTech.`, { titre: 'Ne plus appeler', oui: 'Confirmer', non: 'Annuler', danger: true })) return;
        await noter();
      });
    };
  };

  // ------------------------------------------------------------ #/douteux : emails peut-être déjà partis
  APP.pages.douteux = async () => {
    if (!ouvrir('jour', 'Emails à vérifier')) return;
    let l; try { l = await rpc('cs_envois_douteux'); } catch (err) { return rate('Emails à vérifier', err); }
    vue(page('Emails à vérifier', `<div class="bandeau"><span>Ouvrez le dossier « Messages envoyés » de la boîte IloTech et cherchez le destinataire. S’il y est, touchez « Déjà parti ».</span> <a class="btn btn-s" href="https://mail.google.com/mail/u/?authuser=ilotech.contact@gmail.com#sent" target="_blank" rel="noopener">Messages envoyés</a></div>
      ${l.length ? carte(`${nbFr(l.length)} message${pl(l.length)}`, `<div class="ctl-liste">${l.map(e => `<div class="ctl-ligne" data-envoi="${esc(e.id)}"><span><b>${esc(e.nom || e.destinataire)}</b><small>${esc(e.destinataire)} · ${esc(e.sujet || 'message de prospection')} · ${esc(e.erreur || '')}</small></span>
        <span class="actions"><button type="button" class="btn btn-s btn-p" data-choix="parti">Déjà parti</button><button type="button" class="btn btn-s" data-choix="renvoyer">Envoyer</button><button type="button" class="btn btn-s" data-choix="annuler">Abandonner</button></span></div>`).join('')}</div>`) : UI.vide('Rien à vérifier', 'Tous les emails ont un résultat clair.', { texte: 'Ma journée', lien: '#/jour' })}`));
    $('#app').onclick = e => {
      const b = e.target.closest('[data-choix]'); if (!b) return;
      occupe(b, async () => {
        if (b.dataset.choix === 'renvoyer' && !await UI.confirmer('Vous êtes sûr qu’il n’est pas déjà parti ? Un doublon donne une mauvaise image.', { titre: 'Envoyer', oui: 'Envoyer', non: 'Annuler' })) return;
        await rpc('cs_envoi_trancher', { p_id: b.closest('[data-envoi]').dataset.envoi, p_choix: b.dataset.choix }); toast('Noté.'); APP.pages.douteux();
      });
    };
  };

  // ------------------------------------------------------------ #/recherche : clients, affaires, agenda, devis, factures
  const formRecherche = v => `<form class="cs-recherche" id="csRecherche" role="search"><label class="cache-visuel" for="csQ">Rechercher</label><input id="csQ" name="q" type="search" class="champ" minlength="2" placeholder="Client, téléphone, devis, facture, tâche…" value="${esc(v)}"><button class="btn">Chercher</button></form>`;
  const soumettreRecherche = e => { if (e.target.id !== 'csRecherche') return; e.preventDefault(); const v = e.target.elements.q.value.trim(); if (v.length > 1) aller('#/recherche?q=' + encodeURIComponent(v)); };
  const G_RECH = { fiche: 'Clients et prospects', affaire: 'Affaires', tache: 'Agenda', devis: 'Devis', facture: 'Factures' };
  APP.pages.recherche = async () => {
    if (!ouvrir('recherche', 'Rechercher')) return;
    const v = param().q || ''; let l = [];
    try { if (v) l = await rpc('cs_rechercher', { p_q: v }); } catch (err) { return rate('Rechercher', err); }
    vue(page('Rechercher', formRecherche(v) + (l.length ? Object.entries(G_RECH).filter(([k]) => l.some(x => x.genre === k)).map(([k, t]) => carte(t, `<div class="ctl-liste">${l.filter(x => x.genre === k).map(x =>
      `<a class="ctl-ligne crm-fiche-l" href="${x.fiche_id ? '#/client/' + esc(x.fiche_id) : k === 'tache' ? '#/agenda' : GESTION + '#/' + (k === 'facture' ? 'factures' : 'devis')}"><span><b>${esc(x.titre)}</b><small>${esc(x.detail || '')}</small></span></a>`).join('')}</div>`)).join('')
      : v ? UI.vide('Rien trouvé', 'Essayez une partie du nom, un numéro de téléphone ou un numéro de devis.') : '')));
    $('#app').onsubmit = soumettreRecherche; if (!v) $('#csQ').focus();
  };

  // ------------------------------------------------------------ dans la fiche client (clients.js) : agenda et affaires
  const fiche = async (f, recharger) => {
    const z = $('#csFiche'); if (!z || !dispo) return;
    let d; try { d = await rpc('cs_fiche', { p_id: f.id }); } catch (err) { z.innerHTML = `<p class="muted">${esc(erreur(err))}</p>`; return; }
    if (!z.isConnected) return;
    z.innerHTML = `${d.taches.length ? listeTaches(d.taches) : '<p class="muted">Rien de prévu.</p>'}<div class="actions"><button type="button" class="btn btn-s" data-cs-ajout="rdv">Rendez-vous</button><button type="button" class="btn btn-s" data-cs-ajout="appel">Rappel</button><button type="button" class="btn btn-s" data-cs-ajout="intervention">Intervention</button><button type="button" class="btn btn-s" data-cs-ajout="affaire">Nouvelle affaire</button></div>
      ${d.affaires.length ? `<h3 class="crm-h3">Affaires</h3><div class="ctl-liste">${d.affaires.map(a => `<div class="ctl-ligne"><span><b>${esc(a.titre)}</b><small>${a.montant == null ? 'pas chiffré' : eurC(a.montant)}</small></span>${tag([a.etape === 'gagnee' ? 'ok' : a.etape === 'perdue' ? 'gris' : 'info', ETAPES.find(([k]) => k === a.etape)[1]])}</div>`).join('')}</div><p class="petit"><a href="#/affaires">Voir toutes les affaires</a></p>` : ''}`;
    z.onclick = e => { if (clicCommun(e, recharger, f)) e.stopPropagation(); };
  };
  return { get dispo() { return dispo; }, sonder, fiche };
})();
