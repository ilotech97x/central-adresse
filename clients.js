/* ILO Central — Clients, Prospection et Relances automatiques (05/12/2026). Documentation : docs/CENTRAL-CRM.md.
   Toutes les entrées (site, WhatsApp, applis, NEXORA, prospection) arrivent dans une fiche ; la base calcule qui relancer et quand
   (commun/central_crm.sql) ; le moteur Google envoie les emails. Ici on affiche et on décide. Chargé après pilotage.js : en partage la portée
   (page, carte, esc, nbFr, ilYa, jourCourt, garde, majCompteurs…) ; tout le code neuf est dans cette IIFE (CSP : aucun JS en ligne). */
window.CRM = (() => {
  'use strict';
  let dispo = false, dispo2 = false;   // dispo2 : commun/central_crm2.sql installé (mémoire des lieux, suivi des factures)
  const GESTION = './gestion/';
  const GENRES = { prospect: 'Prospect', client: 'Client', partenaire: 'Partenaire' };
  const STATUTS = { nouveau: ['info', 'Nouveau'], a_valider: ['att', 'À valider'], contacte: ['info', 'Contacté'], interesse: ['ok', 'Intéressé'], rdv: ['ok', 'Rendez-vous'],
    devis: ['att', 'Devis'], doublon: ['gris', 'Doublon'], client: ['ok', 'Client'], sans_reponse: ['gris', 'Sans réponse'], inactif: ['gris', 'Inactif'], perdu: ['gris', 'Perdu'], stop: ['ko', 'Ne plus contacter'], doublon: ['gris', 'Doublon : déjà contacté ailleurs'] };
  const ST_PARTENAIRE = { nouveau: 'Inscription commencée', a_valider: 'Attend votre validation', client: 'Actif', perdu: 'Refusé', inactif: 'Suspendu' };
  const SOURCES = { site: 'Site', assistant: 'Assistant (WhatsApp, email)', compte: 'Compte appli', woolib: 'Woolib', sousou: 'Sousou', eventpass: 'EventPass', tropik: 'Tropik', lakaynou: 'La Kay Nou', annouparis: 'An Nou Paris',
    nexora: 'NEXORA', prospection: 'Prospection', manuel: 'Ajout à la main' };
  const APPLIS_F = [['woolib', 'Woolib'], ['sousou', 'Sousou'], ['eventpass', 'EventPass'], ['kaz', 'Kaz An Nou'], ['tropik', 'Tropik'], ['lakaynou', 'La Kay Nou'], ['annouparis', 'An Nou Paris'], ['nexora', 'NEXORA'], ['site', 'Site']];
  const AF = { appeler: ['ko', 'À appeler'], repondre: ['att', 'Réponse à lire'], traiter: ['att', 'À traiter'], valider: ['att', 'À valider'], valider_email: ['info', 'Email à valider'],
    whatsapp: ['ok', 'WhatsApp prêt'], rappel: ['info', 'Rappel'] };
  const ENVOI = { a_valider: ['att', 'À valider'], attente: ['info', 'En attente'], envoye: ['ok', 'Parti'], erreur: ['ko', 'Échec'], annule: ['gris', 'Annulé'] };
  const HIST = { note: 'Note', email: 'Email', relance: 'Relance', reponse: 'Réponse', stop: 'STOP', appel: 'Appel', whatsapp: 'WhatsApp', rdv: 'Rendez-vous', statut: 'Statut',
    inscription: 'Inscription', demande: 'Demande', devis: 'Devis', facture: 'Facture', systeme: 'Robot' };
  const MODES = { auto: 'Automatique : le robot écrit seul (15 par jour au plus)', validation: 'Validation : le robot prépare, vous validez', arret: 'Arrêtée' };

  const sonder = async () => {
    try { dispo = Number(await q(sb.rpc('crm_version'))) >= 1; } catch (e) { dispo = false; }
    try { dispo2 = dispo && Number(await q(sb.rpc('crm2_version'))) >= 1; } catch (e) { dispo2 = false; }
    return dispo;
  };
  const rpc = (f, a) => q(sb.rpc(f, a || {}));
  const tag = ([ton, t]) => `<span class="tag ${ton}">${esc(t)}</span>`;
  const statutTag = f => f.genre === 'partenaire' && ST_PARTENAIRE[f.statut] ? tag([STATUTS[f.statut]?.[0] || 'gris', ST_PARTENAIRE[f.statut]]) : tag(STATUTS[f.statut] || ['gris', f.statut]);
  const tel = t => String(t || '').replace(/[^\d+]/g, '');
  const wa = (t, msg) => { let d = tel(t).replace(/^\+/, ''); if (/^0\d{9}$/.test(d)) d = (/^0(69|59)/.test(d) ? '596' : '33') + d.slice(1); return `https://wa.me/${d}${msg ? '?text=' + encodeURIComponent(msg) : ''}`; };
  const quand = d => d ? (String(d).length <= 10 ? jourCourt(d) : ilYa(d)) : '—';
  const INSTALLER = '<div class="bandeau att"><span><b>Clients et relances ne sont pas encore installés.</b> La base doit recevoir <b>source\\commun\\central_crm.sql</b> (demandez « ok installe la base Central clients »), puis rechargez la page.</span></div>';
  const entete = actif => `<nav class="puces crm-onglets" aria-label="Clients">${[['clients', 'Clients'], ['prospection', 'Prospection'], ['relances', 'Relances automatiques'], ...(dispo2 ? [['facturation', 'Suivi des factures']] : [])].map(([k, t]) =>
    `<a href="#/${k}" class="${k === actif ? 'on' : ''}"${k === actif ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
  const page2 = (titre, actif, corps, droite = '') => page(titre, entete(actif) + corps, droite);
  const occupe = async (bouton, fn) => { if (bouton) bouton.disabled = true; try { await fn(); } catch (err) { toast(erreur(err), true); } finally { if (bouton) bouton.disabled = false; } };

  // ------------------------------------------------------------ « À faire » : une ligne = une action en un appui
  const ligneAF = x => {
    const af = AF[x.genre] || ['gris', x.genre];
    const boutons = [];
    if (x.tel && ['appeler', 'traiter', 'rappel', 'repondre', 'valider'].includes(x.genre)) boutons.push(`<a class="btn btn-s" href="tel:${esc(tel(x.tel))}">Appeler</a>`);
    if (x.genre === 'whatsapp') boutons.push(`<a class="btn btn-s btn-p" href="${esc(wa(x.tel, x.message))}" target="_blank" rel="noopener" data-wa="${esc(x.envoi_id)}">Ouvrir WhatsApp</a>`,
      `<button type="button" class="btn btn-s" data-fait="${esc(x.envoi_id)}">C’est envoyé</button>`);
    if (x.genre === 'valider_email') boutons.push(`<button type="button" class="btn btn-s btn-p" data-envoyer="${esc(x.envoi_id)}">Envoyer</button>`, `<button type="button" class="btn btn-s" data-ecarter="${esc(x.envoi_id)}">Écarter</button>`);
    if (x.lien) boutons.push(`<a class="btn btn-s" href="${esc(x.lien)}">Valider</a>`);
    if (x.fiche_id) boutons.push(`<a class="btn btn-s" href="#/client/${esc(x.fiche_id)}">Fiche</a>`);
    return `<div class="ctl-ligne crm-af"><span>${tag(af)} <b>${esc(x.nom || '')}</b><small>${esc(x.texte || '')}${x.depuis ? ' · ' + esc(quand(x.depuis)) : ''}</small></span><span class="actions">${boutons.join('')}</span></div>`;
  };
  const blocAFaire = (af, max = 50) => af.length ? `<div class="ctl-liste" id="crmAFaire">${af.slice(0, max).map(ligneAF).join('')}</div>${af.length > max ? `<p class="petit muted">… et ${nbFr(af.length - max)} autres.</p>` : ''}`
    : UI.vide('Rien à faire pour l’instant', 'Les personnes à rappeler, les emails à valider et les messages WhatsApp prêts apparaîtront ici.');
  // clics communs aux pages (valider, écarter, WhatsApp envoyé)
  const brancherActions = recharger => {
    $('#app').onclick = async e => {
      const b = e.target.closest('[data-envoyer],[data-ecarter],[data-fait],[data-wa],[data-statut-rapide],#crmToutValider,#crmLancer');
      if (!b) return;
      if (b.dataset.wa) { setTimeout(() => toast('Une fois le message parti, touchez « C’est envoyé ».'), 400); return; }
      if (b.id === 'crmLancer') return occupe(b, async () => { await rpc('crm_lancer'); toast('Fait : fiches à jour, relances calculées.'); recharger(); });
      if (b.id === 'crmToutValider') {
        if (!await UI.confirmer('Envoyer tous les emails de prospection préparés ? Ils partiront dans le quart d’heure (jours ouvrés, 8 h-17 h).', { titre: 'Tout valider', oui: 'Tout envoyer', non: 'Annuler' })) return;
        return occupe(b, async () => { const n = await rpc('crm_valider_tout'); toast(`${nbFr(n)} email${n > 1 ? 's' : ''} validé${n > 1 ? 's' : ''}.`); recharger(); });
      }
      const [id, dec] = b.dataset.envoyer ? [b.dataset.envoyer, 'envoyer'] : b.dataset.ecarter ? [b.dataset.ecarter, 'annuler'] : [b.dataset.fait, 'fait'];
      if (id) return occupe(b, async () => { await rpc('crm_envoi_decider', { p_id: id, p_decision: dec }); toast(dec === 'envoyer' ? 'Validé : il part au prochain passage du robot.' : dec === 'fait' ? 'Noté dans la fiche.' : 'Écarté.'); recharger(); });
    };
  };

  // ------------------------------------------------------------ #/clients : tout le monde au même endroit
  APP.pages.clients = async () => {
    if (!garde('clients')) return;
    if (!dispo) return vue(page2('Clients', 'clients', INSTALLER));
    attente();
    const p = param(), genre = p.genre || null, statut = p.statut || null, appli = p.appli || null, rq = p.q || '', dec = Math.max(0, Number(p.page) || 0);
    let t, l;
    try { [t, l] = await Promise.all([rpc('crm_tableau'), rpc('crm_liste', { p_genre: genre, p_statut: statut, p_appli: appli, p_q: rq || null, p_limite: 50, p_decalage: dec * 50 })]); }
    catch (err) { return vue(page2('Clients', 'clients', UI.erreur('Impossible de charger les clients. ' + erreur(err)))); }
    majCompteurs({ clients: (t.a_faire || []).length });
    const n = k => nbFr(t.compte?.[k] || 0);
    const lien = (o) => '#/clients?' + new URLSearchParams(Object.entries({ genre, statut, appli, q: rq, ...o }).filter(([, v]) => v)).toString();
    const kpi = (titre, v, s, h) => `<a class="ctl-kpi" href="${h}"><span>${titre}</span><b>${v}</b><small>${s}</small></a>`;
    const robot = t.robot?.dernier_postier ? `Robot d’envoi : passé ${ilYa(t.robot.dernier_postier)}` : 'Robot d’envoi : pas encore branché (moteur Google à recoller)';
    vue(page2('Clients', 'clients', `
      <div class="ctl-kpis" id="crmChiffres">${kpi('Clients', n('client'), `${nbFr(t.nouveaux_7j)} nouveaux en 7 jours`, '#/clients?genre=client')}${kpi('Partenaires', n('partenaire'), 'restaurants, chauffeurs, organisateurs…', '#/clients?genre=partenaire')}
        ${kpi('Prospects', n('prospect'), `${nbFr(t.prospection_7j)} emails en 7 jours`, '#/prospection')}${kpi('Réponses', nbFr(t.reponses_7j), `7 derniers jours · ${nbFr(t.stops_7j)} STOP`, '#/prospection')}</div>
      ${carte(`À faire · ${nbFr((t.a_faire || []).length)}`, blocAFaire(t.a_faire || [], 12) + `<p class="petit muted">${esc(robot)} · <a href="#/relances">Relances automatiques</a></p>`, 'crm-afaire')}
      ${carte('Toutes les fiches', `
        <form class="crm-filtres" id="crmFiltre" role="search">
          <label class="cache-visuel" for="crmQ">Nom, email, téléphone, commune</label><input id="crmQ" name="q" class="champ" type="search" placeholder="Nom, email, téléphone, commune…" value="${esc(rq)}">
          <label class="cache-visuel" for="crmAppli">Appli</label><select id="crmAppli" name="appli" class="champ"><option value="">Toutes les applis</option>${APPLIS_F.map(([k, x]) => `<option value="${k}" ${appli === k ? 'selected' : ''}>${x}</option>`).join('')}</select>
          <button class="btn">Chercher</button></form>
        <div class="puces" role="group" aria-label="Genre">${[['', 'Tous'], ['client', 'Clients'], ['partenaire', 'Partenaires'], ['prospect', 'Prospects']].map(([k, x]) =>
          `<a href="${lien({ genre: k || null, statut: null, page: null })}" class="${(genre || '') === k ? 'on' : ''}">${x}</a>`).join('')}</div>
        ${l.fiches.length ? `<div class="ctl-liste" id="crmListe">${l.fiches.map(f => `<a class="ctl-ligne crm-fiche-l" href="#/client/${esc(f.id)}"><span><b>${esc(f.nom)}</b>
            <small>${esc(GENRES[f.genre])} · ${esc(SOURCES[f.source] || f.source)}${f.applis.length ? ' · ' + esc(f.applis.join(', ')) : ''}${f.commune ? ' · ' + esc(f.commune) : ''}${f.activite ? ' · ' + esc(f.activite) : ''}</small></span>
            <span class="crm-droite">${statutTag(f)}<small>${esc(quand(f.dernier_contact || f.cree_le))}</small></span></a>`).join('')}</div>
            <p class="petit muted">${nbFr(l.total)} fiche${l.total > 1 ? 's' : ''}${l.total > 50 ? ` · page ${dec + 1}` : ''}</p>
            <div class="actions">${dec > 0 ? `<a class="btn btn-s" href="${lien({ page: dec - 1 || null })}">Page précédente</a>` : ''}${(dec + 1) * 50 < l.total ? `<a class="btn btn-s" href="${lien({ page: dec + 1 })}">Page suivante</a>` : ''}</div>`
          : UI.vide('Aucune fiche', rq || genre || appli ? 'Rien ne correspond à cette recherche.' : 'Les inscriptions, demandes et prospects apparaîtront ici tout seuls.')}`)}
      ${carte('Ajouter une fiche', `<details><summary class="btn">Ajouter un client ou un prospect</summary>${formFiche({})}</details>`)}`,
      `<div class="ctl-droite"><button type="button" class="btn btn-s" id="crmLancer">Mettre à jour maintenant</button></div>`));
    brancherActions(() => APP.pages.clients());
    $('#app').onsubmit = async e => {
      e.preventDefault();
      if (e.target.id === 'crmFiltre') return aller(lien({ q: e.target.q.value.trim() || null, appli: e.target.appli.value || null, page: null }));
      if (e.target.id === 'crmFicheForm') return enregistrer(e.target, null);
    };
  };

  const formFiche = f => `<form class="f crm-form" id="crmFicheForm"><div class="ctl-grille-f">
      <label>Nom (personne ou entreprise)<input name="nom" required maxlength="160" value="${esc(f.nom || '')}"></label>
      <label>Contact (prénom nom)<input name="contact_nom" maxlength="120" value="${esc(f.contact_nom || '')}"></label>
      <label>Email<input name="email" type="email" maxlength="200" value="${esc(f.email || '')}"></label>
      <label>Téléphone<input name="telephone" inputmode="tel" maxlength="20" value="${esc(f.telephone || '')}"></label>
      <label>Commune<input name="commune" maxlength="80" value="${esc(f.commune || '')}"></label>
      <label>Activité<input name="activite" maxlength="120" value="${esc(f.activite || '')}"></label>
      <label>Site internet<input name="site" type="url" maxlength="300" placeholder="https://" value="${esc(f.site || '')}"></label>
      <label>Genre<select name="genre" class="champ">${Object.entries(GENRES).map(([k, t]) => `<option value="${k}" ${(f.genre || 'client') === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <label>Marque<select name="marque" class="champ">${[['ilotech', 'IloTech'], ['woolib', 'Woolib'], ['sousou', 'Sousou'], ['eventpass', 'EventPass'], ['kazannou', 'Kaz An Nou'], ['lakaynou', 'La Kay Nou'], ['annouparis', 'An Nou Paris'], ['nexora', 'NEXORA']].map(([k, t]) => `<option value="${k}" ${(f.marque || 'ilotech') === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <label class="crm-case"><input type="checkbox" name="pro" ${f.pro ? 'checked' : ''}> C’est une entreprise</label></div>
      <label>Notes<textarea name="notes" maxlength="4000">${esc(f.notes || '')}</textarea></label>
      <p class="petit muted">La prospection automatique n’écrit qu’aux entreprises. Un particulier ne reçoit que les suivis de ses propres devis, factures et interventions.</p>
      <div class="actions"><button class="btn btn-p">${f.id ? 'Enregistrer' : 'Ajouter'}</button></div></form>`;
  const enregistrer = (fo, id) => occupe(fo.querySelector('button'), async () => {
    const v = k => fo.elements[k]?.value.trim() ?? '';
    const d = { nom: v('nom'), contact_nom: v('contact_nom'), email: v('email'), telephone: v('telephone'), commune: v('commune'), activite: v('activite'), site: v('site'),
      genre: v('genre'), marque: v('marque'), pro: fo.elements.pro.checked, notes: v('notes') };
    const nid = await rpc('crm_enregistrer', { p_id: id, p: d });
    toast(id ? 'Fiche enregistrée.' : 'Fiche ajoutée.');
    id ? APP.pages.client(id) : aller('#/client/' + nid);
  });

  // Aperçu de la séquence (crm_sequence_apercu) : rien n'est envoyé ici ; les raisons de blocage sont celles que le robot appliquera.
  const ETAT_SEQ = { parti: ['ok', 'Parti'], prochain: ['info', 'Prochain'], a_venir: ['gris', 'À venir'] };
  const sequenceApercu = ap => `<ul class="crm-regles-txt">${(ap.etapes || []).map(e => `<li>${tag(ETAT_SEQ[e.etat] || ['gris', e.etat])} ${esc(e.libelle)}${e.date ? ' · le ' + esc(jourCourt(e.date)) : ''}</li>`).join('')}</ul>
    ${ap.envoyable ? `<p class="petit muted">${ap.valide_avant ? 'Chaque message vous attend dans « Emails à valider » avant de partir.' : 'Les messages partent seuls (du lundi au vendredi), sauf réponse ou STOP.'} Le texte est composé par le moteur Google au moment de l’envoi.</p>`
      : `<div class="bandeau att"><span><b>Aucun message ne partira</b> : ${(ap.raisons || []).map(esc).join(' ; ') || 'séquence terminée'}.</span></div>`}`;

  // ------------------------------------------------------------ #/client/<id> : la fiche complète
  APP.pages.client = async id => {
    if (!garde('clients')) return;
    if (!dispo) return vue(page2('Fiche', 'clients', INSTALLER));
    attente();
    let r;
    try { r = await rpc('crm_fiche', { p_id: id }); } catch (err) { return vue(page2('Fiche', 'clients', UI.vide('Fiche introuvable', 'Elle a peut-être été effacée.', { texte: 'Tous les clients', lien: '#/clients' }))); }
    const f = r.fiche, opp = !!f.opposition_le, d = f.donnees || {};
    let ap = null;   // aperçu de la séquence de prospection (dates prévues et blocages) ; sans effet si la base est plus ancienne
    if (f.genre === 'prospect') try { ap = await rpc('crm_sequence_apercu', { p_id: id }); } catch (err) { ap = null; }
    const coord = [f.email ? `<a class="btn btn-s" href="mailto:${esc(encodeURIComponent(f.email))}">Écrire</a>` : '', f.telephone ? `<a class="btn btn-s" href="tel:${esc(tel(f.telephone))}">Appeler</a><a class="btn btn-s" href="${esc(wa(f.telephone))}" target="_blank" rel="noopener">WhatsApp</a>` : ''].join('');
    const roles = ['woolib_commerce', 'woolib_chauffeur', 'eventpass_orga', 'tropik_vendeur'].filter(k => d[k]).map(k => `<li>${esc({ woolib_commerce: 'Commerce Woolib', woolib_chauffeur: 'Chauffeur ou livreur Woolib', eventpass_orga: 'Organisateur EventPass', tropik_vendeur: 'Vendeur Tropik' }[k])}${d[k].nom ? ' « ' + esc(d[k].nom) + ' »' : ''} : ${esc(d[k].statut || '')}</li>`).join('');
    const analyse = d.analyse && typeof d.analyse === 'object' && d.analyse.ok !== undefined ? `<p class="petit muted">Site analysé : ${d.analyse.ok ? [d.analyse.mobile === false ? 's’affiche mal sur téléphone' : 'OK sur téléphone', d.analyse.https === false ? 'non sécurisé' : '', d.analyse.annee ? 'mis à jour en ' + esc(d.analyse.annee) : ''].filter(Boolean).join(', ') : 'injoignable'}</p>` : '';
    const docs = [...r.devis.map(x => `<div class="ctl-ligne"><span><b>Devis ${esc(x.numero)}</b><small>${esc(jourCourt(x.date))} · ${eurC(x.total_ttc)}</small></span><span>${tag([x.statut === 'accepte' ? 'ok' : x.statut === 'envoye' ? 'att' : 'gris', x.statut])}</span></div>`),
      ...r.factures.map(x => `<div class="ctl-ligne"><span><b>Facture ${esc(x.numero)}</b><small>${eurC(x.total_ttc)}${Number(x.reste) > 0 ? ' · reste ' + eurC(x.reste) : ''}${x.echeance ? ' · échéance ' + esc(jourCourt(x.echeance)) : ''}</small></span><span>${tag([x.statut === 'payee' ? 'ok' : Number(x.reste) > 0 ? 'att' : 'gris', x.statut])}</span></div>`)].join('');
    vue(page2(esc(f.nom), 'clients', `
      <div class="crm-tete">${tag(['info', GENRES[f.genre]])} ${GENRES[f.genre] === STATUTS[f.statut]?.[1] ? '' : statutTag(f)} ${f.pro ? tag(['gris', 'Entreprise']) : ''} ${opp ? tag(['ko', 'Ne veut plus de messages']) : ''} ${f.noire ? tag(['ko', 'Liste noire']) : ''} ${f.blanche ? tag(['ok', 'Liste blanche']) : ''}
        <p class="muted petit">${esc(SOURCES[f.source] || f.source)}${f.applis?.length ? ' · applis : ' + esc(f.applis.join(', ')) : ''} · marque ${esc(f.marque)} · fiche créée ${esc(ilYa(f.cree_le))}</p></div>
      <div class="crm-2col">
        <div>${carte('Coordonnées', `<ul class="crm-coord">${f.contact_nom ? `<li>${esc(f.contact_nom)}</li>` : ''}${f.email ? `<li>${esc(f.email)}</li>` : ''}${f.telephone ? `<li>${esc(f.telephone)}</li>` : ''}${f.commune ? `<li>${esc(f.commune)}</li>` : ''}${f.activite ? `<li>${esc(f.activite)}</li>` : ''}${/^https?:\/\//i.test(f.site || '') ? `<li><a href="${esc(f.site)}" target="_blank" rel="noopener">${esc(f.site)}</a></li>` : ''}${roles}</ul>
            ${d.email_invalide ? `<p class="petit muted">Adresse refusée par la messagerie : ${esc(d.email_invalide)}</p>` : ''}${analyse}<div class="actions">${coord}</div>
            <details><summary class="btn btn-s">Modifier</summary>${formFiche(f)}</details>`)}
          ${dispo2 ? carte('Mémoire : cette entreprise a-t-elle déjà été contactée ?', '<div id="crmMemoire" aria-live="polite"><p class="muted">Chargement…</p></div>') : ''}
          ${ap ? carte('Séquence de prospection', sequenceApercu(ap)) : ''}
          ${window.SUIVI?.dispo ? carte('Agenda et affaires', '<div id="csFiche" aria-live="polite"><p class="muted">Chargement…</p></div>') : ''}
          ${carte('Suivi', `<form class="f" id="crmStatut"><div class="ctl-grille-f"><label>Statut<select name="statut" class="champ">${Object.entries(STATUTS).map(([k, [, t]]) => `<option value="${k}" ${f.statut === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
              <label>Précision (facultatif)<input name="note" maxlength="300" placeholder="RDV jeudi 10 h…"></label></div><div class="actions"><button class="btn btn-p">Changer le statut</button></div></form>
            <form class="f" id="crmNote"><div class="ctl-grille-f"><label>Noter<select name="genre" class="champ"><option value="appel">Un appel</option><option value="whatsapp">Un message WhatsApp</option><option value="email">Un email</option><option value="rdv">Un rendez-vous</option><option value="note">Une note</option></select></label>
              <label>Ce qui a été dit<input name="texte" required maxlength="1500" placeholder="Rappeler lundi, veut un devis pour 3 postes…"></label></div><div class="actions"><button class="btn">Noter</button></div></form>
            <form class="f" id="crmRepondre"><div class="ctl-grille-f"><label>Répondre par email<input name="sujet" required maxlength="200" placeholder="Objet de la réponse"></label></div>
              <label>Message<textarea name="corps" required maxlength="6000" rows="5" placeholder="Bonjour, merci pour votre retour…"></textarea></label>
              <div class="actions"><button class="btn btn-p">Envoyer par le robot</button></div>
              <p class="petit muted">Le message part au prochain passage du robot d'envoi, puis il est tracé dans l'historique. STOP et liste noire sont vérifiés avant l'envoi.</p></form>
            <form class="f" id="crmDates"><div class="ctl-grille-f"><label>${f.genre === 'prospect' ? 'Prochain message au plus tôt le' : 'Me rappeler le'}<input name="prochaine_action" type="date" value="${esc(f.prochaine_action || '')}"></label>
              <label>Pas de message automatique avant le<input name="pause_jusqu_a" type="date" value="${esc(f.pause_jusqu_a || '')}"></label></div><div class="actions"><button class="btn">Enregistrer les dates</button></div></form>
            <div class="actions crm-actions">${f.nx_client_id ? `<a class="btn btn-p" href="${GESTION}#/devis" data-nxorg="${esc(r.org_id)}">Faire un devis ou une facture</a>` : `<button type="button" class="btn btn-p" id="crmConvertir">${f.genre === 'prospect' ? 'Devient client : préparer devis et factures' : 'Préparer devis et factures'}</button>`}
              ${opp ? '' : '<button type="button" class="btn btn-danger" id="crmStop">Ne plus contacter</button>'}</div>`)}
          ${!dispo2 && docs ? carte('Devis et factures', `<div class="ctl-liste">${docs}</div>`) : ''}</div>
        <div>${carte('Historique', r.historique.length ? `<ol class="crm-histo">${r.historique.map(h => `<li><span class="tag ${h.auteur === 'client' ? 'ok' : h.auteur === 'equipe' ? 'info' : 'gris'}">${esc(HIST[h.genre] || h.genre)}</span> <span class="crm-h-t">${esc(h.texte)}</span><small>${esc(fmt(h.quand, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }, 'America/Martinique'))}</small></li>`).join('')}</ol>` : '<p class="muted">Rien pour l’instant.</p>')}
          ${r.envois.length ? carte('Messages automatiques', `<div class="ctl-liste">${r.envois.map(e => `<div class="ctl-ligne"><span><b>${esc(e.titre || e.regle)}</b><small>${esc(e.canal === 'whatsapp' ? 'WhatsApp' : 'Email')} · ${esc(e.sujet || (e.modele ? 'message de prospection, composé par le robot' : ''))} · ${esc(quand(e.envoye_le || e.du_le))}${e.erreur ? ' · ' + esc(e.erreur) : ''}</small></span>
              <span class="actions">${tag(ENVOI[e.statut] || ['gris', e.statut])}${e.statut === 'a_valider' ? `<button type="button" class="btn btn-s btn-p" data-envoyer="${esc(e.id)}">Envoyer</button>` : ''}${['attente', 'a_valider'].includes(e.statut) && e.canal !== 'whatsapp' ? `<button type="button" class="btn btn-s" data-ecarter="${esc(e.id)}">Annuler</button>` : ''}
              ${e.canal === 'whatsapp' && e.statut === 'attente' ? `<a class="btn btn-s btn-p" href="${esc(wa(e.destinataire, e.corps))}" target="_blank" rel="noopener" data-wa="1">WhatsApp</a><button type="button" class="btn btn-s" data-fait="${esc(e.id)}">C’est envoyé</button>` : ''}</span></div>`).join('')}</div>`) : ''}</div>
      </div>
      ${dispo2 ? carte('Devis et factures', '<div id="crmFactu" aria-live="polite"><p class="muted">Chargement…</p></div>') : ''}`, '<div class="ctl-droite"><a class="btn btn-s" href="#/clients">Tous les clients</a></div>'));
    const recharger = () => APP.pages.client(id);
    brancherActions(recharger);
    if (dispo2) { chargerMemoire(id); chargerFactu(id, recharger); }
    if (window.SUIVI?.dispo) SUIVI.fiche(f, recharger);
    const clic = $('#app').onclick;
    $('#app').onclick = async e => {
      if (e.target.closest('#crmStop')) {
        if (!await UI.confirmer(`${f.nom} ne recevra plus aucun message automatique (adresse en liste noire). Vous pourrez toujours l’appeler.`, { titre: 'Ne plus contacter', oui: 'Confirmer', non: 'Annuler', danger: true })) return;
        return occupe(e.target, async () => { await rpc('crm_stop', { p_id: id }); toast('C’est noté : plus aucun message automatique.'); recharger(); });
      }
      if (e.target.closest('#crmConvertir')) return occupe(e.target, async () => {
        const c = await rpc('crm_convertir', { p_id: id });
        try { localStorage.setItem('nxOrg', c.org_id); } catch (er) { /* sans stockage, Devis et factures ouvre la première entreprise */ }
        toast('Fiche prête dans Devis et factures.'); recharger();
      });
      return clic(e);
    };
    $('#app').onsubmit = async e => {
      e.preventDefault();
      const fo = e.target, b = fo.querySelector('button');
      if (fo.id === 'crmFicheForm') return enregistrer(fo, id);
      if (fo.id === 'crmStatut') {
        if (fo.statut.value === 'stop') return $('#crmStop')?.click();
        return occupe(b, async () => { await rpc('crm_statut', { p_id: id, p_statut: fo.statut.value, p_note: fo.note.value.trim() || null }); toast('Statut changé.'); recharger(); });
      }
      if (fo.id === 'crmNote') return occupe(b, async () => { await rpc('crm_noter', { p_id: id, p_genre: fo.genre.value, p_texte: fo.texte.value }); toast('Noté.'); recharger(); });
      if (fo.id === 'crmRepondre') {
        if (!await UI.confirmer('Envoyer cet email ? Il partira au prochain passage du robot d\'envoi.', { titre: 'Répondre par email', oui: 'Envoyer', non: 'Annuler' })) return;
        return occupe(b, async () => { await rpc('crm_repondre', { p_id: id, p_sujet: fo.sujet.value, p_corps: fo.corps.value }); toast('En file : il part au prochain passage du robot.'); recharger(); });
      }
      if (fo.id === 'crmDates') return occupe(b, async () => { await rpc('crm_enregistrer', { p_id: id, p: { prochaine_action: fo.prochaine_action.value, pause_jusqu_a: fo.pause_jusqu_a.value } }); toast('Dates enregistrées.'); recharger(); });
    };
  };

  // ------------------------------------------------------------ #/prospection : le robot, l'entonnoir, les emails à valider
  APP.pages.prospection = async () => {
    if (!garde('prospection')) return;
    if (!dispo) return vue(page2('Prospection', 'prospection', INSTALLER));
    attente();
    let t, rg;
    try { [t, rg] = await Promise.all([rpc('crm_tableau'), rpc('crm_regles_liste')]); } catch (err) { return vue(page2('Prospection', 'prospection', UI.erreur('Impossible de charger la prospection. ' + erreur(err)))); }
    const p = t.pipeline || {}, r = t.reglages || {}, af = (t.a_faire || []).filter(x => ['valider_email'].includes(x.genre) || (x.genre === 'appeler' && x.texte.startsWith('A répondu')));
    const etapes = [['nouveau', 'Trouvés'], ['doublon', 'Doublons'], ['contacte', 'Contactés'], ['interesse', 'Intéressés'], ['rdv', 'Rendez-vous'], ['devis', 'Devis'], ['client', 'Gagnés'], ['sans_reponse', 'Sans réponse'], ['perdu', 'Perdus'], ['stop', 'STOP']];
    const seq = rg.regles.find(x => x.code === 'prospect_sequence') || {};
    const bilan = t.robot?.bilan || {};
    const parAppli = Object.entries(t.pipeline_par_appli || {}).filter(([a]) => a !== 'sousou');   // Sousou = particuliers : jamais prospectés
    const studio = Object.entries(t.studio || {}).sort(([a], [b]) => a.localeCompare(b));
    const blocAppli = parAppli.length ? `<div class="ctl-liste">${parAppli.map(([a, c]) => `<a class="ctl-ligne" href="#/clients?genre=prospect&appli=${esc(a)}"><span><b>${esc((APPLIS_F.find(x => x[0] === a) || [a, a])[1])}</b><small>${etapes.filter(([k]) => c[k]).map(([k, x]) => nbFr(c[k]) + ' ' + x.toLowerCase()).join(' · ')}</small></span></a>`).join('')}</div>` : '<p class="muted">Aucun prospect pour le moment.</p>';
    const blocStudio = studio.length ? `<div class="ctl-liste">${studio.map(([a, c]) => `<div class="ctl-ligne"><span><b>${esc(c.nom || a)}</b><small>${esc(c.email || 'pas d’adresse')} · ${(c.reseaux || []).length ? esc(c.reseaux.join(', ')) : 'aucun réseau actif'} · ${nbFr(c.publications_24h || 0)} publication${(c.publications_24h || 0) > 1 ? 's' : ''} en 24 h${c.erreurs_24h ? ' · ' + nbFr(c.erreurs_24h) + ' en erreur' : ''}${c.a_valider ? ' · ' + nbFr(c.a_valider) + ' à valider' : ''} · bilan ${esc(ilYa(c.le))}</small></span>${tag(c.actif === false ? ['gris', 'Inactif'] : ['ok', 'Actif'])}</div>`).join('')}</div>` : '<p class="muted">Studio n’a pas encore envoyé son bilan par appli.</p>';
    vue(page2('Prospection', 'prospection', `
      <div class="crm-entonnoir" id="crmEntonnoir">${etapes.map(([k, x]) => `<a class="crm-etape" href="#/clients?genre=prospect&statut=${k}"><b>${nbFr(p[k] || 0)}</b><span>${x}</span></a>`).join('')}</div>
      ${carte('Le robot de prospection', `<form class="f" id="crmRobot"><div class="ctl-grille-f">
          <label>Mode<select name="mode" class="champ">${Object.entries(MODES).map(([k, x]) => `<option value="${k}" ${r.mode === k ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
          <label>Emails par jour (nouveaux + relances)<input name="par_jour" type="number" min="0" max="80" value="${esc(r.par_jour)}"></label>
          <label class="crm-case"><input type="checkbox" name="blanche_seule" ${r.blanche_seule ? 'checked' : ''}> Seulement les entreprises de ma liste blanche</label></div>
          <div class="actions"><button class="btn btn-p">Enregistrer</button></div></form>
        <ul class="crm-regles-txt"><li>Le robot cherche chaque jour ouvré à 9 h de nouvelles entreprises de Martinique (OpenStreetMap, et l’adresse email sur leur site).</li>
          <li>Il leur écrit du lundi au vendredi entre 8 h et 17 h : 1er message (avec le flyer, sans prix), relance ${esc(seq.delais?.[0] ?? 4)} jours après, dernière relance ${esc(seq.delais?.[1] ?? 7)} jours après.</li>
          <li>Une réponse arrête tout et la fiche passe « Intéressé » (vous êtes prévenu) ; un STOP ou un refus met l’adresse en liste noire. Jamais de particuliers.</li></ul>
        <p class="petit muted">${t.robot?.dernier_postier ? `Dernier passage du robot ${esc(ilYa(t.robot.dernier_postier))}${bilan.le ? ` : ${nbFr(bilan.envoyes)} email${bilan.envoyes > 1 ? 's' : ''} parti${bilan.envoyes > 1 ? 's' : ''}, ${nbFr(bilan.reponses)} réponse${bilan.reponses > 1 ? 's' : ''}, ${nbFr(bilan.echecs)} échec${bilan.echecs > 1 ? 's' : ''}` : ''}.`
          : '<b>Le robot n’est pas encore branché</b> : il faut recoller le moteur Google et lancer « installerCentral » (A-FAIRE.txt).'} ${nbFr(t.prospection_7j)} emails de prospection en 7 jours.</p>`)}
      ${dispo2 ? carte('Envoyés : quelle prospection, par qui, depuis quel compte', '<div id="crmEnvoyes" aria-live="polite"><p class="muted">Chargement…</p></div>') : ''}
      ${carte('Prospects par appli', blocAppli + '<p class="petit muted">Sousou n’apparaît pas : ses membres sont des particuliers, jamais prospectés.</p>')}
      ${carte('Studio, compte par appli', blocStudio + '<p class="petit muted">Bilan envoyé chaque heure par Studio (réseaux actifs, publications des 24 h).</p>')}
      ${carte(`Réponses et emails à valider · ${nbFr(af.length)}`, blocAFaire(af) + (af.some(x => x.genre === 'valider_email') ? '<div class="actions"><button type="button" class="btn btn-p" id="crmToutValider">Tout valider</button></div>' : ''))}
      ${carte('Ajouter des entreprises', `<p>Le robot en trouve tout seul. Pour en ajouter vous-même : <a href="#/clients">Clients › Ajouter une fiche</a> (genre « Prospect »), ou la <a href="outils/prospection.html">recherche avancée</a> (journal officiel, annuaire des entreprises, carte).</p>
        <p class="petit muted">Listes noire et blanche : <a href="#/relances">Relances automatiques</a>.</p>
        <p class="petit muted">Réseau WhatsApp, Tropik, Actu : <a href="outils/reseau.html">valider les annonces et actualités</a>.</p>`)}`,
      `<div class="ctl-droite"><button type="button" class="btn btn-s" id="crmLancer">Mettre à jour maintenant</button></div>`));
    brancherActions(() => APP.pages.prospection());
    if (dispo2) chargerEnvoyes();
    $('#app').onsubmit = async e => {
      e.preventDefault();
      const fo = e.target;
      if (fo.id !== 'crmRobot') return;
      if (fo.mode.value === 'auto' && r.mode !== 'auto' && !await UI.confirmer('En mode automatique, le robot écrit seul aux entreprises trouvées, sans votre validation (sauf les cas douteux).', { titre: 'Mode automatique', oui: 'Activer', non: 'Annuler' })) return;
      occupe(fo.querySelector('button'), async () => { await rpc('crm_reglages_enregistrer', { p: { mode: fo.mode.value, par_jour: Number(fo.par_jour.value), blanche_seule: fo.blanche_seule.checked } }); toast('Réglages du robot enregistrés.'); APP.pages.prospection(); });
    };
  };

  // ------------------------------------------------------------ #/relances : les règles, les textes, la file, les listes
  APP.pages.relances = async () => {
    if (!garde('relances')) return;
    if (!dispo) return vue(page2('Relances automatiques', 'relances', INSTALLER));
    attente();
    const filtre = param().file || 'attente';
    let rg, file;
    try { [rg, file] = await Promise.all([rpc('crm_regles_liste'), rpc('crm_envois_liste', { p_statut: filtre === 'tous' ? null : filtre, p_limite: 100 })]); }
    catch (err) { return vue(page2('Relances automatiques', 'relances', UI.erreur('Impossible de charger les relances. ' + erreur(err)))); }
    const r = rg.reglages || {};
    const regle = g => `<details class="crm-regle"><summary><span><b>${esc(g.titre)}</b><small>${esc(g.explication)}</small></span><span>${tag(g.actif ? ['ok', 'Active'] : ['gris', 'Coupée'])} <small>${nbFr(g.envoyes_30j)} en 30 j</small></span></summary>
      <form class="f" data-regle="${esc(g.code)}"><label class="crm-case"><input type="checkbox" name="actif" ${g.actif ? 'checked' : ''}> Règle active</label>
        ${g.code === 'prospect_sequence' || g.code === 'resume_quotidien' || g.delais.length ? `<div class="ctl-grille-f"><label>${g.code === 'resume_quotidien' ? 'Heure d’envoi (à partir de)' : g.code === 'demande_nouvelle' ? 'Après combien d’heures' : 'Délais en jours (séparés par des virgules)'}<input name="delais" value="${esc(g.delais.join(', '))}" pattern="[0-9 ,]+"></label>
        ${g.appeler_apres != null ? `<label>« À appeler » après (jours)<input name="appeler_apres" type="number" min="1" max="400" value="${esc(g.appeler_apres)}"></label>` : ''}</div>` : ''}
        ${g.sujet != null ? `<label>Objet<input name="sujet" maxlength="200" value="${esc(g.sujet)}"></label><label>Texte<textarea name="corps" maxlength="3000" rows="8">${esc(g.corps)}</textarea></label>
          <p class="petit muted">Mots remplacés automatiquement : {prenom} {nom} {numero} {montant} {date} {lien} {marque} {signature}</p>` : g.code === 'prospect_sequence' ? '<p class="petit muted">Les 3 messages de prospection sont écrits par le robot selon l’activité de l’entreprise (sans prix, avec le lien STOP).</p>' : ''}
        <div class="actions"><button class="btn btn-p">Enregistrer</button></div></form></details>`;
    const ongletsFile = [['attente', 'En attente'], ['a_valider', 'À valider'], ['envoye', 'Partis'], ['erreur', 'Échecs'], ['tous', 'Tout']];
    vue(page2('Relances automatiques', 'relances', `
      <p class="muted">Le robot relance à votre place : prospects, devis et factures, inscriptions pas terminées, avis, anciens clients. Garde-fous : jamais deux messages à la même personne en moins de 3 jours, STOP et liste noire respectés partout, pas d’email le dimanche ni la nuit.</p>
      ${carte('Les règles', `<div class="crm-regles">${rg.regles.map(regle).join('')}</div>`)}
      ${dispo2 ? carte('Mémoire des lieux et comptes d’envoi', '<div id="crmReglages2"></div>') : ''}
      ${carte('Liens utilisés dans les messages', `<form class="f" id="crmLiens"><div class="ctl-grille-f">
          <label>Lien « Laisser un avis » de votre fiche Google<input name="avis_url" type="url" placeholder="https://g.page/r/…/review" value="${esc(r.avis_url || '')}"></label>
          <label>Lien pour prendre rendez-vous<input name="lien_rdv" type="url" required value="${esc(r.lien_rdv || 'https://ilo-tech.com/')}"></label></div>
          <p class="petit muted">Sans lien d’avis, la demande d’avis ne part pas.</p><div class="actions"><button class="btn btn-p">Enregistrer</button></div></form>`)}
      ${carte('La file des messages', `<div class="puces" role="group" aria-label="File">${ongletsFile.map(([k, x]) => `<a href="#/relances?file=${k}" class="${filtre === k ? 'on' : ''}">${x}</a>`).join('')}</div>
        ${file.length ? `<div class="ctl-liste" id="crmFile">${file.map(e => `<div class="ctl-ligne"><span><b>${esc(e.nom || (e.canal === 'equipe' ? 'Équipe' : e.destinataire))}</b><small>${esc(e.titre || e.regle)} · ${esc(e.canal === 'whatsapp' ? 'WhatsApp' : e.canal === 'equipe' ? 'email à l’équipe' : 'email')} · ${esc(e.sujet || (e.modele ? 'composé par le robot' : ''))} · ${esc(quand(e.envoye_le || e.du_le))}${e.erreur ? ' · ' + esc(e.erreur) : ''}</small></span>
            <span class="actions">${tag(ENVOI[e.statut] || ['gris', e.statut])}${e.statut === 'a_valider' ? `<button type="button" class="btn btn-s btn-p" data-envoyer="${esc(e.id)}">Envoyer</button>` : ''}${['attente', 'a_valider', 'erreur'].includes(e.statut) ? `<button type="button" class="btn btn-s" data-ecarter="${esc(e.id)}">Annuler</button>` : ''}${e.fiche_id ? `<a class="btn btn-s" href="#/client/${esc(e.fiche_id)}">Fiche</a>` : ''}</span></div>`).join('')}</div>`
          : UI.vide('Rien ici', filtre === 'attente' ? 'Aucun message n’attend le robot.' : 'Aucun message dans cette catégorie.')}`)}
      ${carte('Listes noire et blanche', `<p class="petit muted">Liste noire : plus jamais contactés (email, @domaine ou nom d’entreprise). Liste blanche : entreprises à contacter en priorité.</p>
        <form class="f" id="crmListe"><div class="ctl-grille-f"><label>Adresse, @domaine ou nom<input name="valeur" required maxlength="200" placeholder="contact@exemple.fr, @exemple.fr ou Nom SARL"></label>
          <label>Liste<select name="liste" class="champ"><option value="noire">Noire (ne jamais contacter)</option><option value="blanche">Blanche (prioritaire)</option></select></label></div><div class="actions"><button class="btn">Ajouter</button></div></form>
        ${rg.listes.length ? `<div class="ctl-liste" id="crmListes">${rg.listes.slice(0, 200).map(l => `<div class="ctl-ligne"><span><b>${esc(l.valeur)}</b><small>${esc(l.raison || '')} · ${esc(ilYa(l.cree_le))}</small></span><span class="actions">${tag(l.liste === 'noire' ? ['ko', 'Noire'] : ['ok', 'Blanche'])}<button type="button" class="btn btn-s" data-retirer="${esc(l.valeur)}" data-liste="${esc(l.liste)}">Retirer</button></span></div>`).join('')}</div>` : '<p class="muted">Les deux listes sont vides.</p>'}`)}`,
      `<div class="ctl-droite"><button type="button" class="btn btn-s" id="crmLancer">Calculer les relances maintenant</button></div>`));
    const recharger = () => APP.pages.relances();
    brancherActions(recharger);
    if (dispo2) formReglages2(r, recharger);
    const clic = $('#app').onclick;
    $('#app').onclick = async e => {
      const b = e.target.closest('[data-retirer]');
      if (b) return occupe(b, async () => { await rpc('crm_listes_modifier', { p_liste: b.dataset.liste, p_valeurs: [b.dataset.retirer], p_ajouter: false }); toast('Retiré de la liste.'); recharger(); });
      return clic(e);
    };
    $('#app').onsubmit = async e => {
      e.preventDefault();
      const fo = e.target, b = fo.querySelector('button');
      if (fo.dataset.regle) {
        const delais = fo.delais ? fo.delais.value.split(/[ ,]+/).filter(Boolean).map(Number) : null;
        return occupe(b, async () => { await rpc('crm_regle_maj', { p_code: fo.dataset.regle, p_actif: fo.actif.checked, p_delais: delais, p_appeler_apres: fo.appeler_apres ? Number(fo.appeler_apres.value) : null, p_sujet: fo.sujet?.value ?? null, p_corps: fo.corps?.value ?? null }); toast('Règle enregistrée.'); recharger(); });
      }
      if (fo.id === 'crmLiens') return occupe(b, async () => { await rpc('crm_reglages_enregistrer', { p: { avis_url: fo.avis_url.value.trim(), lien_rdv: fo.lien_rdv.value.trim() } }); toast('Liens enregistrés.'); recharger(); });
      if (fo.id === 'crmListe') return occupe(b, async () => { await rpc('crm_listes_modifier', { p_liste: fo.liste.value, p_valeurs: [fo.valeur.value], p_ajouter: true }); toast('Ajouté à la liste.'); recharger(); });
    };
  };

  // ============================================================ suite du CRM (09/12/2026, commun/central_crm2.sql)
  // Prospection tracée et mémoire des lieux ; suivi de facturation. Tout est construit par DOM (textContent) : aucune donnée n'entre par innerHTML.
  const h = (nom, att, ...enfants) => {
    const el = document.createElement(nom);
    for (const [k, v] of Object.entries(att || {})) { if (v === false || v == null) continue; if (k === 'texte') el.textContent = v; else if (k in el && k !== 'list') try { el[k] = v; } catch (e) { el.setAttribute(k, v); } else el.setAttribute(k, v); }
    for (const e of enfants.flat()) if (e != null && e !== false) el.append(e);
    return el;
  };
  const tagEl = ([ton, t]) => h('span', { className: 'tag ' + ton, texte: t });
  const lienEl = (href, t, cls) => h('a', { href, className: cls || '', texte: t });
  const eur = n => Number(n || 0).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
  const jourLong = d => d ? fmt(d, { day: 'numeric', month: 'short', year: 'numeric' }, 'America/Martinique') : '—';
  const heureLong = d => d ? fmt(d, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }, 'America/Martinique') : '—';
  const ETAT_F = { brouillon: ['gris', 'Brouillon'], a_payer: ['info', 'À payer'], en_retard: ['ko', 'En retard'], partielle: ['att', 'Payée partiellement'], payee: ['ok', 'Payée'], annulee: ['gris', 'Annulée'], avoir: ['info', 'Avoir'] };
  const ST_DEVIS = { brouillon: ['gris', 'Brouillon'], envoye: ['att', 'Envoyé, sans réponse'], accepte: ['ok', 'Accepté'], refuse: ['ko', 'Refusé'], expire: ['gris', 'Expiré'] };
  const ST_ENVOI2 = { envoye: ['ok', 'Envoyé'], erreur: ['ko', 'Erreur'], annule: ['gris', 'Annulé'] };
  const MOTIF = { repos: 'le lieu a été contacté il y a peu (repos en cours)', limite: '2 personnes de cette entreprise ont déjà été contactées', jamais: 'STOP, refus ou liste noire : jamais de message' };
  const MOYENS = { virement: 'Virement', carte: 'Carte', especes: 'Espèces', cheque: 'Chèque', prelevement: 'Prélèvement', autre: 'Autre' };
  const tableau = (legende, entetes, lignes, vide) => {
    if (!lignes.length) return h('p', { className: 'muted', texte: vide });
    return h('div', { className: 'crm-table-zone', role: 'region', tabIndex: 0, 'aria-label': legende },
      h('table', { className: 'crm-table' }, h('caption', { className: 'cache-visuel', texte: legende }),
        h('thead', {}, h('tr', {}, entetes.map(t => h('th', { scope: 'col', texte: t })))),
        h('tbody', {}, lignes.map(l => h('tr', {}, l.map(c => h('td', {}, c)))))));
  };
  const champ = (libelle, input) => h('label', {}, libelle, input);
  const kpiEl = (titre, valeur, sous, ton) => h('div', { className: 'ctl-kpi' + (ton ? ' crm-kpi-' + ton : '') }, h('span', { texte: titre }), h('b', { texte: valeur }), h('small', { texte: sous || '' }));
  const messageErreur = (zone, err, txt) => { zone.replaceChildren(h('p', { className: 'muted', texte: txt + ' ' + erreur(err) })); };

  // ---------------------------------------------- #/prospection : section « Envoyés »
  const chargerEnvoyes = async () => {
    const zone = $('#crmEnvoyes'); if (!zone) return;
    const filtres = { p_expediteur: null, p_marque: null, p_du: null, p_au: null, p_tout: false };
    const afficher = async () => {
      let r;
      try { r = await rpc('crm_envois_suivi', { ...filtres, p_limite: 200 }); } catch (err) { return messageErreur(zone, err, 'Impossible de charger les envois.'); }
      const sel = (nom, lib, vals, cur) => h('select', { name: nom, className: 'champ', 'aria-label': lib }, h('option', { value: '', texte: lib }), vals.map(v => h('option', { value: v, texte: v, selected: v === cur })));
      const fo = h('form', { className: 'crm-filtres-env', role: 'search', 'aria-label': 'Filtrer les envois' },
        sel('expediteur', 'Tous les comptes', r.expediteurs || [], filtres.p_expediteur), sel('marque', 'Toutes les marques', r.marques || [], filtres.p_marque),
        champ('Du', h('input', { name: 'du', type: 'date', className: 'champ', value: filtres.p_du || '' })), champ('Au', h('input', { name: 'au', type: 'date', className: 'champ', value: filtres.p_au || '' })),
        h('label', { className: 'crm-case' }, h('input', { type: 'checkbox', name: 'tout', checked: filtres.p_tout }), ' Aussi les relances clients'),
        h('button', { className: 'btn', texte: 'Filtrer' }));
      fo.addEventListener('submit', ev => {
        ev.preventDefault();
        Object.assign(filtres, { p_expediteur: fo.expediteur.value || null, p_marque: fo.marque.value || null, p_du: fo.du.value || null, p_au: fo.au.value || null, p_tout: fo.tout.checked });
        afficher();
      });
      const compteurs = r.compteurs || [];
      const cpt = compteurs.length ? tableau('Messages envoyés par compte', ['Compte d’envoi', 'Aujourd’hui', '7 jours', '30 jours', 'Erreurs (7 j)'],
        compteurs.map(c => [c.expediteur, nbFr(c.aujourd_hui), nbFr(c.sept_jours), nbFr(c.trente_jours), nbFr(c.erreurs_7j)]), '') : h('p', { className: 'muted', texte: 'Aucun message envoyé pour le moment.' });
      const lignes = (r.lignes || []).map(l => [heureLong(l.quand), l.fiche_id ? lienEl('#/client/' + l.fiche_id, l.nom || 'Fiche') : (l.nom || '—'), l.marque || '—', l.etape || '—', l.expediteur || 'inconnu',
        l.par || 'Robot', h('span', {}, tagEl(ST_ENVOI2[l.statut] || ['gris', l.statut]), l.erreur ? h('small', { texte: ' ' + l.erreur }) : null)]);
      zone.replaceChildren(cpt, fo,
        tableau('Messages envoyés, en erreur ou annulés', ['Date', 'Entreprise', 'Marque', 'Étape', 'Compte d’envoi', 'Par qui', 'Statut'], lignes, 'Aucun envoi ne correspond à ces filtres.'),
        h('p', { className: 'petit muted', texte: 'Par qui : « Robot » = envoi automatique ; sinon le membre de l’équipe qui a validé ou envoyé à la main. Un lieu déjà contacté ne reçoit pas de nouveau 1er message avant la fin du repos (réglages : Relances automatiques).' }));
    };
    await afficher();
  };

  // ---------------------------------------------- #/relances : réglages de la mémoire et des comptes d'envoi
  const formReglages2 = (r, recharger) => {
    const zone = $('#crmReglages2'); if (!zone) return;
    const exp = Object.entries(r.expediteurs || {}).map(([k, v]) => k + ' = ' + v).join('\n');
    const fo = h('form', { className: 'f', id: 'crmMemReglages' }, h('div', { className: 'ctl-grille-f' },
      champ('Repos d’un lieu (jours) : pas de nouveau 1er message avant', h('input', { name: 'repos', type: 'number', min: 1, max: 3650, required: true, value: r.repos_lieu_jours ?? 180 })),
      champ('Messages par jour et par compte d’envoi', h('input', { name: 'par', type: 'number', min: 0, max: 80, required: true, value: r.par_jour_expediteur ?? 15 }))),
      champ('Compte d’envoi de chaque marque (une ligne : marque = adresse)', h('textarea', { name: 'exp', rows: 4, maxLength: 800, value: exp, placeholder: 'ilotech = contact@ilo-tech.com' })),
      h('p', { className: 'petit muted', texte: 'Une entreprise déjà contactée par n’importe quel compte ne reçoit plus de 1er message avant la fin du repos ; seulement des relances. Au plus 2 personnes par entreprise. STOP et refus : jamais.' }),
      h('div', { className: 'actions' }, h('button', { className: 'btn btn-p', texte: 'Enregistrer' })));
    fo.addEventListener('submit', ev => {
      ev.preventDefault();
      const map = {};
      for (const ligne of fo.exp.value.split('\n')) { const m = ligne.match(/^\s*([a-z0-9]{2,30})\s*=\s*(\S+)\s*$/i); if (m) map[m[1].toLowerCase()] = m[2]; else if (ligne.trim()) return toast('Ligne non comprise : « ' + ligne.trim() + ' ». Écrivez marque = adresse.', true); }
      occupe(fo.querySelector('button'), async () => {
        await rpc('crm_reglages_enregistrer', { p: { repos_lieu_jours: Number(fo.repos.value), par_jour_expediteur: Number(fo.par.value), expediteurs: map } });
        toast('Réglages enregistrés.'); recharger();
      });
    });
    zone.replaceChildren(fo);
  };

  // ---------------------------------------------- #/client/<id> : encadré « Mémoire »
  const chargerMemoire = async id => {
    const zone = $('#crmMemoire'); if (!zone) return;
    let m;
    try { m = await rpc('crm_fiche_memoire', { p_id: id }); } catch (err) { return messageErreur(zone, err, 'Mémoire indisponible.'); }
    const autres = (m.contacts || []).filter(c => !c.soi), soi = (m.contacts || []).find(c => c.soi), ctl = m.controle || {};
    const qui = c => `le ${jourLong(c.premier_le)} par ${c.expediteur || 'un compte inconnu'}${c.par ? ' (envoyé par ' + c.par + ')' : ''}${c.marque ? ' · marque ' + c.marque : ''}`;
    const el = [];
    if (m.origine) el.push(h('div', { className: 'bandeau att' }, h('span', {}, h('b', { texte: 'Doublon : ' }), `pas de nouveau 1er message (${MOTIF[m.origine.motif] || 'déjà contacté'}). Les relances continuent sur la fiche d’origine : `, m.origine.id ? lienEl('#/client/' + m.origine.id, m.origine.nom || 'fiche d’origine') : '')));
    if (soi) el.push(h('p', { texte: `Cette fiche : 1er message ${qui(soi)} · ${nbFr(soi.messages)} message${soi.messages > 1 ? 's' : ''}.` }));
    if (autres.length) el.push(h('ul', { className: 'crm-coord' }, autres.map(c => h('li', {}, `Même entreprise déjà contactée ${qui(c)}, fiche `, lienEl('#/client/' + c.fiche_id, c.nom || 'fiche'), ` · ${nbFr(c.messages)} message${c.messages > 1 ? 's' : ''}`, c.stop ? [' ', tagEl(['ko', 'STOP'])] : null))));
    else if (!soi) el.push(h('p', { className: 'muted', texte: 'Cette entreprise n’a jamais reçu de message de prospection.' }));
    if (ctl.bloque && !m.origine) el.push(h('p', {}, tagEl(['att', 'Nouveau 1er message refusé']), ' ' + (MOTIF[ctl.motif] || '') + (ctl.repos_jusqu_a && ctl.motif === 'repos' ? ' jusqu’au ' + jourLong(ctl.repos_jusqu_a) : '') + '.'));
    if ((m.doublons || []).length) el.push(h('div', {}, h('b', { texte: 'Fiches en doublon liées' }), h('ul', { className: 'crm-coord' }, m.doublons.map(d => h('li', {}, lienEl('#/client/' + d.id, d.nom), ' · ' + (MOTIF[d.motif] || ''))))));
    zone.replaceChildren(...el);
  };

  // ---------------------------------------------- #/client/<id> : « Devis et factures » et carnets
  const formCarnet = (id, entreprises, apres) => {
    const fo = h('form', { className: 'f crm-form', id: 'crmCarnet' }, h('div', { className: 'ctl-grille-f' },
      champ('Entreprise qui a écrit la page', h('select', { name: 'org_id', className: 'champ', required: true }, entreprises.map(e => h('option', { value: e.org_id, texte: e.nom })))),
      champ('Carnet (ex. Carnet 3)', h('input', { name: 'carnet', required: true, maxLength: 60 })), champ('Page ou numéro', h('input', { name: 'page', maxLength: 40 })),
      champ('Date', h('input', { name: 'date', type: 'date' })), champ('Objet', h('input', { name: 'objet', maxLength: 200 })),
      champ('Montant (€)', h('input', { name: 'montant', type: 'number', min: 0, step: '0.01', required: true, inputMode: 'decimal' })),
      champ('Moyen de paiement', h('select', { name: 'moyen', className: 'champ' }, h('option', { value: '', texte: '—' }), Object.entries(MOYENS).map(([k, t]) => h('option', { value: k, texte: t })))),
      champ('Photo de la page (adresse https, facultatif)', h('input', { name: 'photo_url', type: 'url', maxLength: 300, placeholder: 'https://' })),
      h('label', { className: 'crm-case' }, h('input', { type: 'checkbox', name: 'paye' }), ' Déjà payé')),
      champ('Notes', h('textarea', { name: 'notes', maxLength: 2000 })), h('div', { className: 'actions' }, h('button', { className: 'btn btn-p', texte: 'Ajouter cette page' })));
    fo.addEventListener('submit', ev => {
      ev.preventDefault();
      const v = k => fo.elements[k].value.trim();
      occupe(fo.querySelector('button'), async () => {
        await rpc('crm_carnet_ajouter', { p_fiche: id, p: { org_id: v('org_id'), carnet: v('carnet'), page: v('page'), date: v('date'), objet: v('objet'), montant: Number(v('montant')), paye: fo.elements.paye.checked, moyen: v('moyen'), photo_url: v('photo_url'), notes: v('notes') } });
        toast('Page de carnet ajoutée.'); apres();
      });
    });
    return h('details', { className: 'crm-carnet-ajout' }, h('summary', { className: 'btn', texte: 'Ajouter une page de carnet' }), fo);
  };
  const chargerFactu = async (id, apres) => {
    const zone = $('#crmFactu'); if (!zone) return;
    let r;
    try { r = await rpc('crm_fiche_facturation', { p_id: id }); } catch (err) { return messageErreur(zone, err, 'Suivi de facturation indisponible.'); }
    const t = r.totaux || {}, el = [];
    el.push(h('div', { className: 'ctl-kpis crm-kpis-fact' }, kpiEl('Facturé', eur(t.facture), 'factures et carnets'), kpiEl('Encaissé', eur(t.encaisse), ''), kpiEl('Reste dû', eur(t.reste_du), `${nbFr(t.en_retard?.nb)} en retard : ${eur(t.en_retard?.montant)}`, t.en_retard?.nb ? 'ko' : ''),
      kpiEl('Devis en attente', nbFr(t.devis_en_attente?.nb), eur(t.devis_en_attente?.montant)), kpiEl('Acceptés, pas facturés', nbFr(t.devis_acceptes_non_factures?.nb), eur(t.devis_acceptes_non_factures?.montant), t.devis_acceptes_non_factures?.nb ? 'att' : '')));
    const doc = (numero, lien) => lien ? h('a', { href: lien, target: '_blank', rel: 'noopener', texte: numero || 'Document' }) : (numero || '—');
    el.push(h('h3', { className: 'crm-h3', texte: 'Devis' }), tableau('Devis', ['Numéro', 'Entreprise', 'Objet', 'Date', 'Total', 'Statut', 'Facture liée'],
      (r.devis || []).map(d => [doc(d.numero, d.lien), d.entreprise, d.objet || '—', jourLong(d.date), eur(d.total_ttc), tagEl(ST_DEVIS[d.statut] || ['gris', d.statut]),
        d.facture_numero ? h('span', {}, d.facture_numero + ' ', tagEl(ETAT_F[d.facture_etat] || ['gris', d.facture_etat || ''])) : (d.statut === 'accepte' ? tagEl(['att', 'Pas encore facturé']) : '—')]), 'Aucun devis.'));
    el.push(h('h3', { className: 'crm-h3', texte: 'Factures et avoirs' }), tableau('Factures et avoirs', ['Numéro', 'Entreprise', 'Devis', 'Total', 'Payé', 'Reste', 'Échéance', 'Statut', 'Modifiée'],
      (r.factures || []).map(f => [h('span', {}, doc((f.type === 'avoir' ? 'Avoir ' : '') + f.numero, f.lien), f.origine_numero ? h('small', { texte: ' sur ' + f.origine_numero }) : null, f.avoir ? h('small', { texte: ' · avoir ' + f.avoir.numero + ' (' + eur(f.avoir.total_ttc) + ')' }) : null),
        f.entreprise, f.devis_numero || '—', eur(f.total_ttc), eur(f.paye), eur(f.reste), f.echeance ? jourLong(f.echeance) : '—', tagEl(ETAT_F[f.etat] || ['gris', f.etat]),
        f.modifiee ? `${nbFr(f.modifiee)} fois, dernière le ${jourLong(f.derniere_modif)}` : 'Non']), 'Aucune facture.'));
    el.push(h('h3', { className: 'crm-h3', texte: 'Paiements' }), tableau('Paiements', ['Date', 'Facture', 'Entreprise', 'Moyen', 'Montant'],
      (r.paiements || []).map(p => [jourLong(p.date), p.facture_numero || '—', p.entreprise, MOYENS[p.moyen] || p.moyen, eur(p.montant)]), 'Aucun paiement enregistré.'));
    el.push(h('h3', { className: 'crm-h3', texte: 'Carnets à souches (reçus écrits à la main)' }), tableau('Pages de carnet', ['Carnet', 'Page', 'Date', 'Entreprise', 'Objet', 'Montant', 'Statut', 'Actions'],
      (r.carnets || []).map(k => [k.carnet, k.page || '—', jourLong(k.date), k.entreprise, h('span', {}, k.objet || '—', k.photo_url ? [' · ', h('a', { href: k.photo_url, target: '_blank', rel: 'noopener', texte: 'photo' })] : null), eur(k.montant),
        tagEl(k.paye ? ['ok', 'Payé' + (k.moyen ? ' (' + (MOYENS[k.moyen] || k.moyen).toLowerCase() + ')' : '')] : ['att', 'À payer']),
        h('span', { className: 'actions' }, h('button', { type: 'button', className: 'btn btn-s', texte: k.paye ? 'Marquer à payer' : 'Marquer payé', onclick: ev => occupe(ev.currentTarget, async () => { await rpc('crm_carnet_modifier', { p_id: k.id, p: { paye: !k.paye } }); toast('Carnet mis à jour.'); apres(); }) }),
          h('button', { type: 'button', className: 'btn btn-s btn-danger', texte: 'Supprimer', onclick: async ev => {
            if (!await UI.confirmer(`Supprimer la page ${k.page || ''} du « ${k.carnet} » (${eur(k.montant)}) ? Une trace reste dans l’historique.`, { titre: 'Supprimer', oui: 'Supprimer', non: 'Garder', danger: true })) return;
            occupe(ev.target, async () => { await rpc('crm_carnet_supprimer', { p_id: k.id }); toast('Page supprimée.'); apres(); });
          } }))]), 'Aucune page de carnet.'));
    el.push(formCarnet(id, r.entreprises || [], apres));
    zone.replaceChildren(...el);
  };

  // ---------------------------------------------- #/facturation : vue d'ensemble
  APP.pages.facturation = async () => {
    if (!garde('facturation')) return;
    if (!dispo || !dispo2) return vue(page2('Suivi des factures', 'facturation', INSTALLER.replace('central_crm.sql', 'central_crm2.sql')));
    attente();
    let t;
    try { t = await rpc('crm_facturation_tableau'); } catch (err) { return vue(page2('Suivi des factures', 'facturation', UI.erreur('Impossible de charger le suivi. ' + erreur(err)))); }
    vue(page2('Suivi des factures', 'facturation', '<div id="crmFacturation"></div>'));
    const T = t.total || {}, zone = $('#crmFacturation');
    const lienFiche = (fid, nom) => fid ? lienEl('#/client/' + fid, nom || 'Fiche') : (nom || '—');
    const carteEl = (titre, ...corps) => h('section', { className: 'ctl-carte' }, h('h2', { texte: titre }), ...corps);
    zone.replaceChildren(
      h('div', { className: 'ctl-kpis', id: 'crmFactChiffres' }, kpiEl('À encaisser', eur(T.a_encaisser), `${nbFr(T.nb_a_encaisser)} facture${T.nb_a_encaisser > 1 ? 's' : ''}`),
        kpiEl('En retard', nbFr(T.en_retard?.nb), eur(T.en_retard?.montant), T.en_retard?.nb ? 'ko' : ''), kpiEl('Devis acceptés, pas facturés', nbFr(T.acceptes_non_factures?.nb), eur(T.acceptes_non_factures?.montant), T.acceptes_non_factures?.nb ? 'att' : ''),
        kpiEl('Devis sans réponse', nbFr(T.sans_reponse?.nb), eur(T.sans_reponse?.montant)), kpiEl('Factures modifiées (30 j)', nbFr(T.modifiees), ''), kpiEl('Carnets non payés', nbFr(T.carnets_non_payes?.nb), eur(T.carnets_non_payes?.montant))),
      carteEl('Par entreprise', tableau('Chiffres par entreprise', ['Entreprise', 'À encaisser', 'En retard', 'Acceptés non facturés', 'Devis sans réponse', 'Modifiées', 'Carnets non payés'],
        (t.entreprises || []).map(e => [e.nom, eur(e.a_encaisser), `${nbFr(e.en_retard.nb)} · ${eur(e.en_retard.montant)}`, `${nbFr(e.acceptes_non_factures.nb)} · ${eur(e.acceptes_non_factures.montant)}`, `${nbFr(e.sans_reponse.nb)} · ${eur(e.sans_reponse.montant)}`, nbFr(e.modifiees), `${nbFr(e.carnets_non_payes.nb)} · ${eur(e.carnets_non_payes.montant)}`]), 'Aucune entreprise interne.')),
      carteEl('Factures en retard', tableau('Factures en retard', ['Facture', 'Entreprise', 'Client', 'Reste', 'Échéance', 'Retard'],
        (t.liste_en_retard || []).map(f => [f.numero, f.entreprise, lienFiche(f.fiche_id, f.client), eur(f.reste), jourLong(f.echeance), `${nbFr(f.jours)} jour${f.jours > 1 ? 's' : ''}`]), 'Aucune facture en retard.')),
      carteEl('Devis acceptés, pas encore facturés', tableau('Devis acceptés non facturés', ['Devis', 'Entreprise', 'Client', 'Total', 'Date'],
        (t.liste_acceptes || []).map(d => [d.numero, d.entreprise, lienFiche(d.fiche_id, d.client), eur(d.total_ttc), jourLong(d.date)]), 'Tous les devis acceptés sont facturés.')),
      carteEl('Devis envoyés sans réponse', tableau('Devis sans réponse', ['Devis', 'Entreprise', 'Client', 'Total', 'Envoyé depuis'],
        (t.liste_sans_reponse || []).map(d => [d.numero, d.entreprise, lienFiche(d.fiche_id, d.client), eur(d.total_ttc), `${nbFr(d.jours)} jour${d.jours > 1 ? 's' : ''}`]), 'Aucun devis en attente de réponse.')),
      carteEl('Factures modifiées récemment', tableau('Factures modifiées', ['Document', 'Entreprise', 'Client', 'Modifications', 'Dernière'],
        (t.liste_modifiees || []).map(f => [(f.type === 'avoir' ? 'Avoir ' : 'Facture ') + f.numero, f.entreprise, lienFiche(f.fiche_id, f.client), nbFr(f.modifiee), heureLong(f.derniere_modif)]), 'Aucune modification ces 30 derniers jours.')),
      carteEl('Carnets non payés', tableau('Pages de carnet non payées', ['Carnet', 'Page', 'Date', 'Entreprise', 'Client', 'Montant'],
        (t.liste_carnets || []).map(k => [k.carnet, k.page || '—', jourLong(k.date), k.entreprise, lienFiche(k.fiche_id, k.client), eur(k.montant)]), 'Aucune page de carnet à encaisser.')),
      h('p', { className: 'petit muted', texte: 'Montants calculés par la base. Pour une fiche précise : Clients › la fiche › « Devis et factures ». « Modifiée » = évènements enregistrés dans le journal NEXORA après la création.' }));
  };

  // tableau de bord : une ligne « À faire » (central.js) ; pastille du menu
  const resumeAccueil = async () => {
    if (!dispo) return null;
    try { const t = await rpc('crm_tableau'); majCompteurs({ clients: (t.a_faire || []).length }); return t; } catch (e) { return null; }
  };
  return { get dispo() { return dispo; }, get dispo2() { return dispo2; }, sonder, resumeAccueil, blocAFaire, brancherActions };
})();
