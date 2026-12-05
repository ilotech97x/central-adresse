/* =====================================================================
   CHAÎNE WHATSAPP « Woolib & Sousou » — posts prêts à publier (un par jour, en alternance)
   Règles : faits vrais seulement (cahiers WOOLIB.md et SOUSOU.md), aucun prix, aucun numéro de téléphone,
   aucun faux avis, un seul lien par post. WhatsApp interdit les messages automatiques à des inconnus :
   on publie sur NOTRE chaîne (les gens s'abonnent), en un clic, depuis l'onglet « Chaîne WhatsApp ».
   ===================================================================== */
const POSTS_CHAINE = [
  { id: 'w01', marque: 'woolib', format: 'Présentation', texte: `Bonjou tout moun ! 👋

Woolib, c’est la nouvelle appli martiniquaise du quotidien, faite ici par IloTech :
🍛 commander un plat maison, un resto ou vos courses
📦 envoyer un colis avec un livreur
🚕 trouver un taxi, un VTC ou un covoiturage

Elle ouvre petit à petit. Suivez cette chaîne pour être prévenu en premier !
👉 https://ilo-tech.com/woolib/` },
  { id: 's01', marque: 'sousou', format: 'Présentation', texte: `Le sousou, tout le monde connaît. Le cahier où on note qui a versé… et qui « va verser demain » 😅

Sousou, c’est la tontine entre proches, simplement : les règles, les membres, l’ordre des tours, les cotisations et les rappels, au même endroit, sur votre téléphone.

Et Sousou ne touche jamais votre argent : chacun verse comme d’habitude.
👉 https://ilo-tech.com/sousou/` },
  { id: 'w02', marque: 'woolib', format: 'Petite histoire', texte: `Scène de la vie martiniquaise 🎬

Tatie : « Mwen pa ka fè manjé jodi-a. »
Le neveu, à Paris : « Pas de souci Tatie, je te commande quelque chose. »
Tatie : « Depuis Paris ? Ou sé an majisyen ? » 🪄

Bientôt sur Woolib : commander pour un proche qui vit en Martinique, et c’est livré chez lui.
👉 https://ilo-tech.com/woolib/` },
  { id: 's02', marque: 'sousou', format: 'Vrai ou faux', texte: `VRAI ou FAUX : « Avec Sousou, l’argent passe par l’appli. » 🤔

❌ FAUX !
Sousou ne garde jamais l’argent : pas de portefeuille, pas de virement automatique. Chacun verse comme d’habitude, déclare sa cotisation dans l’appli, et l’organisateur la confirme.

L’organisation en plus, la confiance entre proches comme avant. 🤝
👉 https://ilo-tech.com/sousou/` },
  { id: 'w03', marque: 'woolib', format: 'Astuce', texte: `Astuce Colis Woolib 📦

Quand un livreur vous apporte un colis, vous lui donnez un code à 4 chiffres. Pas de code, pas de remise : votre colis ne finit pas chez le voisin 😉
Et à l’arrivée, le livreur prend une photo avec sa position, pour prouver qu’il est bien passé.

👉 https://ilo-tech.com/woolib/` },
  { id: 's03', marque: 'sousou', format: 'Petite histoire', texte: `Le groupe WhatsApp de la tontine, jour de versement :

– « C’est à qui ce mois-ci déjà ? »
– « Moi je croyais que c’était moi »
– « Non, toi c’est en mars »
– « Qui a le cahier ??? » 📒😂

Avec Sousou, l’ordre des tours est fixé dès le départ et tout le monde le voit. Fini les débats !
👉 https://ilo-tech.com/sousou/` },
  { id: 'w04', marque: 'woolib', format: 'Question', texte: `Question du jour 🤔

Si vous pouviez vous faire livrer UNE chose à la maison ce soir, ce serait quoi ?
🍛 un colombo
🥖 du pain chaud
🍕 une pizza
🛒 les courses oubliées

Répondez avec un emoji ! Woolib arrive bientôt pour ça 👉 https://ilo-tech.com/woolib/` },
  { id: 's04', marque: 'sousou', format: 'Astuce', texte: `Astuce Sousou 💡

Avant de lancer une tontine, chaque membre accepte le règlement : le montant, la fréquence, la date de début et l’ordre des tours. C’est noté et daté.

Résultat : pas de « ah bon, c’était pas ça qu’on avait dit » 😉
👉 https://ilo-tech.com/sousou/` },
  { id: 'w05', marque: 'woolib', format: 'Pour les pros', texte: `Vous tenez un restaurant, un snack ou un commerce en Martinique ? 🍽️🏪

Woolib cherche ses premiers partenaires : vos clients pourront commander chez vous depuis leur téléphone et se faire livrer.

L’inscription se fait dans l’espace pro de l’appli :
👉 https://ilo-tech.com/woolib/#/pro` },
  { id: 's05', marque: 'sousou', format: 'Pour qui', texte: `Une tontine, c’est pour qui ? 🌴

👨‍👩‍👧 la famille
👯 les amis
💼 les collègues
🤝 l’association
✈️ la diaspora, qui veut garder le lien avec le pays

Sousou s’adapte à tous : vous invitez vos membres avec un code, et chacun suit tout depuis son téléphone.
👉 https://ilo-tech.com/sousou/` },
  { id: 'w06', marque: 'woolib', format: 'Pour les chauffeurs', texte: `Chauffeurs taxi et VTC de Martinique 🚕

Avec Woolib, vous recevrez des demandes de courses directement sur votre téléphone, en plus de votre clientèle habituelle. À l’arrivée, votre position est enregistrée : c’est plus sûr pour vous comme pour le client.

Inscription dans l’espace chauffeur :
👉 https://ilo-tech.com/woolib/#/chauffeur` },
  { id: 's06', marque: 'sousou', format: 'Coulisses', texte: `Dans Sousou, une cotisation a toujours un statut clair 🔍

⏳ À verser
📝 Déclarée
✅ Confirmée
⚠️ En retard
❓ Contestée

Tout le monde voit où on en est, sans relancer chacun en privé. (Une confirmation dans l’appli n’est pas une preuve bancaire : c’est l’organisateur qui confirme.)
👉 https://ilo-tech.com/sousou/` },
  { id: 'w07', marque: 'woolib', format: 'Pour les livreurs', texte: `Vous avez un scooter, une voiture, du temps libre ? 🛵

Woolib cherche des livreurs en Martinique : repas, courses et colis près de chez vous, quand vous êtes disponible.

Inscription dans l’espace livreur :
👉 https://ilo-tech.com/woolib/#/livreur` },
  { id: 's07', marque: 'sousou', format: 'Question', texte: `Question du jour 💬

Votre première tontine, c’était pour quoi ?
🏠 la maison
🚗 la voiture
🎓 les études
✈️ un voyage
🎉 une fête

Racontez-nous en un mot ! Et pour la prochaine : 👉 https://ilo-tech.com/sousou/` },
  { id: 'w08', marque: 'woolib', format: 'Vrai ou faux', texte: `VRAI ou FAUX : « Woolib, c’est seulement pour les repas. » 🤔

❌ FAUX !
🍛 plats maison, restaurants et courses
🏪 commerces du coin
📦 colis
🚕 taxi, VTC et covoiturage

Tout le quotidien dans une seule appli martiniquaise.
👉 https://ilo-tech.com/woolib/` },
  { id: 's08', marque: 'sousou', format: 'Petite histoire', texte: `Le jour où Tonton a dit : « J’ai versé, je te jure, demande à ma femme ! » 😂

Avec Sousou, pas besoin de témoin : il déclare sa cotisation dans l’appli, l’organisateur la confirme, et c’est noté dans l’historique.
Tonton est content, l’organisateur aussi. 🤝
👉 https://ilo-tech.com/sousou/` },
  { id: 'w09', marque: 'woolib', format: 'Pour tout le monde', texte: `Pas à l’aise avec les applis ? Woolib a été pensée pour vous aussi 👵👴

Des mots simples, de gros boutons, et l’essentiel en quelques gestes : manger, se faire livrer, se déplacer.

Partagez ce message à quelqu’un qui en aurait besoin ❤️
👉 https://ilo-tech.com/woolib/` },
  { id: 's09', marque: 'sousou', format: 'Astuce', texte: `Astuce Sousou 🔔

Plus besoin de jouer au gendarme : Sousou envoie les rappels avant chaque échéance, et le tableau de bord montre qui doit verser, qui a déclaré et qui est en retard.

L’organisateur respire enfin 😮‍💨
👉 https://ilo-tech.com/sousou/` },
  { id: 'w10', marque: 'woolib', format: 'Local', texte: `Pourquoi une appli de livraison faite en Martinique ? 🇲🇶

Parce qu’ici on connaît les quartiers, les mornes, les « après la station, la maison jaune à droite » 😄
Woolib est faite par IloTech, une entreprise martiniquaise, pour les commerces, les livreurs et les chauffeurs d’ici.

👉 https://ilo-tech.com/woolib/` },
  { id: 's10', marque: 'sousou', format: 'Rejoindre', texte: `On vous a envoyé un code Sousou ? 🎟️

Ouvrez Sousou, choisissez « Rejoindre avec un code », lisez le règlement de la tontine et acceptez-le. C’est tout : vous voyez les tours, les échéances et votre prochain versement.

👉 https://ilo-tech.com/sousou/` }
];
