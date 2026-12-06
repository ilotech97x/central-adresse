/* ILO Central · Gestion (26/11/2026) : instance PRIVÉE du moteur NEXORA, publiée à /central/gestion/ à partir des mêmes sources (sites/nexora/).
   Chargé AVANT noyau.js : il pose le mode, puis (au chargement de la page, avant le démarrage de NEXORA) installe les écrans propres à ce mode.
   Ici : seules les entreprises internes de l'écosystème sont listées (noyau.js). Accès : l'administrateur, et (06/12) les membres invités d'une entreprise
   interne, par exemple l'associé (Réglages › Équipe › Inviter : il prépare, complète et imprime devis et factures selon son rôle, sans voir le reste de Central).
   Le lien d'invitation permet de créer son compte ici. Aucun espace client, aucune page marketing. La base vérifie : l'entreprise n'est lisible que par ses membres. */
window.NX_MODE = 'central';
document.documentElement.dataset.mode = 'central';
document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const coque = (corps, haut = true) => {
    document.body.innerHTML = `<main id="app">${haut ? `<header class="pub-haut"><a class="marque" href="../"><img src="img/logo.svg" alt="">ILO Central · Gestion</a>
      <div class="actions"><a class="btn" href="../">← ILO Central</a></div></header>` : ''}<div class="carte-auth"><div class="carte">${corps}</div></div></main>`;
  };
  // invitation : on reste sur le lien après la connexion (rendre), et on peut créer son compte
  const ecranConnexion = (invitation = false) => {
    coque(`<h1>Devis et factures · ILO Central</h1><p class="muted">${invitation ? 'Vous êtes invité à rejoindre une entreprise de l’écosystème IloTech. Connectez-vous, ou créez votre compte avec l’adresse qui a reçu l’invitation.'
      : 'Espace privé : clients, devis, factures et comptabilité des entreprises de l’écosystème.'}</p>
      <form class="f" id="fCo"><label>Email<input type="email" name="email" required autocomplete="email"></label>
      <label>Mot de passe<input type="password" name="mdp" required autocomplete="current-password"></label><button class="btn btn-p">Se connecter</button></form>
      ${invitation ? `<details class="nx-creer"><summary class="btn">Je n’ai pas encore de compte</summary><form class="f" id="fCree"><label>Prénom<input name="prenom" required maxlength="60" autocomplete="given-name"></label>
        <label>Email (celle de l’invitation)<input type="email" name="email" required autocomplete="email"></label>
        <label>Mot de passe (8 caractères au moins)<input type="password" name="mdp" required minlength="8" autocomplete="new-password"></label>
        <button class="btn btn-p">Créer mon compte</button></form></details>` : ''}`);
    $('#fCo').addEventListener('submit', async e => {
      e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)), b = $('button', e.target); b.disabled = true;
      try { await q(sb.auth.signInWithPassword({ email: d.email.trim(), password: d.mdp })); await chargerSession(); invitation ? rendre() : aller('#/'); }
      catch (err) { toast(erreur(err), true); b.disabled = false; }
    });
    $('#fCree')?.addEventListener('submit', async e => {
      e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)), b = $('button', e.target); b.disabled = true;
      try {
        const r = await q(sb.auth.signUp({ email: d.email.trim(), password: d.mdp, options: { data: { prenom: d.prenom.trim() }, emailRedirectTo: location.href } }));
        if (r?.session) { await chargerSession(); rendre(); }
        else { toast('Compte créé : ouvrez l’email de confirmation reçu, puis revenez sur ce lien d’invitation.'); b.disabled = false; }
      } catch (err) { toast(erreur(err), true); b.disabled = false; }
    });
  };
  const ecranReserve = () => {
    coque(`<h1>Espace réservé</h1><p class="muted">Devis et factures d’ILO Central est réservé à l’administrateur et aux personnes qu’il invite. Votre compte n’y a pas accès : demandez un lien d’invitation.</p>
      <div class="actions"><a class="btn btn-p" href="../">Retour</a><button class="btn" id="deco3">Se déconnecter</button></div>`);
    $('#deco3').onclick = async () => { await sb.auth.signOut(); await chargerSession(); rendre(); };
  };
  // appelé par rendre() avant tout : renvoie une promesse (écran affiché) ou rien (accès autorisé)
  NX.garde = nom => {
    if (!PRET) return null;
    if (!moi) return Promise.resolve(ecranConnexion(nom === 'invitation'));
    const admin = profil?.role === 'admin';
    document.documentElement.toggleAttribute('data-associe', !admin);   // l'associé ne voit pas le lien vers le reste d'ILO Central
    if (nom === 'invitation') return null;                               // nx_accepter_invitation vérifie que l'adresse est la bonne
    if (!admin && !ORGS.length) return Promise.resolve(ecranReserve());
    if (['connexion', 'inscription', 'client'].includes(nom)) return Promise.resolve(aller('#/'));
    return null;
  };
  // aucune entreprise interne visible (SQL non installé, ou compte qui n'en est pas membre)
  NX.publiques.bienvenue = async () => {
    coque(`<h1>Aucune entreprise</h1><p class="muted">Aucune entreprise de l’écosystème n’est reliée à votre compte. Dans ILO Central, ouvrez « Mes entreprises » et créez-les d’abord.</p>
      <div class="actions"><a class="btn btn-p" href="../#/entreprises">Mes entreprises</a></div>`);
  };
  // thème d'ILO Central : barre latérale sombre et accent bleu-vert, sur le design de NEXORA
  const st = document.createElement('style');
  st.textContent = 'html[data-mode=central]{--profond:#0E7490;--cyan-f:#0E7490}html[data-mode=central] .side{background:#15171C}html[data-mode=central] #versCentral{margin-bottom:6px;border-bottom:1px solid #2A2E37}html[data-associe] #versCentral{display:none}.nx-creer{margin-top:14px}';
  document.head.appendChild(st);
});
