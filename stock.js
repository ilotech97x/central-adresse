/* ILO Central — « Stock » (16/12/2026) : la gestion de stock simple de l'activité IloTech.
   Articles suivis (matériel, kits, pièces, marchandises), quantité en stock, seuil d'alerte, valeur au prix d'achat,
   et journal des entrées, sorties et inventaires. Base : commun/central_stock.sql (cx_stock_*).
   Chargé après pilotage.js (page(), carte(), garde(), MODULES) : tout est dans une IIFE. Administrateur seulement. */
(() => {
  'use strict';
  const X = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LIB = { entree: 'Entrée', sortie: 'Sortie', inventaire: 'Inventaire' };
  const ETAT = { q: '', seule: false };
  const nombre = n => Number(n || 0).toLocaleString('fr-FR', { maximumFractionDigits: 2 });
  const euro = n => n == null || n === '' ? '—' : nombre(n) + ' €';
  const quand = d => d ? fmt(d, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—';
  const manque = e => /42883|PGRST202|Could not find the function|does not exist/i.test((e && (e.code || '')) + ' ' + (e && (e.message || '')));

  const formArticle = a => `<form class="f" id="fArt" data-id="${a ? X(a.id) : ''}">
    <div class="ctl-grille-f">
      <label>Nom<input name="nom" class="champ" required maxlength="120" value="${X(a ? a.nom : '')}" placeholder="Kit Starlink, caméra, câble…"></label>
      <label>Référence<input name="reference" class="champ" maxlength="40" value="${X(a && a.reference ? a.reference : '')}"></label>
      <label>Catégorie<input name="categorie" class="champ" maxlength="40" value="${X(a ? a.categorie : '')}" placeholder="Matériel, kit, pièce, marchandise…"></label>
      <label>Unité<input name="unite" class="champ" maxlength="12" value="${X(a ? a.unite : 'unité')}"></label>
      <label>Seuil d’alerte<input name="seuil" class="champ" type="number" min="0" step="any" value="${a ? X(a.seuil) : '0'}"></label>
      <label>Prix d’achat HT (€)<input name="prix_achat_ht" class="champ" type="number" min="0" step="any" value="${a && a.prix_achat_ht != null ? X(a.prix_achat_ht) : ''}"></label>
      <label>Prix de vente TTC (€)<input name="prix_vente_ttc" class="champ" type="number" min="0" step="any" value="${a && a.prix_vente_ttc != null ? X(a.prix_vente_ttc) : ''}"></label>
      <label>Fournisseur<input name="fournisseur" class="champ" maxlength="80" value="${X(a && a.fournisseur ? a.fournisseur : '')}"></label>
    </div>
    <label>Notes<textarea name="notes" class="champ" maxlength="500" rows="2">${X(a && a.notes ? a.notes : '')}</textarea></label>
    <div class="actions"><button type="button" class="btn" data-ferme>Annuler</button><button class="btn btn-p">${a ? 'Enregistrer' : 'Ajouter l’article'}</button></div>
  </form>`;

  const formMvt = (a, type) => `<form class="f" id="fMvt" data-a="${X(a.id)}">
    <p class="muted" style="margin:0">${X(a.nom)} — en stock : <b>${nombre(a.quantite)} ${X(a.unite)}</b></p>
    <input type="hidden" name="type_m" value="${type}">
    <label>${type === 'inventaire' ? 'Quantité comptée' : type === 'entree' ? 'Quantité qui entre' : 'Quantité qui sort'} (${X(a.unite)})<input name="qte" class="champ" type="number" min="0" step="any" required autofocus></label>
    <label>Motif <span class="aide">(facultatif)</span><input name="motif" class="champ" maxlength="200" placeholder="${type === 'entree' ? 'Livraison, retour…' : type === 'sortie' ? 'Vente, installation, casse…' : 'Comptage du mois…'}"></label>
    <div class="actions"><button type="button" class="btn" data-ferme>Annuler</button><button class="btn btn-p">${LIB[type]}</button></div>
  </form>`;

  const ligne = a => {
    const ton = a.rupture ? 'ko' : a.alerte ? 'att' : '';
    return `<tr data-l="${X((a.nom + ' ' + (a.reference || '') + ' ' + a.categorie).toLowerCase())}"${a.alerte ? ' data-alerte="1"' : ''}>
      <th scope="row"><b>${X(a.nom)}</b>${a.reference ? ` <span class="mono petit muted">${X(a.reference)}</span>` : ''}<br><span class="petit muted">${X(a.categorie)}</span></th>
      <td class="num"><b${ton ? ' style="color:var(--' + ton + ')"' : ''}>${nombre(a.quantite)}</b> <span class="petit muted">${X(a.unite)}</span>${a.rupture ? ' <span class="tag ko">Rupture</span>' : a.alerte ? ' <span class="tag att">Au seuil</span>' : ''}</td>
      <td class="num">${nombre(a.seuil)}</td><td class="num">${euro(a.valeur)}</td><td class="petit muted">${quand(a.dernier)}</td>
      <td class="num"><span class="actions"><button class="btn btn-s" data-mvt="entree" data-a="${X(a.id)}">+ Entrée</button><button class="btn btn-s" data-mvt="sortie" data-a="${X(a.id)}">− Sortie</button><button class="btn btn-s" data-mvt="inventaire" data-a="${X(a.id)}">Inventaire</button><button class="btn btn-s" data-histo="${X(a.id)}">Historique</button><button class="btn btn-s" data-modif="${X(a.id)}">Modifier</button></span></td></tr>`;
  };

  APP.pages.stock = async () => {
    if (!garde('stock')) return;
    attente();
    let d, ok = true;
    try { await q(sb.rpc('cx_stock_version')); d = await q(sb.rpc('cx_stock_liste')); } catch (e) { ok = false; }
    if (!ok || !d) return vue(page('Stock', INSTALLER));
    const l = d.articles || [], parId = Object.fromEntries(l.map(a => [a.id, a]));
    const filtrees = l.filter(a => (!ETAT.seule || a.alerte) && (!ETAT.q || (a.nom + ' ' + (a.reference || '') + ' ' + a.categorie).toLowerCase().includes(ETAT.q)));
    const kpi = (t, v, s, ko) => `<div class="ctl-kpi"><span>${t}</span><b${ko ? ' style="color:var(--ko)"' : ''}>${v}</b><small>${s}</small></div>`;
    const corps = `<div class="ctl-kpis">${kpi('Articles suivis', nbFr(d.nb), 'en inventaire actif')}${kpi('Valeur du stock', euro(d.valeur), 'quantité × prix d’achat HT')}
      ${kpi('Au seuil d’alerte', nbFr(d.alertes), d.alertes ? 'à commander' : 'rien à signaler', d.alertes > 0)}${kpi('Ruptures', nbFr(d.ruptures), d.ruptures ? 'stock à zéro' : 'aucune', d.ruptures > 0)}</div>
      ${carte('Les articles', `<div class="ctl-recherche-l" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:10px">
        <form id="fStock" role="search" style="flex:1;min-width:200px"><label for="qStock" class="cache-visuel">Chercher un article</label><input id="qStock" class="champ" name="q" type="search" placeholder="Chercher un article, une référence, une catégorie…" value="${X(ETAT.q)}"></form>
        <label class="petit" style="display:flex;align-items:center;gap:6px"><input type="checkbox" id="seuleAlert" ${ETAT.seule ? 'checked' : ''}> Seulement les alertes</label></div>
        ${l.length ? `<div class="tableau"><table class="t ctl-t" id="tabStock"><thead><tr><th scope="col">Article</th><th scope="col" class="num">En stock</th><th scope="col" class="num">Seuil</th><th scope="col" class="num">Valeur</th><th scope="col">Dernier mouvement</th><th scope="col" class="num"></th></tr></thead>
          <tbody>${filtrees.map(ligne).join('') || '<tr id="aucunArt"><td colspan="6" class="muted">Aucun article ne correspond à cette recherche.</td></tr>'}</tbody></table></div>
          <p class="petit muted" id="nbStock">${nbFr(filtrees.length)} article${filtrees.length > 1 ? 's' : ''} affiché${filtrees.length > 1 ? 's' : ''} sur ${nbFr(l.length)}.</p>`
          : '<div class="vide-etat"><h3>Aucun article suivi en stock</h3><p class="muted">Ajoutez ce que vous avez en réserve (kits Starlink, caméras, câbles, marchandises) : Central décompte les entrées et les sorties et vous prévient quand le seuil est atteint.</p><button type="button" class="btn btn-p" data-nouveau>+ Ajouter un article</button></div>'}`)}`;
    vue(page('Stock', corps, `<button type="button" class="btn btn-p" data-nouveau>+ Ajouter un article</button>`));

    const rouvrir = () => APP.pages.stock();
    const fermer = f => { const dlg = f.closest('dialog'); if (dlg) dlg.close(); };

    $('#fStock')?.addEventListener('input', e => {
      ETAT.q = e.target.value.trim().toLowerCase();
      let n = 0;
      document.querySelectorAll('#tabStock tbody tr').forEach(tr => { const ok2 = !tr.dataset.l || tr.dataset.l.includes(ETAT.q); tr.hidden = !ok2; if (ok2) n++; });
      const t = $('#nbStock'); if (t) t.textContent = `${nbFr(n)} article${n > 1 ? 's' : ''} affiché${n > 1 ? 's' : ''} sur ${nbFr(l.length)}.`;
    });
    $('#seuleAlert')?.addEventListener('change', e => { ETAT.seule = e.target.checked; rouvrir(); });

    $('#app').onclick = async e => {
      const b = e.target.closest('button'); if (!b) return;
      const a = b.dataset.a ? parId[b.dataset.a] : null;
      if (b.dataset.ferme !== undefined) { e.preventDefault(); return fermer(b); }
      if (b.dataset.nouveau !== undefined || b.dataset.modif) {
        const art = b.dataset.modif ? parId[b.dataset.modif] : null;
        const dlg = UI.feuille(formArticle(art), { titre: art ? 'Modifier l’article' : 'Nouvel article' });
        const f = dlg.querySelector('#fArt');
        dlg.addEventListener('click', ev => { if (ev.target.closest('[data-ferme]')) dlg.close(); });
        f.addEventListener('submit', async ev => {
          ev.preventDefault();
          const v = Object.fromEntries(new FormData(f).entries());
          try {
            await q(sb.rpc('cx_stock_enregistrer', { d: { id: f.dataset.id || null, nom: v.nom, reference: v.reference, categorie: v.categorie, unite: v.unite, seuil: v.seuil, prix_achat_ht: v.prix_achat_ht, prix_vente_ttc: v.prix_vente_ttc, fournisseur: v.fournisseur, notes: v.notes } }));
            dlg.close(); toast(art ? 'Article mis à jour.' : 'Article ajouté. Pensez à saisir l’entrée de stock.'); rouvrir();
          } catch (err) { toast(erreur(err), true); }
        });
        return;
      }
      if (b.dataset.mvt && a) {
        const type = b.dataset.mvt;
        const dlg = UI.feuille(formMvt(a, type), { titre: LIB[type] + ' en stock' });
        const f = dlg.querySelector('#fMvt');
        dlg.addEventListener('click', ev => { if (ev.target.closest('[data-ferme]')) dlg.close(); });
        f.addEventListener('submit', async ev => {
          ev.preventDefault();
          const v = Object.fromEntries(new FormData(f).entries());
          try {
            const n = await q(sb.rpc('cx_stock_mouvement', { a: a.id, type_m: v.type_m, qte: Number(v.qte), motif_m: v.motif || null }));
            dlg.close(); toast(`${a.nom} : ${nombre(n)} ${a.unite} en stock.`); rouvrir();
          } catch (err) { toast(erreur(err), true); }
        });
        setTimeout(() => dlg.querySelector('input[name=qte]')?.focus(), 50);
        return;
      }
      if (b.dataset.histo && a) {
        const h = await q(sb.rpc('cx_stock_historique', { a: a.id })).catch(() => []);
        UI.feuille(h && h.length ? `<p class="muted" style="margin:0">${X(a.nom)} — les 50 derniers mouvements.</p><div class="tableau"><table class="t ctl-t"><thead><tr><th scope="col">Quand</th><th scope="col">Type</th><th scope="col" class="num">Quantité</th><th scope="col" class="num">Stock après</th><th scope="col">Motif</th><th scope="col">Par</th></tr></thead><tbody>${h.map(m => `<tr><td class="petit">${quand(m.quand)}</td><td>${X(LIB[m.type] || m.type)}</td><td class="num">${m.type === 'inventaire' ? nombre(m.quantite) : (m.type === 'entree' ? '+' : '−') + nombre(m.quantite)}</td><td class="num">${nombre(m.stock_apres)}</td><td>${X(m.motif || '—')}</td><td class="petit muted">${X(m.par)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted" style="margin:0">Aucun mouvement pour cet article.</p>', { titre: 'Historique du stock' });
      }
    };
  };
})();
