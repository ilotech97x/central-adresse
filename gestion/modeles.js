/* NEXORA — modèles de devis et de factures (modeles.sql) : liste, éditeur de lignes libres, « créer depuis un modèle », « enregistrer comme modèle »,
   envoi à un partenaire par lien (copier, email, WhatsApp : rien n'est envoyé automatiquement) et page d'aperçu / import du lien (#/modele/<jeton>).
   Tout le code est dans une fonction : aucun nom global de plus, donc aucune collision avec les autres fichiers NEXORA (portée commune).
   Les totaux ne sont jamais calculés ici : la base recalcule à la création du devis ou de la facture. Les actions passent par un seul écouteur
   (attributs data-mod) : pas de JS en ligne (CSP), pas de gestionnaire à rebrancher à chaque page. */
'use strict';
(() => {
  const TYPES = { devis: ['info', 'Devis'], facture: ['violet', 'Facture'], les_deux: ['ok', 'Devis et facture'] };
  const UNITES = ['unité', 'heure', 'jour', 'forfait', 'm²', 'm', 'mois', 'kg', 'lot'];
  const droitEcrire = () => peut('ventes') || peut('facturation');
  const lien = j => adresseClient() + '#/modele/' + j;
  const rpc = (f, a) => q(sb.rpc(f, a));
  const nbLignes = m => (m.lignes || []).length;

  // ------------------------------------------------------------ éditeur de lignes
  const ligneHtml = (l, ro) => `<div class="mod-ligne" role="group">
    <label class="c6">Désignation<input name="designation" required maxlength="500" value="${esc(l.designation)}" ${ro ? 'disabled' : ''}></label>
    <label class="c3">Section (facultatif)<input name="section" maxlength="120" list="modSections" value="${esc(l.section || '')}" ${ro ? 'disabled' : ''}></label>
    <label class="c3">Catégorie<select name="categorie" ${ro ? 'disabled' : ''}>${optsCat(l.categorie)}</select></label>
    <label class="c2">Quantité<input name="quantite" type="number" step="0.001" value="${esc(l.quantite ?? 1)}" ${ro ? 'disabled' : ''}></label>
    <label class="c2">Unité<input name="unite" maxlength="20" list="modUnites" value="${esc(l.unite ?? 'unité')}" ${ro ? 'disabled' : ''}></label>
    <label class="c2">Prix HT<input name="prix_ht" type="number" step="0.01" value="${esc(l.prix_ht ?? 0)}" ${ro ? 'disabled' : ''}></label>
    <label class="c2">Remise %<input name="remise_pct" type="number" min="0" max="100" step="0.01" value="${esc(l.remise_pct ?? 0)}" ${ro ? 'disabled' : ''}></label>
    <label class="c2">TVA %<input name="taux_tva" type="number" min="0" max="100" step="0.1" value="${ORG.franchise_tva ? 0 : esc(l.taux_tva ?? ORG.taux_tva_defaut)}" ${ro || ORG.franchise_tva ? 'disabled' : ''}></label>
    <label class="c2 case mod-opt"><input type="checkbox" name="optionnelle" ${l.optionnelle ? 'checked' : ''} ${ro ? 'disabled' : ''}> Optionnelle</label>
    ${ro ? '' : `<div class="c12 actions"><button type="button" class="btn mod-b" data-mod="haut" aria-label="Monter la ligne">↑</button><button type="button" class="btn mod-b" data-mod="bas" aria-label="Descendre la ligne">↓</button>
      <button type="button" class="btn mod-b" data-mod="plus-ici">+ Ligne dessous</button><button type="button" class="btn btn-ko mod-b" data-mod="moins" aria-label="Retirer la ligne">× Retirer</button></div>`}</div>`;
  const numeroter = () => $$('.mod-ligne').forEach((r, i) => { r.setAttribute('aria-label', `Ligne ${i + 1}`); });
  const lireLignes = () => $$('.mod-ligne').map(r => {
    const v = n => r.querySelector(`[name="${n}"]`), num = (n, d) => v(n).value === '' ? d : Number(v(n).value);
    const o = { designation: v('designation').value.trim(), quantite: num('quantite', 1), unite: v('unite').value.trim(), prix_ht: num('prix_ht', 0), remise_pct: num('remise_pct', 0),
      categorie: v('categorie').value, optionnelle: v('optionnelle').checked };
    if (!ORG.franchise_tva && v('taux_tva').value !== '') o.taux_tva = Number(v('taux_tva').value);
    const s = v('section').value.trim(); if (s) o.section = s;
    return o;
  });

  // ------------------------------------------------------------ liste
  async function liste() {
    const l = await q(sb.from('nx_modeles').select('id, nom, description, type, objet, lignes, source, maj_at').eq('org_id', ORG.id).order('nom'));
    const ecr = droitEcrire();
    vue(entete('Modèles de devis et de factures', 'Des points de départ modulaires : vous changez tout (lignes, quantités, unités, remises, TVA) quand vous les utilisez.',
      (peut('ventes') ? '<button class="btn mod-b" data-mod="utiliser" data-type="devis">Nouveau devis depuis un modèle</button>' : '')
      + (peut('facturation') ? '<button class="btn mod-b" data-mod="utiliser" data-type="facture">Nouvelle facture depuis un modèle</button>' : '')
      + (ecr ? '<a class="btn btn-p mod-b" href="#/modeles/nouveau">+ Nouveau modèle</a>' : ''))
      + tableau(['Modèle', 'Type', '#Lignes', ''], l.map(m => `<tr><td><a href="#/modeles/${m.id}"><b>${esc(m.nom)}</b></a>${m.source === 'import' ? ` ${tag(['att', 'Reçu d’un partenaire'])}` : ''}${m.description ? `<br><span class="muted petit">${esc(m.description)}</span>` : ''}</td>
        <td>${tag(TYPES[m.type])}</td><td class="num">${nbLignes(m)}</td>
        <td><div class="actions" style="justify-content:flex-end">${peut('ventes') && m.type !== 'facture' ? `<button class="btn mod-b" data-mod="utiliser" data-type="devis" data-id="${m.id}">Faire un devis</button>` : ''}
          ${peut('facturation') && m.type !== 'devis' ? `<button class="btn mod-b" data-mod="utiliser" data-type="facture" data-id="${m.id}">Faire une facture</button>` : ''}
          ${peut('equipe') ? `<button class="btn mod-b" data-mod="partager" data-id="${m.id}">Envoyer à un partenaire</button>` : ''}${ecr ? `<a class="btn mod-b" href="#/modeles/${m.id}">Modifier</a>
            <button class="btn mod-b" data-mod="dupliquer" data-id="${m.id}">Dupliquer</button><button class="btn btn-ko mod-b" data-mod="supprimer" data-id="${m.id}" data-nom="${esc(m.nom)}">Supprimer</button>` : ''}</div></td></tr>`),
        vide('Aucun modèle', 'Ajoutez les modèles de départ (intervention à l’heure, forfait, plusieurs jours, matériel + pose, abonnement, acompte, prestation libre), ou enregistrez un devis ou une facture existant comme modèle.',
          ecr ? '<button class="btn btn-p mod-b" data-mod="depart">Ajouter les modèles de départ</button>' : ''))
      + (ecr && l.length ? '<p style="margin-top:14px"><button class="btn mod-b" data-mod="depart">Ajouter les modèles de départ</button></p>' : ''));
  }

  // ------------------------------------------------------------ éditeur d'un modèle
  async function editeur(id) {
    const ecr = droitEcrire();
    const m = id ? await q(sb.from('nx_modeles').select('*').eq('id', id).eq('org_id', ORG.id).maybeSingle()) : { nom: '', type: 'les_deux', description: '', objet: '', notes: '', conditions: ORG.conditions || '', lignes: [{ designation: '', quantite: 1, unite: 'unité', prix_ht: 0, remise_pct: 0, categorie: 'autre' }] };
    if (!m) return vue(vide('Modèle introuvable', '', '<a class="btn" href="#/modeles">Retour aux modèles</a>'));
    const liens = id && peut('equipe') ? await q(sb.from('nx_modeles_partages').select('id, sans_prix, note, expire_at, revoque_at, utilisations, created_at').eq('modele_id', id).order('created_at', { ascending: false })).catch(() => []) : [];
    const sections = [...new Set((m.lignes || []).map(l => l.section).filter(Boolean))];
    vue(`<p class="petit"><a href="#/modeles">← Modèles</a></p>` + entete(id ? esc(m.nom) : 'Nouveau modèle', '', (id && peut('equipe') ? `<button class="btn mod-b" data-mod="partager" data-id="${id}">Envoyer à un partenaire</button>` : '') + (id && ecr ? `
        ${peut('ventes') && m.type !== 'facture' ? `<button class="btn mod-b" data-mod="utiliser" data-type="devis" data-id="${id}">Faire un devis</button>` : ''}${peut('facturation') && m.type !== 'devis' ? `<button class="btn mod-b" data-mod="utiliser" data-type="facture" data-id="${id}">Faire une facture</button>` : ''}` : ''))
      + (ecr ? '<p class="carte petit" role="note"><b>Relisez avant tout :</b> ce modèle peut être envoyé à des partenaires. N’y mettez ni nom de client, ni adresse, ni information personnelle.</p>' : '')
      + `<form class="carte f" id="fMod" novalidate><div class="g2"><label>Nom du modèle<input name="nom" required maxlength="120" value="${esc(m.nom)}" ${ecr ? '' : 'disabled'}></label>
        <label>Sert pour<select name="type" ${ecr ? '' : 'disabled'}>${Object.entries(TYPES).map(([k, [, t]]) => `<option value="${k}" ${k === m.type ? 'selected' : ''}>${t === 'Devis et facture' ? 'Les deux : devis et facture' : 'Seulement ' + (k === 'devis' ? 'les devis' : 'les factures')}</option>`).join('')}</select></label></div>
        <label>Description (pour vous retrouver)<input name="description" maxlength="500" value="${esc(m.description)}" ${ecr ? '' : 'disabled'}></label>
        <label>Objet proposé sur le document<input name="objet" maxlength="200" value="${esc(m.objet)}" ${ecr ? '' : 'disabled'}></label>
        <h2 style="margin:8px 0 0">Lignes</h2><p class="muted petit" style="margin:0">Rien n’est imposé : ajoutez autant de lignes que vous voulez (200 au plus), avec l’unité de votre choix. Une ligne « optionnelle » est proposée, décochée, quand vous créez le document. Les sections regroupent des lignes sous un titre.</p>
        <div id="modLignes">${(m.lignes || []).map(l => ligneHtml(l, !ecr)).join('')}</div>
        <datalist id="modUnites">${UNITES.map(u => `<option>${esc(u)}</option>`).join('')}</datalist><datalist id="modSections">${sections.map(s => `<option>${esc(s)}</option>`).join('')}</datalist>
        ${ecr ? '<div><button type="button" class="btn mod-b" data-mod="plus">+ Ajouter une ligne</button></div>' : ''}
        <label>Notes (visibles par le client)<textarea name="notes" maxlength="2000" ${ecr ? '' : 'disabled'}>${esc(m.notes)}</textarea></label>
        <label>Conditions<textarea name="conditions" maxlength="2000" ${ecr ? '' : 'disabled'}>${esc(m.conditions)}</textarea></label>
        ${ecr ? `<div class="actions"><button class="btn btn-p mod-b">Enregistrer le modèle</button><a class="btn mod-b" href="#/modeles">Annuler</a></div>` : ''}</form>`
      + (id && peut('equipe') ? `<div class="carte" style="margin-top:16px"><h2>Liens envoyés à des partenaires</h2>${liens.length ? `<ul class="mod-liens">${liens.map(x => {
        const etat = x.revoque_at ? ['ko', 'Retiré'] : new Date(x.expire_at) < new Date() ? ['', 'Expiré'] : ['ok', 'Actif'];
        return `<li><span>${tag(etat)} ${x.note ? `<b>${esc(x.note)}</b> · ` : ''}${x.sans_prix ? 'sans les prix' : 'avec les prix'} · jusqu’au ${date(x.expire_at)} · utilisé ${x.utilisations} fois</span>
          ${etat[1] === 'Actif' ? `<button class="btn mod-b" data-mod="revoquer" data-id="${x.id}" data-modele="${id}">Retirer le lien</button>` : ''}</li>`; }).join('')}</ul>`
        : '<p class="muted petit">Aucun lien pour l’instant. « Envoyer à un partenaire » crée un lien que vous copiez, ou envoyez par email ou WhatsApp : rien ne part tout seul.</p>'}</div>` : ''));
    numeroter();
    const f = $('#fMod'); if (!ecr) return;
    f.addEventListener('submit', async e => {
      e.preventDefault(); if (!f.reportValidity()) return; const b = $('button.btn-p', f); b.disabled = true;
      const a = { p_nom: f.nom.value.trim(), p_type: f.type.value, p_description: f.description.value.trim(), p_objet: f.objet.value.trim(), p_notes: f.notes.value, p_conditions: f.conditions.value, p_lignes: lireLignes() };
      try {
        if (id) { await rpc('nx_modifier_modele', { mid: id, ...a }); toast('Modèle enregistré.'); editeur(id); }
        else { const nid = await rpc('nx_creer_modele', { org: ORG.id, ...a }); toast('Modèle créé.'); aller('#/modeles/' + nid); }
      } catch (err) { toast(erreur(err), true); b.disabled = false; }
    });
  }

  // ------------------------------------------------------------ créer un devis ou une facture depuis un modèle
  async function utiliser(type, mid) {
    if (!peut(type === 'devis' ? 'ventes' : 'facturation')) return toast(`Votre rôle ne permet pas de créer ${type === 'devis' ? 'un devis' : 'une facture'}.`, true);
    const [modeles, clients] = await Promise.all([q(sb.from('nx_modeles').select('id, nom, objet, lignes').eq('org_id', ORG.id).in('type', [type, 'les_deux']).order('nom')),
      q(sb.from('nx_clients').select('id, nom').eq('org_id', ORG.id).neq('statut', 'inactif').order('nom'))]);
    if (!modeles.length) { toast('Aucun modèle pour l’instant : ajoutez les modèles de départ.', true); return aller('#/modeles'); }
    if (!clients.length) { toast('Créez d’abord un client.', true); return aller('#/clients?nouveau=1'); }
    const choisi = () => modeles.find(m => m.id === $('.modale [name=modele]').value) || modeles[0];
    const options = m => { const o = (m.lignes || []).map((l, i) => [l, i + 1]).filter(([l]) => l.optionnelle);
      return o.length ? `<fieldset class="mod-opts"><legend>Lignes optionnelles : cochez celles à ajouter</legend>${o.map(([l, i]) => `<label class="case"><input type="checkbox" name="opt_${i}"> ${esc(l.designation)}</label>`).join('')}</fieldset>` : ''; };
    const premier = modeles.find(m => m.id === mid) || modeles[0];
    const attente = modale(type === 'devis' ? 'Nouveau devis depuis un modèle' : 'Nouvelle facture depuis un modèle', `
      <label>Modèle<select name="modele">${modeles.map(m => `<option value="${m.id}" ${m.id === premier.id ? 'selected' : ''}>${esc(m.nom)}</option>`).join('')}</select></label>
      <label>Client<select name="client_id" required>${clients.map(c => `<option value="${c.id}">${esc(c.nom)}</option>`).join('')}</select></label>
      <label>Objet<input name="objet" maxlength="200" value="${esc(premier.objet)}"></label><div id="modOpts">${options(premier)}</div>
      <p class="muted petit" style="margin:0">Le ${type === 'devis' ? 'devis' : 'brouillon de facture'} s’ouvre ensuite : vous pouvez tout modifier (lignes, quantités, unités, remises, TVA). Les totaux sont calculés par NEXORA.</p>`, { valider: 'Créer' });
    $('.modale [name=modele]').addEventListener('change', () => { const m = choisi(); $('.modale [name=objet]').value = m.objet || ''; $('#modOpts').innerHTML = options(m); });
    const d = await attente; if (!d) return;
    const choix = Object.keys(d).filter(k => /^opt_\d+$/.test(k)).map(k => Number(k.slice(4)));
    const nid = await rpc(type === 'devis' ? 'nx_devis_depuis_modele' : 'nx_facture_depuis_modele', { mid: d.modele, cid: d.client_id, choix, p_objet: d.objet.trim() });
    toast(type === 'devis' ? 'Devis créé en brouillon : complétez-le.' : 'Facture créée en brouillon : vérifiez-la puis validez-la.');
    aller(`#/${type === 'devis' ? 'devis' : 'factures'}/${nid}`);
  }

  // « Enregistrer comme modèle » sur un devis ou une facture
  async function enregistrer(type, id) {
    const d0 = await q(sb.from(type === 'devis' ? 'nx_devis' : 'nx_factures').select('objet, numero').eq('id', id).eq('org_id', ORG.id).maybeSingle());
    const d = await modale('Enregistrer comme modèle', `<label>Nom du modèle<input name="nom" required maxlength="120" value="${esc(d0?.objet || '')}" placeholder="Ex. Pose de carrelage"></label>
      <label>Description (facultatif)<input name="description" maxlength="500"></label>
      <p class="muted petit" style="margin:0">Les lignes et les conditions sont copiées ; l’objet et les notes ne le sont pas (ils peuvent citer le client). Aucune donnée du client n’est gardée dans le modèle.</p>`, { valider: 'Enregistrer le modèle' });
    if (!d) return;
    const mid = await rpc('nx_modele_depuis_document', { doc: type, did: id, p_nom: d.nom.trim(), p_description: d.description.trim() });
    toast('Modèle enregistré.'); aller('#/modeles/' + mid);
  }

  // ------------------------------------------------------------ envoyer à un partenaire
  const texteEnvoi = (nom, url, fin) => `Bonjour,\n\nJe vous envoie un modèle de devis et de facture : « ${nom} ». Ouvrez le lien pour voir son contenu, puis créez votre compte gratuit sur NEXORA pour l’ajouter à votre entreprise et l’utiliser comme vous voulez.\n\n${url}\n\nCe lien est valable jusqu’au ${date(fin)}.\n\n${[profil?.prenom, profil?.nom].filter(Boolean).join(' ')}`.trim();
  async function partager(mid) {
    const m = await q(sb.from('nx_modeles').select('nom').eq('id', mid).eq('org_id', ORG.id).maybeSingle()); if (!m) return;
    const d = await modale('Envoyer ce modèle à un partenaire', `<p class="muted petit" style="margin:0">Vous obtenez un lien secret. Votre partenaire voit le modèle (jamais vos clients), puis l’ajoute à son entreprise. Rien n’est envoyé automatiquement.</p>
      <label class="case"><input type="checkbox" name="sans_prix"> Sans les prix (il remplira les siens)</label>
      <p class="muted petit" style="margin:0">Sans les prix : ni prix, ni remises, ni notes, ni conditions, ni description ne sont envoyés. Attention, les désignations des lignes restent visibles telles quelles : relisez-les. Le lien montre le modèle tel qu’il est aujourd’hui ; vos changements ultérieurs n’y paraissent pas.</p>
      <label>Le lien reste valable<select name="jours"><option value="7">7 jours</option><option value="30" selected>30 jours</option><option value="90">90 jours</option><option value="365">1 an</option></select></label>
      <label>Pour qui ? (facultatif, pour vous y retrouver)<input name="note" maxlength="200" placeholder="Ex. Marc, plombier"></label>`, { valider: 'Créer le lien' });
    if (!d) return;
    const r = await rpc('nx_partager_modele', { mid, p_sans_prix: !!d.sans_prix, p_jours: Number(d.jours), p_note: d.note.trim() || null });
    const url = lien(r.jeton), txt = texteEnvoi(m.nom, url, r.expire_at);
    modale('Lien prêt à envoyer', `<p style="margin:0">Voici le lien du modèle « ${esc(m.nom)} » (${r.sans_prix ? 'sans les prix' : 'avec les prix'}, valable jusqu’au ${esc(date(r.expire_at))}). Il n’est affiché qu’une seule fois : copiez-le ou envoyez-le maintenant.</p>
      <label>Lien<input readonly data-selection value="${esc(url)}"></label>
      <div class="actions"><button type="button" class="btn btn-p mod-b" data-mod="copier" data-lien="${esc(url)}">Copier le lien</button>
        <a class="btn mod-b" target="_blank" rel="noopener" href="mailto:?subject=${encodeURIComponent('Modèle de devis et facture : ' + m.nom)}&body=${encodeURIComponent(txt)}">Envoyer par email</a>
        <a class="btn mod-b" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt)}">Envoyer par WhatsApp</a></div>`, { valider: 'Terminé' }).then(() => { if (/^#\/modeles\/[0-9a-f-]{36}$/.test(location.hash)) editeur(mid); });
  }

  // ------------------------------------------------------------ actions (un seul écouteur)
  const ACTIONS = {
    utiliser: b => utiliser(b.dataset.type, b.dataset.id), partager: b => partager(b.dataset.id), enregistrer: b => enregistrer(b.dataset.type, b.dataset.id),
    depart: async () => { const n = await rpc('nx_modeles_depart', { org: ORG.id }); toast(n ? `${n} modèle${n > 1 ? 's' : ''} de départ ajouté${n > 1 ? 's' : ''}.` : 'Vous avez déjà tous les modèles de départ.'); liste(); },
    dupliquer: async b => { const nid = await rpc('nx_dupliquer_modele', { mid: b.dataset.id }); toast('Copie créée : modifiez-la.'); aller('#/modeles/' + nid); },
    supprimer: async b => { if (!await confirmer('Supprimer ce modèle', `Supprimer « ${esc(b.dataset.nom)} » ? Les devis et factures déjà créés ne changent pas ; les liens envoyés ne fonctionneront plus.`, 'Supprimer')) return;
      await rpc('nx_supprimer_modele', { mid: b.dataset.id }); toast('Modèle supprimé.'); liste(); },
    revoquer: async b => { await rpc('nx_revoquer_partage', { pid: b.dataset.id }); toast('Lien retiré : il ne fonctionne plus.'); editeur(b.dataset.modele); },
    copier: b => navigator.clipboard.writeText(b.dataset.lien).then(() => toast('Lien copié.'), () => toast('Copie impossible : sélectionnez le lien et copiez-le.', true)),
    plus: () => { const l = $$('.mod-ligne'); if (l.length >= 200) return toast('200 lignes au maximum.', true); const prec = l.length ? lireLignes().pop() : {};
      $('#modLignes').insertAdjacentHTML('beforeend', ligneHtml({ designation: '', quantite: 1, unite: 'unité', prix_ht: 0, remise_pct: 0, categorie: 'autre', section: prec.section }, false)); numeroter(); $$('.mod-ligne').pop().querySelector('input').focus(); },
    'plus-ici': b => { const r = b.closest('.mod-ligne'); if ($$('.mod-ligne').length >= 200) return toast('200 lignes au maximum.', true);
      r.insertAdjacentHTML('afterend', ligneHtml({ designation: '', quantite: 1, unite: 'unité', prix_ht: 0, remise_pct: 0, categorie: 'autre', section: r.querySelector('[name=section]').value }, false)); numeroter(); r.nextElementSibling.querySelector('input').focus(); },
    moins: b => { if ($$('.mod-ligne').length <= 1) return toast('Gardez au moins une ligne (une ligne vide suffit : vous écrivez ce que vous voulez).', true); const r = b.closest('.mod-ligne'); const s = r.nextElementSibling || r.previousElementSibling; r.remove(); numeroter(); s?.querySelector('input')?.focus(); },
    haut: b => { const r = b.closest('.mod-ligne'); if (r.previousElementSibling) { r.previousElementSibling.before(r); numeroter(); b.focus(); } },
    bas: b => { const r = b.closest('.mod-ligne'); if (r.nextElementSibling) { r.nextElementSibling.after(r); numeroter(); b.focus(); } },
    importer: async b => { const j = b.dataset.jeton, org = $('#modOrg')?.value; b.disabled = true;
      try { const nid = await rpc('nx_importer_modele', { jeton: j, org }); await rechargerOrgs(org); toast('Modèle ajouté à votre entreprise.'); aller('#/modeles/' + nid); } catch (err) { b.disabled = false; throw err; } },
    compte: b => { ecrire('nxModele', b.dataset.jeton); aller(b.dataset.vers); }
  };
  document.addEventListener('click', async e => {
    if (e.target.matches('input[data-selection]')) return e.target.select();
    const b = e.target.closest('[data-mod]'); if (!b || b.disabled) return;
    try { await ACTIONS[b.dataset.mod]?.(b); } catch (err) { console.error(err); toast(erreur(err), true); }
  });

  // ------------------------------------------------------------ pages
  NX.pages.modeles = async id => {
    if (!MOD) return vue(vide('Modèles pas encore disponibles', 'Cette fonction sera activée très bientôt.', '<a class="btn" href="#/devis">Retour aux devis</a>'));
    if (id === 'nouveau') { if (!droitEcrire()) return vue(vide('Action réservée', `Votre rôle (${esc(ROLES[ROLE])}) ne permet pas de créer un modèle.`)); return editeur(null); }
    return id ? editeur(id) : liste();
  };

  // aperçu public d'un modèle partagé (avec ou sans compte) : #/modele/<jeton>
  NX.publiques.modele = async jeton => {
    if (!$('#app')) document.body.innerHTML = '<div id="app"></div>';
    const haut = moi ? `<header class="pub-haut"><a class="marque" href="#/"><img src="img/logo.svg" alt="">NEXORA</a><div class="actions"><a class="btn" href="#/">← Retour à NEXORA</a></div></header>` : hautPublic();
    let m;
    try { m = await q(sb.rpc('nx_modele_partage', { jeton: jeton || '' })); }
    catch (err) { return pub(`${haut}<div class="carte-auth"><div class="carte"><h1>Modèle introuvable</h1><p>${esc(erreur(err))}</p><p class="muted petit">Demandez un nouveau lien à la personne qui vous l’a envoyé.</p></div></div>`); }
    const L = m.lignes || [], prix = !m.sans_prix; let sec = null;
    const corps = L.map(l => { const s = l.section && l.section !== sec ? `<tr class="sect-l"><th colspan="${prix ? 5 : 3}" scope="rowgroup">${esc(l.section)}</th></tr>` : ''; sec = l.section || null;
      return `${s}<tr><td>${esc(l.designation)}${l.optionnelle ? ` ${tag(['info', 'optionnelle'])}` : ''}<br><span class="muted petit">${esc((CAT_LIGNE[l.categorie] || CAT_LIGNE.autre)[0])}${l.taux_tva != null ? ` · TVA ${esc(nombre(l.taux_tva))} %` : ''}</span></td>
        <td class="num">${esc(nombre(l.quantite))}</td><td>${esc(l.unite || '')}</td>${prix ? `<td class="num">${esc(nombre(l.prix_ht))}</td><td class="num">${l.remise_pct ? esc(nombre(l.remise_pct)) + ' %' : '—'}</td>` : ''}</tr>`; }).join('');
    const org = moi ? ORGS.filter(o => ['proprietaire', 'admin', 'commercial', 'comptable'].includes(o.role)) : [];
    const action = !moi ? `<p>Pour utiliser ce modèle comme vous voulez, il suffit d’un compte gratuit.</p><div class="actions"><button class="btn btn-p mod-b" data-mod="compte" data-jeton="${esc(jeton)}" data-vers="#/inscription">Créer mon compte gratuit pour l’utiliser</button>
        <button class="btn mod-b" data-mod="compte" data-jeton="${esc(jeton)}" data-vers="#/connexion">J’ai déjà un compte</button></div>`
      : !org.length ? `<p>Vous avez un compte, mais pas encore d’entreprise où l’ajouter (ou votre rôle ne permet pas de créer des devis). Créez votre entreprise en 30 secondes : le modèle vous sera proposé juste après.</p>
        <button class="btn btn-p mod-b" data-mod="compte" data-jeton="${esc(jeton)}" data-vers="#/bienvenue">Créer mon entreprise</button>`
      : `<label>Ajouter à l’entreprise<select id="modOrg">${org.map(o => `<option value="${o.id}" ${o.id === ORG?.id ? 'selected' : ''}>${esc(o.nom)}</option>`).join('')}</select></label>
        <div class="actions" style="margin-top:10px"><button class="btn btn-p mod-b" data-mod="importer" data-jeton="${esc(jeton)}">Ajouter à mes modèles</button></div>`;
    pub(`${haut}<div class="sect" style="max-width:900px;padding-top:20px"><span class="sur">Modèle partagé${m.de ? ` par ${esc(m.de)}` : ''}</span><h1>${esc(m.nom)}</h1>
      <p>${tag(TYPES[m.type] || TYPES.les_deux)} <span class="muted petit">Lien valable jusqu’au ${esc(date(m.expire_at))}</span></p>${m.description ? `<p class="muted">${esc(m.description)}</p>` : ''}
      ${m.sans_prix ? '<p class="carte petit" role="note">Les prix ne sont pas communiqués : vous renseignerez les vôtres.</p>' : ''}
      ${m.objet ? `<p><b>Objet :</b> ${esc(m.objet)}</p>` : ''}
      ${tableau(['Désignation', '#Qté', 'Unité', ...(prix ? ['#Prix HT', '#Remise'] : [])], [corps], '')}
      ${m.notes ? `<h2>Notes</h2><p style="white-space:pre-line">${esc(m.notes)}</p>` : ''}${m.conditions ? `<h2>Conditions</h2><p class="muted" style="white-space:pre-line">${esc(m.conditions)}</p>` : ''}
      <div class="carte" style="margin-top:18px"><h2>Utiliser ce modèle</h2>${action}<p class="muted petit" style="margin-bottom:0">Ce modèle est copié dans votre entreprise : vous le changez, ajoutez ou retirez des lignes, choisissez vos unités et vos prix.</p></div></div>`);
  };

  // utilisé par ventes.js et noyau.js
  NX.modeles = {
    boutons: type => !MOD ? '' : `<a class="btn mod-b" href="#/modeles">Modèles</a>${peut(type === 'devis' ? 'ventes' : 'facturation') ? `<button class="btn mod-b" data-mod="utiliser" data-type="${type}">Depuis un modèle</button>` : ''}`,
    enregistrer: (type, id) => !MOD || !droitEcrire() ? '' : `<button class="btn" data-mod="enregistrer" data-type="${type}" data-id="${esc(id)}">Enregistrer comme modèle</button>`
  };
})();
