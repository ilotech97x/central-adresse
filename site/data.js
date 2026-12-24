/* =====================================================================
   CONFIGURATION — modifiez ici les contacts, la réception, les prix, packs et services
   ===================================================================== */
const CONFIG = {
  siteUrl: 'https://ilo-tech.com/',   // adresse du site (liens dans les messages, flyers, QR codes)
  // ① Réception par EMAIL (le plus simple) : votre adresse. Chaque demande vous est envoyée par email
  //    via le service gratuit FormSubmit. La 1re fois, FormSubmit vous envoie un email d'activation à valider.
  //    Ensuite, vous pouvez remplacer l'adresse par l'alias secret fourni par FormSubmit (voir README.txt).
  emailReception: 'ilotech.contact@gmail.com',
  emailCopie: 'nolan.bourt@gmail.com',   // reçoit aussi une copie de chaque demande (plusieurs : séparées par des virgules)
  // ② Réception GOOGLE (tableau + planning + rappels + suivi de réparation) : URL du script (README.txt, « INSTALLER LE MOTEUR GOOGLE »).
  //    Les deux peuvent fonctionner ensemble. Si aucun n'est rempli, les demandes partent par WhatsApp.
  endpoint: 'https://script.google.com/macros/s/AKfycbx6NsIGVdNgkN7TdYYP6R_Y6Ds2gr9fXp8PZOz-lIF632DDhaFFuZICs7cDB9VawkrJ/exec',   // moteur sur ilotech.contact@gmail.com
  email: 'ilotech.contact@gmail.com', // adresse de contact affichée aux clients
  avisGoogleUrl: '',
  // réseaux sociaux d'IloTech : affichés en bas des pages et déclarés à Google (laisser vide pour masquer)
  reseaux: {
    instagram: 'https://www.instagram.com/ilo.tech.97/',
    tiktok: 'https://www.tiktok.com/@ilo.tech',
    youtube: 'https://www.youtube.com/@Ilo_Tech',
    facebook: '',
    linkedin: ''
  },
  // partenaires et clients qui acceptent d'être cités (logo dans img/partenaires/) : { nom, url, logo }
  partenaires: [],// lien « Laisser un avis » de votre fiche Google Business (affiché s'il est rempli)
  mentionPrix: 'TVA non applicable, art. 293 B du CGI',  // franchise en base de TVA (micro-entreprise) — affiché sur les devis et tarifs
  agenceDistance: 'ducos',   // agence qui traite les interventions à distance
  deplacementOffertDes: 0,   // 0 : jamais offert, le déplacement suit la zone (comme sur les devis) ; sinon montant de prestation qui l'offre (€)
  margeHaute: 1,             // 1 = pas de fourchette : on affiche « à partir de » (les formules ont un prix fixe)
  validiteDevis: 30,         // jours
  paiement3fois: 500,        // paiement en 3 fois sans frais à partir de ce montant (sites, applications, installations)
  placesParCreneau: 3,       // clients max par agence le matin, et autant l'après-midi (même valeur que CAPACITE dans le script Google)
  delaiMinJours: 1           // pas de rendez-vous le jour même : premier jour réservable = demain
};

// Identité légale (mentions sur les devis et pages légales)
const ENTREPRISE = {
  nomCommercial: 'IloTech',
  exploitant: 'Erwan Labiche, Entrepreneur individuel (EI)',
  siret: '104 702 436 00015',
  adresse: 'Route de Duchesne, 97231 Le Robert, Martinique'
};

// Horaires d'ouverture (jour : [ouverture, fermeture]) — 0 = dimanche
const HORAIRES = { 1: [8, 17], 2: [8, 17], 3: [8, 17], 4: [8, 17], 5: [8, 17], 6: [8, 12] };

const AGENCES = {
  ducos:  { nom: 'Ducos',     de: 'de Ducos',  detail: 'Sud et Centre',      tel: '0696 48 26 78', lat: 14.5754, lng: -60.9772 },
  robert: { nom: 'Le Robert', de: 'du Robert', detail: 'Atlantique et Nord', tel: '0696 48 26 78', lat: 14.6775, lng: -60.9408 }
};

// Frais de déplacement par zone (aller-retour, par intervention)
const ZONES = {
  agence: { nom: "Commune d'agence", prix: 0,  delai: 'Intervention la plus rapide' },
  centre: { nom: 'Centre',           prix: 10, delai: 'Sous 24 à 48 h' },
  sud:    { nom: 'Sud',              prix: 20, delai: 'Sous 48 h' },
  nord:   { nom: 'Nord',             prix: 25, delai: 'Sous 48 à 72 h' }
};

// [commune, zone, agence la plus proche, latitude, longitude] — coordonnées du centre-ville, pour estimer les distances
const COMMUNES = [
  ['Ducos', 'agence', 'ducos', 14.5754, -60.9772], ['Le Robert', 'agence', 'robert', 14.6775, -60.9408],
  ['Fort-de-France', 'centre', 'ducos', 14.6160, -61.0580], ['Le Lamentin', 'centre', 'ducos', 14.6150, -60.9960], ['Schœlcher', 'centre', 'ducos', 14.6170, -61.1000],
  ['Saint-Joseph', 'centre', 'robert', 14.6660, -61.0340], ['Le François', 'centre', 'robert', 14.6150, -60.9020], ['Rivière-Salée', 'centre', 'ducos', 14.5270, -60.9780],
  ['Saint-Esprit', 'centre', 'ducos', 14.5620, -60.9360],
  ['Les Trois-Îlets', 'sud', 'ducos', 14.5380, -61.0340], ["Les Anses-d'Arlet", 'sud', 'ducos', 14.4900, -61.0800], ['Le Diamant', 'sud', 'ducos', 14.4800, -61.0260],
  ['Sainte-Luce', 'sud', 'ducos', 14.4680, -60.9210], ['Rivière-Pilote', 'sud', 'ducos', 14.4870, -60.9030], ['Le Marin', 'sud', 'ducos', 14.4710, -60.8680],
  ['Sainte-Anne', 'sud', 'ducos', 14.4350, -60.8780], ['Le Vauclin', 'sud', 'robert', 14.5450, -60.8380],
  ['La Trinité', 'nord', 'robert', 14.7360, -60.9630], ['Le Gros-Morne', 'nord', 'robert', 14.7070, -61.0030], ['Sainte-Marie', 'nord', 'robert', 14.7830, -60.9960],
  ['Le Marigot', 'nord', 'robert', 14.8220, -61.0290], ['Le Lorrain', 'nord', 'robert', 14.8330, -61.0550], ['Basse-Pointe', 'nord', 'robert', 14.8690, -61.1210],
  ['Ajoupa-Bouillon', 'nord', 'robert', 14.8140, -61.1250], ['Macouba', 'nord', 'robert', 14.8770, -61.1400], ["Grand'Rivière", 'nord', 'robert', 14.8740, -61.1770],
  ['Le Morne-Rouge', 'nord', 'robert', 14.7760, -61.1350], ['Saint-Pierre', 'nord', 'ducos', 14.7430, -61.1750], ['Le Prêcheur', 'nord', 'ducos', 14.8010, -61.2240],
  ['Le Carbet', 'nord', 'ducos', 14.7130, -61.1810], ['Bellefontaine', 'nord', 'ducos', 14.6740, -61.1610], ['Case-Pilote', 'nord', 'ducos', 14.6420, -61.1390],
  ['Le Morne-Vert', 'nord', 'ducos', 14.7060, -61.1460], ['Fonds-Saint-Denis', 'nord', 'ducos', 14.7320, -61.1320]
];

// modes : où le service peut être réalisé (site = chez le client, atelier = dépôt en agence, distance = télé-assistance)
// appareil : true = on demande la marque / le modèle
// note : message affiché à l'étape « Détails »
const SERVICES = [
  // --- Ordinateur : pannes, lenteur, réparations matérielles
  { id: 'repair', icon: 'monitor', nom: 'Dépannage PC', desc: 'Ne démarre plus, plantages', base: 79, fixe: true, gr: 'ordi', modes: ['site', 'atelier', 'distance'], appareil: true,
    note: '79 € par ordinateur, quel que soit le souci : si nous trouvons aussi un virus ou une lenteur, c’est le même prix.',
    compris: ['Diagnostic de la panne', 'Prix confirmé avant de réparer', 'Vos fichiers préservés'], pasCompris: ['Pièces à remplacer (prix annoncé avant)'],
    options: [['boot', 'Windows ne démarre plus', 0, 'Compris'], ['bsod', 'Écran bleu, plantages', 0, 'Compris'], ['screen', 'Écran noir au démarrage', 0, 'Compris'], ['slow', 'PC très lent', 0, 'Compris'], ['reinstall', 'Réinstallation de Windows', 0, 'Compris']] },
  { id: 'boost', icon: 'zap', nom: 'Accélérer Windows', desc: 'Nettoyage et optimisation', base: 79, fixe: true, gr: 'ordi', modes: ['site', 'atelier', 'distance'], appareil: true,
    note: '79 € par ordinateur, quel que soit le souci : si nous trouvons aussi un virus ou une lenteur, c’est le même prix.',
    options: [['startup', 'Démarrage rapide', 0, 'Compris'], ['clean', 'Nettoyage Windows', 0, 'Compris'], ['drivers', 'Pilotes / mises à jour', 0, 'Compris'], ['bloat', 'Logiciels inutiles retirés', 0, 'Compris'], ['gaming', 'Optimisation jeux', 0, 'Compris']] },
  { id: 'hwfixe', icon: 'tower', nom: 'Réparation PC fixe', desc: 'Pièces, montage, upgrade', base: 79, fixe: true, gr: 'ordi', modes: ['atelier', 'site'], appareil: true,
    note: 'Main-d’œuvre 79 €, une ou plusieurs pièces changées. Pièce en plus, prix confirmé avant la réparation. À titre indicatif : alimentation 50 à 90 €, 8 Go de mémoire 30 à 50 €.',
    options: [['psu', 'Alimentation en panne', 0, 'Compris'], ['gpu', 'Pose ou changement carte graphique', 0, 'Compris'], ['ram', 'Ajout de mémoire (RAM)', 0, 'Compris'],
      ['fan', 'Surchauffe, ventilateurs, bruit', 0, 'Compris']] },
  { id: 'hwportable', icon: 'laptop', nom: 'Réparation PC portable', desc: 'Écran, clavier, batterie', base: 79, fixe: true, gr: 'ordi', modes: ['atelier', 'site'], appareil: true,
    note: 'Main-d’œuvre 79 €, une ou plusieurs pièces changées. Pièce en plus, prix confirmé avant la réparation selon le modèle. À titre indicatif : écran 80 à 180 €, clavier 40 à 90 €, batterie 60 à 120 €.',
    options: [['screen', 'Écran cassé', 0, 'Compris'], ['keyboard', 'Clavier', 0, 'Compris'], ['battery', 'Batterie', 0, 'Compris'],
      ['charge', 'Prise de charge', 0, 'Compris'], ['hinge', 'Charnière cassée', 0, 'Compris'], ['fan', 'Surchauffe, ventilateur', 0, 'Compris']] },
  // --- Sécurité
  { id: 'antivirus', icon: 'shield', nom: 'Antivirus & virus', desc: 'Suppression et protection', base: 79, fixe: true, gr: 'ordi', modes: ['site', 'atelier', 'distance'], appareil: true,
    note: '79 € par ordinateur, quel que soit le souci : si nous trouvons aussi un virus ou une lenteur, c’est le même prix.',
    options: [['virus', 'Suppression de virus et pubs', 0, 'Compris'], ['install', 'Installation d’un antivirus', 0, 'Compris'], ['scan', 'Analyse complète du PC', 0, 'Compris'],
      ['browser', 'Navigateur nettoyé (pop-ups, faux messages)', 0, 'Compris'], ['ransom', 'Rançongiciel : diagnostic', 0, 'Compris']] },
  { id: 'comptes', icon: 'lock', nom: 'Comptes & arnaques', desc: 'Piratage, mots de passe', base: 59, fixe: true, modes: ['site', 'atelier', 'distance'],
    note: 'Nous sécurisons vos comptes et appareils. En cas de fraude bancaire, prévenez aussi votre banque et déposez plainte.',
    options: [['hack', 'Compte piraté (email, Facebook…)', 0, 'Compris'], ['pass', 'Gestionnaire de mots de passe', 0, 'Compris'], ['2fa', 'Double authentification', 0, 'Compris'],
      ['parent', 'Contrôle parental', 0, 'Compris'], ['scam', 'Aide après une arnaque en ligne', 0, 'Compris']] },
  // --- Données
  { id: 'sauvegarde', icon: 'cloud', nom: 'Sauvegarde', desc: 'Automatique, en ligne, NAS', base: 59, fixe: true, modes: ['site', 'atelier', 'distance'], appareil: true,
    materiel: { q: 'Le disque réseau (NAS) : vous l’avez déjà ?', ids: ['nasdeja', 'nas2', 'nasdevis'], si: ['nas'] },
    options: [['auto', 'Sauvegarde automatique du PC', 0, 'Compris'], ['cloud', 'Sauvegarde en ligne (cloud)', 0, 'Compris'], ['nas', 'Disque réseau (NAS) : installation, comptes, accès à distance', 119],
      ['nasdeja', 'J’ai déjà le NAS et ses disques', 0, 'Sans frais'], ['nas2', 'NAS 2 baies + 2 disques de 4 To fournis (copie en double)', 549],
      ['nasdevis', 'Autre NAS fourni (prix annoncé avant l’achat)', 0, 'Sur devis'], ['check', 'Vérification d’une sauvegarde existante', 0, 'Compris']] },
  { id: 'recup', icon: 'database', nom: 'Récupération de données', desc: 'Fichiers effacés, disque en panne', base: 99, fixe: true, modes: ['atelier', 'site'], appareil: true,
    note: '99 € pour un appareil. Un disque ouvert en laboratoire (choc, bruit de claquement) se fait chez un spécialiste, sur devis.',
    options: [['deleted', 'Fichiers effacés par erreur', 0, 'Compris'], ['disk', 'Disque endommagé ou muet', 0, 'Compris'], ['usb', 'Clé USB ou carte mémoire', 0, 'Compris'], ['pcdead', 'PC en panne : sauver les fichiers', 0, 'Compris']] },
  { id: 'stockage', icon: 'drive', nom: 'Stockage & transfert', desc: 'SSD, disque, transfert', base: 59, fixe: true, modes: ['atelier', 'site'], appareil: true,
    options: [['ssd', 'Passage au SSD', 0, 'Compris'], ['upgrade', 'Agrandir le stockage', 0, 'Compris'], ['transfer', 'Transfert vers un nouveau PC ou disque', 0, 'Compris'], ['clone', 'Copie complète du disque (clonage)', 0, 'Compris'], ['ssd500', 'SSD 500 Go fourni', 69]] },
  { id: 'recyclage', icon: 'recycle', nom: 'Reprise & recyclage', desc: 'Effacement sécurisé, recyclage', base: 0, modes: ['atelier', 'site'], appareil: true,
    options: [['wipe', 'Effacement sécurisé des données', 19], ['recycle', 'Récupération pour recyclage', 0, 'Gratuit']] },
  // --- Installation
  { id: 'install', icon: 'laptop', nom: 'PC neuf & logiciels', desc: 'Prêt à l’emploi, fichiers transférés', base: 99, fixe: true, modes: ['site', 'atelier', 'distance'], appareil: true,
    note: 'Tout est compris pour un ordinateur : mise en service, fichiers repris de l’ancien, messagerie, logiciels et imprimante. Les licences payantes (Office…) sont en plus.',
    options: [['newpc', 'Mise en service PC neuf', 0, 'Compris'], ['imprimante', 'Imprimante branchée et réglée', 0, 'Compris'], ['transfer', 'Transfert depuis l’ancien PC', 0, 'Compris'], ['office', 'Office / messagerie', 0, 'Compris'], ['soft', 'Installation de logiciels', 0, 'Compris']] },
  { id: 'printer', icon: 'printer', nom: 'Imprimante & scanner', desc: 'Installation et dépannage', base: 59, fixe: true, modes: ['site', 'distance'], appareil: true,
    options: [['wifi', 'Connexion Wi-Fi / réseau', 0, 'Compris'], ['scan', 'Scanner et numérisation', 0, 'Compris'], ['multi', 'Partage sur plusieurs PC', 0, 'Compris'], ['panne', 'Dépannage (bourrage, pilote, erreur)', 0, 'Compris']] },
  { id: 'ups', icon: 'battery', nom: 'Onduleur', desc: 'Protection contre les coupures', base: 59, fixe: true, modes: ['site'], appareil: true,
    note: 'Nous posons votre onduleur, ou nous le fournissons, choisi selon ce qu’il doit protéger.',
    materiel: { q: 'Avez-vous déjà l’onduleur ?', ids: ['deja', 'ups600', 'ups1500'] },
    options: [['deja', 'J’ai déjà l’onduleur', 0, 'Sans frais'], ['ups600', 'Onduleur 600 VA fourni (PC, box, TV)', 99], ['ups1500', 'Onduleur 1500 VA fourni (serveur, caisse)', 279],
      ['auto', 'Arrêt automatique du PC', 0, 'Compris'], ['box', 'Protection box et TV', 0, 'Compris'], ['battery', 'Changement de batterie', 0, 'Compris'], ['pro', 'Onduleur pour serveur ou caisse', 59], ['station', 'Batterie nomade pour les coupures, fournie et réglée', 0, 'Sur devis']] },
  // --- Consoles
  { id: 'console', icon: 'gamepad', nom: 'Entretien console', desc: 'Nettoyage, stockage, réparation', base: 59, modes: ['atelier', 'site'], appareil: true,
    options: [['clean', 'Nettoyage complet + pâte thermique', 0, 'Compris'], ['storage', 'Changer / agrandir le stockage', 0, 'Compris'], ['update', 'Mises à jour et configuration', 0, 'Compris'],
      ['manette', 'Manette qui dérive', 0, 'Compris'], ['hdmi', 'Réparation port HDMI', 30]] },
  { id: 'emulation', icon: 'joystick', nom: 'Émulation & rétro', desc: 'Émulateurs, console rétro', base: 59, fixe: true, modes: ['atelier', 'site'], appareil: true,
    note: 'Nous installons uniquement des émulateurs légaux. Les jeux doivent provenir de copies que vous possédez.',
    options: [['emu', 'Installation d’émulateurs', 0, 'Compris'], ['retro', 'Console rétro sur Raspberry Pi (hors matériel)', 0, 'Compris'], ['handheld', 'Steam Deck / console portable PC', 0, 'Compris']] },
  { id: 'gamer', icon: 'tower', nom: 'PC gamer sur mesure', desc: 'Conseil, montage, optimisation', base: 149, fixe: true, modes: ['atelier', 'site'],
    note: '149 € pour un PC monté, installé, réglé et testé. Vos pièces, ou une configuration choisie pour votre budget : liste et prix annoncés avant l’achat. Pour améliorer un PC que vous avez déjà : « Réparation PC fixe », 79 €.',
    materiel: { q: 'Avez-vous déjà les pièces ?', ids: ['deja', 'fourni'] },
    options: [['deja', 'J’ai déjà les pièces', 0, 'Sans frais'], ['fourni', 'IloTech fournit les pièces (liste et prix annoncés avant l’achat)', 0, 'Sur devis'],
      ['build', 'Montage complet', 0, 'Compris'], ['windows', 'Windows et pilotes installés', 0, 'Compris'], ['tuning', 'Optimisation jeux et tests', 0, 'Compris'],
      ['cable', 'Gestion des câbles et RGB', 0, 'Compris']] },
  // --- Caméras
  { id: 'camera', icon: 'camera', nom: 'Vidéosurveillance', desc: 'Réglage 79 €, pose de 2 caméras 299 €, de 4 caméras 449 €', base: 79, modes: ['site'],
    note: 'Le prix de pose dépend du nombre de caméras. Vous avez déjà le matériel ? Nous le posons. Sinon, nous fournissons un kit fiable, choisi pour la chaleur, l’humidité et l’air salin.',
    compris: ['Repérage des angles et des zones à couvrir', 'Réglage de l’application sur vos téléphones', 'Alertes de mouvement', 'Explications et mode d’emploi'],
    pasCompris: ['Câblage dans les murs ou en tranchée (sur devis)'],
    travail: { q: 'Que faut-il faire ?', ids: ['cam2', 'cam4', 'cam6', 'cam8', 'solaire', 'reglage'] },
    materiel: { q: 'Avez-vous déjà les caméras ?', ids: ['deja', 'kit2', 'kit4', 'kit8', 'fourni'], si: ['cam2', 'cam4', 'cam6', 'cam8'] },
    plus: ['night', 'remote', 'nvr'], fourni: ['nvr', 'solaire'],
    options: [['deja', 'J’ai déjà les caméras (pose seulement)', 0, 'Sans frais'], ['kit2', 'Kit 2 caméras Wi-Fi fourni (vision de nuit, application)', 219],
      ['kit4', 'Kit 4 caméras + enregistreur fourni', 549], ['kit8', 'Kit 8 caméras + enregistreur fourni', 899], ['fourni', 'Autre matériel fourni (prix annoncé avant l’achat)', 0, 'Sur devis'],
      ['cam2', 'Pose de 2 caméras', 220], ['cam4', 'Pose de 4 caméras', 370], ['cam6', 'Pose de 6 caméras', 520], ['cam8', 'Pose de 8 caméras', 670], ['reglage', 'Réglage seul : vos caméras sont déjà posées', 0, 'Rien en plus'],
      ['night', 'Réglage vision de nuit et zones de détection', 0, 'Compris'], ['remote', 'Accès smartphone pour toute la famille', 0, 'Compris'], ['nvr', 'Enregistreur avec disque fourni (si absent du kit)', 190],
      ['solaire', 'Caméra solaire 4G fournie et posée (sans prise ni Wi-Fi)', 270]] },
  { id: 'alarme', icon: 'bell', nom: 'Alarme & accès', desc: 'Alarme, visiophone, serrure', base: 99, fixe: true, modes: ['site'],
    note: '99 € de pose et réglage, jusqu’à 2 équipements (alarme et ses détecteurs, visiophone, serrure, portail). Au-delà, le devis précise. Le matériel : le vôtre, un kit fourni, ou un devis avant l’achat.',
    plus: ['alarm', 'visio', 'lock', 'portail', 'detect'],
    materiel: { q: 'Avez-vous déjà le matériel ?', ids: ['deja', 'kitalarme', 'fourni'] },
    options: [['deja', 'J’ai déjà le matériel', 0, 'Sans frais'], ['kitalarme', 'Kit alarme connectée fourni (centrale, sirène, 2 détecteurs, badges)', 249], ['fourni', 'IloTech fournit le matériel (prix annoncé avant l’achat)', 0, 'Sur devis'],
      ['alarm', 'Pose et réglage de l’alarme connectée', 0, 'Compris'], ['visio', 'Visiophone / sonnette vidéo', 0, 'Compris'], ['lock', 'Serrure connectée', 0, 'Compris'],
      ['portail', 'Portail ou garage connecté', 0, 'Compris'], ['detect', 'Détecteurs (fumée, ouverture)', 0, 'Compris']] },
  // --- Domotique
  { id: 'domotique', icon: 'home', nom: 'Domotique', desc: 'Maison connectée, automatismes', base: 99, fixe: true, modes: ['site'],
    note: '99 € de pose et réglage, jusqu’à 10 appareils connectés (lampes, prises, clim, volets). Au-delà, le devis précise. Le matériel : le vôtre, un pack de départ fourni, ou un devis avant l’achat.',
    plus: ['hub', 'light', 'plug', 'clim', 'scenes', 'energy'],
    materiel: { q: 'Avez-vous déjà le matériel ?', ids: ['deja', 'kitdomo', 'fourni'] },
    options: [['deja', 'J’ai déjà le matériel', 0, 'Sans frais'], ['kitdomo', 'Pack de départ fourni (box + 4 prises connectées)', 149], ['fourni', 'IloTech fournit le matériel (prix annoncé avant l’achat)', 0, 'Sur devis'],
      ['hub', 'Box domotique / assistant vocal', 0, 'Compris'], ['light', 'Éclairage connecté (par pièce)', 0, 'Compris'], ['plug', 'Prises connectées et programmation', 0, 'Compris'],
      ['clim', 'Clim et volets pilotés au téléphone', 0, 'Compris'], ['scenes', 'Scénarios automatiques (départ, nuit)', 0, 'Compris'], ['energy', 'Suivi de la consommation électrique', 0, 'Compris']] },
  // --- TV & multimédia
  { id: 'multimedia', icon: 'tv', nom: 'TV, box & multimédia', desc: 'Installation et réglages', base: 59, fixe: true, modes: ['site'],
    plus: ['tv', 'box', 'son', 'proj', 'cast', 'mural', 'support'], fourni: ['support'],
    options: [['tv', 'Installation et réglage TV connectée', 0, 'Compris'], ['box', 'Box internet / TV et chaînes', 0, 'Compris'], ['son', 'Barre de son / home cinéma', 0, 'Compris'],
      ['proj', 'Vidéoprojecteur', 0, 'Compris'], ['cast', 'Afficher le téléphone sur la TV', 0, 'Compris'], ['mural', 'Fixation murale de la TV (hors support)', 0, 'Compris'], ['support', 'Support mural fourni (jusqu’à 65 pouces)', 49]] },
  // --- Wi-Fi
  { id: 'starlink', icon: 'satellite', nom: 'Installation Starlink', desc: 'Mise en service 59 €, pose complète 119 €, sur toiture 199 €', base: 59, modes: ['site'],
    baseNom: 'mise en service et tests', baseDetail: 'Configuration de la connexion et du Wi-Fi Starlink, tests de connexion et explications.',
    note: 'Vous avez déjà le kit ? Nous le posons. Sinon, deux choix : vous le commandez vous-même sur starlink.com et nous vous guidons, ou nous le fournissons, prêt à poser. L’abonnement mensuel se prend toujours chez Starlink, à votre nom. Starlink apporte internet, pas les chaînes : un abonnement TV séparé reste nécessaire.',
    compris: ['Mise en service du kit et réglage du Wi-Fi Starlink', 'Contrôle de l’accès internet et test de débit devant vous', 'Explications pour l’application Starlink'],
    pasCompris: ['Abonnement Starlink (à votre nom, payé à Starlink)', 'Abonnements TV (Molotov, CANAL+…) et boîtier TV', 'Gros travaux de maçonnerie, peinture ou reprise', 'Pose en hauteur au-delà d’un étage (sur devis)'],
    travail: { q: 'Que faut-il faire ?', ids: ['pose', 'config', 'reprise'] },
    materiel: { q: 'Avez-vous déjà le kit Starlink ?', ids: ['deja', 'commande', 'kitstd', 'kitmini'], si: ['pose'] },
    plus: { pose: ['toit', 'support', 'fixations', 'cable', 'wifiexist', 'tvweb', 'mesh', 'secours'], config: ['wifiexist', 'tvweb', 'mesh', 'secours'], reprise: ['toit', 'support', 'fixations', 'cable', 'wifiexist'] },
    fourni: ['support', 'mat', 'fixations', 'cable45', 'mesh', 'onduleur'],
    options: [['pose', 'Installation complète : préparation, pose et raccordement', 60, '', 'Repérage de l’emplacement, pose au sol ou au mur, câble acheminé et raccordé entre l’antenne et le routeur.'],
      ['config', 'Mise en service seule : l’antenne est déjà posée et raccordée', 0, 'Rien en plus'],
      ['reprise', 'Dépannage ou déplacement d’une antenne déjà posée', 20, '', 'Diagnostic des coupures, nouvel emplacement sans obstacle si besoin, câble repris et testé.'],
      ['deja', 'J’ai déjà le kit Starlink', 0, 'Sans frais'], ['commande', 'Je le commande moi-même sur starlink.com, avec votre aide (prix Starlink du moment, payé à Starlink)', 0, 'Aide offerte'],
      ['kitstd', 'Kit Starlink Standard fourni : antenne et routeur Wi-Fi', 273.5, '', 'Antenne et équipement principal de réception internet par satellite.'],
      ['kitmini', 'Kit Starlink Mini fourni (bateau, véhicule, petit logement)', 399],
      ['toit', 'Installation de l’antenne sur toiture', 80, '', 'Pose du support, fixation et vérification de la stabilité.'],
      ['support', 'Support pivotant fourni', 98, '', 'Fixe et maintient l’antenne sur la toiture.'],
      ['mat', 'Mât ou support mural fourni (acier galvanisé)', 59],
      ['fixations', 'Fixations et traversée murale', 0, 'Compris', 'Attaches de câble, vis, chevilles et consommables de perçage, avec une finition simple du passage.'],
      ['cable', 'Câble long ou passage en gaine (jusqu’à 30 m)', 39], ['cable45', 'Câble Starlink 45 m fourni (antenne loin de la maison)', 129],
      ['wifiexist', 'Raccordement de votre Wi-Fi existant', 0, 'Compris', 'Box, routeur ou borne déjà en place, vérifié et raccordé s’il est compatible.'],
      ['tvweb', 'TV par internet', 0, 'Compris', 'Application TV de votre choix installée sur un appareil compatible que vous fournissez.'],
      ['mesh', '2 bornes Wi-Fi mesh fournies et réglées (toute la maison)', 199],
      ['secours', 'Secours automatique : box et Starlink ensemble', 59], ['onduleur', 'Onduleur fourni : internet maintenu pendant les coupures', 139],
      ['mini', 'Starlink Mini : réglage bateau, véhicule ou chantier', 29]] },
  { id: 'network', icon: 'wifi', nom: 'Internet et Wi-Fi', desc: 'Toute la maison, un seul prix', base: 99, modes: ['site'],
    travail: { q: 'Que faut-il faire ?', ids: ['config', 'mesh', 'cabling'] },
    materiel: { q: 'Faut-il du matériel ?', ids: ['rien', 'deja', 'mesh2', 'mesh3'], si: ['mesh'] },
    plus: { config: ['router', 'audit'], mesh: ['router', 'audit'], cabling: ['router', 'mesh'] },
    options: [['config', 'Réglage seul : la box ou le Wi-Fi sont déjà en place', 0, 'Rien en plus'], ['rien', 'Pas de matériel à ajouter (réglages seulement)', 0, 'Sans frais'], ['deja', 'J’ai déjà le matériel', 0, 'Sans frais'], ['mesh2', '2 bornes Wi-Fi mesh fournies', 179], ['mesh3', '3 bornes Wi-Fi mesh fournies (grande maison, étage)', 249],
      ['audit', 'Diagnostic Wi-Fi', 0, 'Compris'], ['wifi', 'Amélioration Wi-Fi', 0, 'Compris'], ['mesh', 'Wi-Fi dans toute la maison : pose et réglage des bornes', 0, 'Compris'], ['router', 'Configuration box / routeur', 0, 'Compris'], ['cabling', 'Câblage', 99], ['pro', 'Réseau professionnel', 199]] },
  // --- Aide & suivi
  { id: 'cours', icon: 'users', nom: 'Cours & accompagnement', desc: 'Débutants, seniors, à domicile', base: 39, modes: ['site', 'atelier', 'distance'],
    note: 'Séance d’1 h à votre rythme. Cochez les sujets qui vous intéressent.',
    options: [['mail', 'Emails, WhatsApp, appels vidéo', 0, 'Inclus'], ['banque', 'Banque et démarches en ligne', 0, 'Inclus'], ['photos', 'Photos : ranger et partager', 0, 'Inclus'],
      ['arnaques', 'Repérer les arnaques', 0, 'Inclus'], ['ia', 'Découvrir l’intelligence artificielle (ChatGPT…) sans risque', 0, 'Inclus'], ['h2', 'Séance de 2 h au lieu d’1 h', 25], ['carnet', 'Carnet de 5 séances', 99]] },
  { id: 'demarches', icon: 'doc', nom: 'Démarches en ligne', desc: 'CAF, impôts, Ameli, France Travail, ANTS', base: 29, modes: ['atelier', 'distance', 'site'],
    note: 'Séance d’1 h : on fait la démarche AVEC vous, sur votre compte, et vous repartez en sachant la refaire. Apportez vos identifiants et vos papiers (ou on crée les comptes ensemble).',
    compris: ['La démarche faite ensemble, pas à pas', 'Création ou déblocage des comptes (FranceConnect, CAF, Ameli, impôts)', 'Justificatifs photographiés et envoyés', 'Une fiche pour la refaire seul'],
    pasCompris: ['Frais demandés par l’administration (timbres fiscaux, photos d’identité)'],
    options: [['comptes', 'Créer ou débloquer mes comptes (FranceConnect, CAF, Ameli, impôts)', 0, 'Inclus'], ['scan', 'Photographier et envoyer mes justificatifs', 0, 'Inclus'],
      ['long', 'Dossier long : déclaration de revenus, prime d’activité, retraite, logement (30 min de plus)', 15], ['carnet', 'Carnet de 4 séances (25 € la séance)', 71]] },
  { id: 'abonnement', icon: 'repeat', nom: 'Abonnement entretien', desc: 'Suivi mensuel de votre PC', base: 9.9, mensuel: true, modes: ['distance', 'site'],
    note: 'Inclus chaque mois : contrôle de votre PC à distance, suivi de vos sauvegardes et tarif réduit sur les dépannages.',
    options: [['pc2', 'Ordinateur supplémentaire', 4.9], ['visite', 'Visite annuelle à domicile', 5], ['prio', 'Intervention prioritaire', 3]] },
  // --- Mobile & tablette
  { id: 'mobile', icon: 'smartphone', nom: 'Smartphone & tablette', desc: 'Réparation, transfert, réglages', base: 59, fixe: true, modes: ['atelier', 'site'], appareil: true,
    note: 'Main-d’œuvre 59 €, quel que soit le souci. Pièce en plus, prix confirmé avant la réparation selon le modèle. À titre indicatif : écran 60 à 250 €, batterie 40 à 90 €.',
    options: [['screen', 'Écran cassé', 0, 'Compris'], ['battery', 'Batterie qui ne tient plus', 0, 'Compris'], ['eau', 'Tombé dans l’eau : diagnostic', 0, 'Compris'],
      ['transfer', 'Transfert vers un nouveau téléphone', 0, 'Compris'], ['backup', 'Sauvegarde des photos et contacts', 0, 'Compris'], ['setup', 'Configuration et applications', 0, 'Compris'],
      ['parent', 'Contrôle parental', 0, 'Compris']] },
  // --- Web & apps (pro et particuliers)
  { id: 'siteweb', icon: 'globe', nom: 'Développement web', desc: 'Page unique, site vitrine ou boutique', base: 390, modes: ['distance', 'site', 'atelier'],
    note: 'Le prix de base est un site d’une page. Le site vous appartient (accès remis), avec 3 mois de maintenance offerts. Paiement en 3 fois sans frais dès 500 €. Entreprise de moins de 30 salariés : le Pass Numérique de la Collectivité Territoriale de Martinique peut financer une partie du projet, sous conditions. On vous aide à monter le dossier.',
    compris: ['Site d’une page adapté au téléphone', 'Textes et photos mis en forme', 'Formulaire de contact et bouton WhatsApp', 'Mise en ligne et 2 séries de retouches'],
    pasCompris: ['Hébergement et nom de domaine (option, ou maintenance)', 'Rédaction complète des textes', 'Photos professionnelles (voir drone)'],
    options: [['pages', 'Site vitrine complet (jusqu’à 5 pages)', 300], ['resa', 'Prise de rendez-vous en ligne', 290], ['shop', 'Boutique en ligne (jusqu’à 30 produits, paiement par carte)', 790],
      ['seo', 'Référencement local (Google)', 120], ['domain', 'Nom de domaine + email pro (1 an)', 49], ['logo', 'Logo simple', 90]] },
  { id: 'appmobile', icon: 'smartphone', nom: 'Application mobile', desc: 'Espaces clients, outils métier', base: 1290, modes: ['distance', 'site', 'atelier'],
    note: 'Pour décider sans risque : une maquette cliquable à tester sur votre téléphone (290 €), déduite si vous commandez l’application. Paiement en 3 fois sans frais.',
    compris: ['Application web installable sur téléphone', 'Jusqu’à 5 écrans', 'Code et accès remis', 'Mise en ligne et prise en main'],
    pasCompris: ['Frais Apple et Google (si publication sur les Stores)', 'Hébergement (quelques euros par mois)', 'Nouvelles fonctions après livraison (sur devis)'],
    options: [['client', 'Espace client (compte, historique)', 490], ['rdv', 'Réservation / rendez-vous', 390], ['notif', 'Notifications', 190],
      ['admin', 'Interface de gestion', 490], ['stores', 'Publication App Store / Google Play', 190]] },
  { id: 'maintweb', icon: 'repeat', nom: 'Maintenance de site', desc: 'Mises à jour, sauvegardes, modifs', base: 29, mensuel: true, modes: ['distance'],
    note: 'Prix par mois, sans engagement. Pour un site fait ailleurs, une première sauvegarde et un bilan sont faits avant tout.',
    compris: ['Mises à jour du site', 'Sauvegarde chaque semaine, restauration testée', 'Surveillance : alerte si le site tombe', 'Petit rapport chaque mois'],
    pasCompris: ['Nouvelles pages ou fonctions (option ou devis)', 'Hébergement (option)'],
    options: [['heberg', 'Hébergement, nom de domaine et cadenas https', 15], ['secu', 'Surveillance sécurité renforcée', 10], ['modifs', '1 h de modifications par mois', 25], ['stats', 'Rapport de visites mensuel', 5]] },
  { id: 'sitepirate', icon: 'alert', nom: 'Site piraté ou en panne', desc: 'Remise en ligne rapide', base: 149, modes: ['distance'],
    note: 'Votre site ne s’affiche plus, affiche une erreur ou a été piraté : il est remis en ligne, avec un rapport de ce qui s’est passé. Prix fixe annoncé avant.',
    compris: ['Diagnostic de la panne', 'Remise en ligne du site', 'Rapport simple : la cause et quoi faire'],
    pasCompris: ['Refonte du site (voir Développement web)'],
    options: [['nettoyage', 'Nettoyage du piratage et faille fermée', 100], ['lent', 'Site trop lent (images, cache)', 49], ['sauvegarde', 'Mise en place d’une sauvegarde automatique', 39]] },
  // --- Cybersécurité (pros)
  { id: 'cyberexpress', icon: 'search', nom: 'Contrôle sécurité express', desc: 'Votre site et vos emails vérifiés', base: 79, modes: ['distance'],
    note: 'Un premier contrôle, à distance et sans rien toucher : vous savez en quelques jours ce qui va bien et ce qui est à corriger. Déduit si vous commandez l’audit dans le mois.',
    compris: ['Cadenas https et en-têtes de sécurité', 'Logiciels et extensions à jour', 'Emails protégés contre l’usurpation (SPF, DMARC)', 'Rapport court avec les priorités'],
    pasCompris: ['Tests à la main des comptes et formulaires (voir l’audit)', 'Corrections (sur devis)'],
    options: [['site2', 'Site web supplémentaire', 39], ['appel', 'Explication du rapport au téléphone (20 min)', 0, 'Offert']] },
  { id: 'cyber', icon: 'lock', nom: 'Audit cybersécurité', desc: 'Vérifications autorisées, corrections', base: 290, modes: ['distance', 'site'],
    note: 'Uniquement sur vos propres systèmes ou avec autorisation écrite. Rapport clair : constats expliqués et corrections ciblées. Des aides publiques (Pass Numérique de la CTM, programmes européens) financent parfois une partie : nous vérifions celles qui s’appliquent et montons le dossier avec vous.',
    compris: ['Accord écrit sur ce qui est vérifié', 'Vérifications à la main (comptes, formulaires, sauvegardes)', 'Rapport classé par priorité', 'Contre-vérification après vos corrections'],
    pasCompris: ['Attaques destructives : rien n’est supprimé ni bloqué', 'Certification officielle'],
    options: [['site', 'Vérification d’un site web supplémentaire', 150], ['email', 'Sécurité des emails (SPF, DMARC)', 90], ['acces', 'Revue des accès et mots de passe', 120],
      ['fix', 'Corrections ciblées (par heure)', 59], ['form', 'Sensibilisation de l’équipe (1 h)', 99]] },
  // --- Drone & impression 3D
  { id: 'drone', icon: 'drone', nom: 'Drone', desc: 'Photos, vidéos, toitures vues du ciel', base: 149, modes: ['site'],
    note: 'Forfait : 30 minutes sur place et une dizaine de photos retouchées, livrées sous 48 h. Selon la météo et les zones de vol autorisées.',
    compris: ['30 min de vol sur place', 'Une dizaine de photos HD retouchées', 'Livraison en ligne sous 48 h'],
    pasCompris: ['Zones interdites de vol (aéroport, sites protégés)', 'Montage long (sur devis)'],
    options: [['photo', 'Photos aériennes', 0, 'Inclus'], ['video', 'Clip vidéo 4K monté (30 à 45 s)', 120], ['inspect', 'Inspection de toiture avec rapport photo', 60], ['chantier', 'Suivi de chantier (passage suivant)', 99]] },
  { id: 'impression3d', icon: 'box', nom: 'Impression 3D', desc: 'Objets, supports, pièces simples', base: 25, modes: ['atelier', 'distance'],
    note: 'Prix de base : un objet jusqu’à 10 cm d’après un fichier existant, à retirer en agence. Plus grand, ou plusieurs pièces : prix annoncé avant d’imprimer.',
    compris: ['Objet jusqu’à 10 cm', 'Matière et couleur au choix (PLA ou PETG)', 'Retrait en agence'],
    pasCompris: ['Création du modèle 3D au-delà de 15 min (49 € de l’heure)'],
    options: [['fichier', 'Impression d’un fichier existant', 0, 'Inclus'], ['adapt', 'Adaptation simple d’un modèle', 25], ['piece', 'Pièce de remplacement (mesure et modèle)', 35], ['serie', 'Petite série (5 pièces ou plus)', 0, 'Sur devis']] },
  // --- Immobilier
  { id: 'immobilier', icon: 'home', nom: 'Pack immobilier', desc: 'Photos, vidéo et drone pour vendre ou louer', base: 199, modes: ['site'],
    note: 'Pour agences, propriétaires et locations saisonnières : des images qui donnent envie de visiter, prêtes pour les annonces et les réseaux.',
    compris: ['15 photos intérieures retouchées', 'Photos aériennes par drone (selon la zone de vol)', 'Livraison en ligne sous 48 h', 'Formats prêts pour les annonces et les réseaux'],
    pasCompris: ['Home staging et ménage avant les photos'],
    options: [['visite3d', 'Visite virtuelle 3D et 360° (démo sur immo.ilo-tech.com)', 0, 'Sur devis'], ['carnet', 'Carnet numérique du logement (équipements, garanties, rappels)', 149], ['video', 'Vidéo de visite montée (60 à 90 s)', 149], ['page', 'Page web dédiée au bien (lien à partager)', 149], ['reseaux', 'Publication et publicité sur les réseaux (hors budget)', 99],
      ['serrure', 'Location saisonnière : serrure connectée posée et réglée', 89], ['wifi', 'Location saisonnière : Wi-Fi ou Starlink pour les voyageurs', 79], ['guide', 'Livret d’accueil numérique avec QR code', 59]] },
  // --- Programmation
  { id: 'devsurmesure', icon: 'code', nom: 'Programmation sur mesure', desc: 'Automatisation, outils, logiciels', base: 190, modes: ['distance', 'site', 'atelier'],
    note: 'Devis après un premier échange gratuit : nous partons de votre besoin réel, et le programme vous appartient.',
    options: [['excel', 'Automatisation Excel / Google Sheets', 90], ['script', 'Script ou petit outil sur mesure', 190], ['logiciel', 'Logiciel métier (gestion, stocks, planning)', 890],
      ['api', 'Connexion entre vos outils (API)', 290]] },
  // --- Intelligence artificielle
  { id: 'iapro', icon: 'sparkles', nom: 'Intelligence artificielle', desc: 'Formation, assistants et automatisations', base: 149, modes: ['distance', 'site', 'atelier'],
    note: 'On part de vos tâches réelles : ce qui prend du temps, ce qui se répète. L’IA fait le travail, vous gardez le contrôle, et vos données restent protégées.',
    compris: ['Bilan des tâches où l’IA fait gagner du temps', 'Formation de 2 h avec vos vrais exemples', 'Règles simples pour protéger vos données et celles de vos clients'],
    pasCompris: ['Abonnements aux outils d’IA (ChatGPT, Copilot, Gemini…), si vous en prenez'],
    options: [['assistant', 'Assistant IA qui répond à vos clients (site ou WhatsApp)', 390], ['auto', 'Automatisation avec l’IA (emails, devis, tri de documents)', 290],
      ['contenu', 'Textes et visuels pour vos réseaux, avec l’IA', 149], ['outils', 'Mise en place de ChatGPT, Copilot ou Gemini pour l’équipe', 99],
      ['charte', 'Charte d’utilisation de l’IA et protection des données', 149], ['flux', 'Outils reliés entre eux : formulaires, devis, factures, agenda, WhatsApp', 290], ['suivi', 'Séance de suivi (1 h) un mois après', 59]] },
  // --- Marketing
  { id: 'marketing', icon: 'megaphone', nom: 'Stratégie marketing', desc: 'Être visible, trouver des clients', base: 149, modes: ['distance', 'site', 'atelier'],
    note: 'On commence par un bilan de votre visibilité (Google, réseaux, site), puis un plan simple avec les actions qui rapportent le plus.',
    options: [['google', 'Fiche Google Maps optimisée', 79], ['pub', 'Campagne de publicité Facebook / Instagram', 99], ['contenu', '4 visuels ou vidéos courtes', 149],
      ['emailing', 'Emailing / newsletter clients', 89], ['form', 'Formation réseaux sociaux (2 h)', 99]] },
  { id: 'reseaux', icon: 'trending', nom: 'Agence réseaux sociaux', desc: 'Tous vos réseaux, publiés automatiquement', base: 149, mensuel: true, modes: ['distance'],
    note: 'Prix par mois, sans engagement : nous préparons vos contenus, les programmons sur tous vos réseaux et comptes, et vous envoyons un bilan chaque mois.',
    compris: ['Instagram, Facebook, TikTok, LinkedIn, YouTube Shorts et fiche Google', 'Calendrier de publication programmé à l’avance (Buffer)', 'Publications chaque semaine, même quand vous êtes occupé', 'Bilan mensuel : vues, abonnés, messages reçus'],
    pasCompris: ['Budget de publicité payé aux réseaux sociaux'],
    options: [['comptes', 'Compte ou marque supplémentaire', 79], ['videos', '4 vidéos courtes par mois', 99], ['pubs', 'Gestion de vos publicités', 49], ['avis', 'Réponses aux avis Google', 29], ['messages', 'Réponses aux messages et commentaires', 59]] },
  { id: 'contenuia', icon: 'sparkles', nom: 'Contenus vidéo créés avec l’IA', desc: 'Vidéos courtes, carrousels, voix et sous-titres', base: 199, mensuel: true, modes: ['distance'],
    note: 'Prix par mois : une production régulière de vidéos courtes et de visuels, créés avec l’intelligence artificielle et vérifiés par un humain, puis publiés tout seuls.',
    compris: ['8 vidéos courtes par mois (Reels, TikTok, Shorts) avec voix et sous-titres', '8 visuels ou carrousels', 'Idées de sujets adaptées à votre activité', 'Publication automatique sur vos réseaux'],
    pasCompris: ['Tournage sur place (option drone ou vidéo)', 'Budget de publicité'],
    options: [['plus', '8 vidéos de plus par mois', 149], ['mascotte', 'Mascotte ou avatar à votre image (création amortie sur 6 mois)', 49], ['langues', 'Versions en créole ou en anglais', 49]] },
  // --- Entreprises
  { id: 'reseaupro', icon: 'network', nom: 'Réseau d’entreprise', desc: 'Câblage, Wi-Fi pro, serveur', base: 79, modes: ['site'],
    note: 'Les prix ci-dessous sont la main-d’œuvre. Le matériel (switch, bornes, NAS) : le vôtre, ou fourni avec un prix annoncé avant l’achat.',
    materiel: { q: 'Avez-vous déjà le matériel ?', ids: ['deja', 'fourni'] },
    options: [['deja', 'J’ai déjà le matériel', 0, 'Sans frais'], ['fourni', 'IloTech fournit le matériel (prix annoncé avant l’achat)', 0, 'Sur devis'],
      ['cablage', 'Câblage RJ45 (par prise)', 39], ['baie', 'Baie de brassage et switch', 149], ['wifipro', 'Wi-Fi professionnel multi-bornes', 149],
      ['vpn', 'Accès à distance / télétravail (VPN)', 99], ['nas', 'Serveur de fichiers partagé (NAS)', 129], ['invite', 'Wi-Fi invités séparé', 49]] },
  { id: 'cloudpro', icon: 'mail', nom: 'Emails pro & Microsoft 365', desc: 'Adresses à votre nom, cloud', base: 49, modes: ['distance', 'site'],
    note: 'Abonnements Microsoft 365 ou Google Workspace non inclus (à partir de quelques euros par utilisateur et par mois).',
    options: [['domaine', 'Adresses email à votre nom (domaine)', 49], ['m365', 'Mise en place Microsoft 365 ou Google Workspace', 79], ['migration', 'Transfert des anciens emails', 59],
      ['partage', 'Agendas et fichiers partagés', 39], ['postes', 'Configuration des ordinateurs et téléphones (par poste)', 15]] },
  { id: 'pos', icon: 'receipt', nom: 'Caisse enregistreuse', desc: 'Pour commerces', base: 149, modes: ['site'],
    note: 'Les prix ci-dessous sont l’installation et le réglage. Le matériel : le vôtre, notre kit complet, ou un devis. Logiciel de caisse certifié (abonnement chez l’éditeur, non inclus).',
    materiel: { q: 'Avez-vous déjà le matériel de caisse ?', ids: ['deja', 'kitcaisse', 'fourni'] },
    options: [['deja', 'J’ai déjà le matériel', 0, 'Sans frais'], ['kitcaisse', 'Kit caisse fourni : écran tactile, imprimante ticket, tiroir, lecteur', 1090], ['fourni', 'IloTech fournit le matériel (prix annoncé avant l’achat)', 0, 'Sur devis'],
      ['touch', 'Écran tactile : installation et réglage', 49], ['drawer', 'Tiroir-caisse : branchement', 19], ['scanner', 'Lecteur code-barres : réglage', 19],
      ['printer', 'Imprimante ticket : réglage', 29], ['stock', 'Articles et stock importés', 99], ['tpe', 'Liaison terminal CB', 39]] },
  { id: 'maintenance', icon: 'tools', nom: 'Maintenance informatique', desc: 'Assistance et entretien du parc', base: 49, modes: ['site', 'distance'], appareil: true,
    compris: ['Assistance par téléphone et à distance', 'Mises à jour et antivirus suivis', 'Un interlocuteur qui connaît votre parc'], pasCompris: ['Matériel et licences'],
    options: [['pc', 'Entretien des postes', 30], ['security', 'Antivirus des postes', 25], ['server', 'Serveur', 89], ['check', 'Bilan de santé du parc', 19]] },
  // --- Continuité d'activité : cyclones, coupures, orages (spécifique aux Antilles)
  { id: 'cyclone', icon: 'battery', nom: 'Plan cyclone & continuité', desc: 'Sauvegardes, secours internet, redémarrage', base: 190, modes: ['site', 'distance'],
    note: 'Saison cyclonique, coupures de courant, orages : votre activité continue, ou repart en quelques heures au lieu de quelques semaines. Matériel (onduleurs, parafoudres, routeur 4G) conseillé et chiffré séparément.',
    compris: ['Bilan des risques : coupures, foudre, eau, vol, panne', 'Sauvegarde hors de vos locaux, vérifiée', 'Procédure écrite : avant, pendant et après un cyclone', 'Liste de redémarrage : qui fait quoi, dans quel ordre'],
    pasCompris: ['Abonnements (sauvegarde en ligne, forfait 4G)'],
    materiel: { q: 'Avez-vous déjà le matériel (onduleurs, routeur 4G…) ?', ids: ['deja', 'fourni'] },
    options: [['deja', 'J’ai déjà le matériel', 0, 'Sans frais'], ['fourni', 'IloTech fournit le matériel (prix annoncé avant l’achat)', 0, 'Sur devis'],
      ['secours', 'Internet de secours automatique (4G ou Starlink)', 99], ['cloud', 'Sauvegarde en ligne hors de l’île, chiffrée', 49], ['onduleurs', 'Onduleurs posés et réglés (serveur, caisse, box)', 59],
      ['foudre', 'Protection foudre et surtensions (conseil et pose)', 49], ['test', 'Test de restauration réel, une fois par an', 79], ['prio', 'Intervention prioritaire après un cyclone (par an)', 99]] },
  // --- Gestion : facturation électronique et logiciels de gestion
  { id: 'efacture', icon: 'doc', nom: 'Facturation électronique', desc: 'Être en règle pour 2026-2027', base: 149, modes: ['distance', 'site'],
    note: 'Depuis le 1er septembre 2026, toute entreprise assujettie à la TVA doit pouvoir recevoir des factures électroniques ; les PME et micro-entreprises devront aussi les émettre au 1er septembre 2027. La Martinique est concernée. Nous mettons tout en place ; les questions comptables et fiscales restent à voir avec votre expert-comptable.',
    compris: ['Point sur votre situation et vos échéances', 'Choix d’une plateforme agréée adaptée à votre taille', 'Création des comptes et réglages', 'Prise en main (1 h) : recevoir, envoyer, archiver'],
    pasCompris: ['Abonnement à la plateforme agréée (souvent gratuit ou quelques euros par mois)', 'Conseil comptable ou fiscal'],
    options: [['reprise', 'Reprise de vos clients, articles et modèles de facture', 79], ['liaison', 'Liaison avec votre caisse ou votre logiciel de comptabilité', 149],
      ['equipe', 'Formation d’une personne de plus', 49], ['suivi', 'Suivi pendant 3 mois (questions, réglages)', 49]] },
  { id: 'erp', icon: 'grid', nom: 'Logiciel de gestion', desc: 'Devis, factures, stock et clients au même endroit', base: 490, modes: ['distance', 'site'],
    note: 'Fini les devis sur Word et le stock sur Excel : un seul logiciel (Odoo ou équivalent) réglé pour votre métier, compatible avec la facture électronique. Abonnement au logiciel non inclus. Entreprise de moins de 30 salariés : le Pass Numérique de la Collectivité Territoriale de Martinique peut financer une partie du projet, sous conditions. On vous aide à monter le dossier.',
    compris: ['Analyse de votre façon de travailler', 'Choix et réglage du logiciel', 'Modèles de devis et factures à votre nom', 'Formation de 2 h de l’équipe'],
    pasCompris: ['Abonnement au logiciel', 'Développements spécifiques (voir Programmation)'],
    options: [['import', 'Import de vos fichiers Excel ou de l’ancien logiciel', 149], ['stock', 'Gestion du stock et des achats', 190], ['crm', 'Suivi des clients et relances (CRM)', 190],
      ['boutique', 'Boutique en ligne reliée au stock', 290], ['suivi', 'Assistance pendant 3 mois', 99]] },
  // --- Téléphonie d'entreprise
  { id: 'telephonie', icon: 'phone', nom: 'Standard téléphonique', desc: 'Un numéro fixe qui sonne sur vos mobiles', base: 99, modes: ['distance', 'site'],
    note: 'Un standard téléphonique dans le cloud : vos clients appellent un seul numéro, l’appel arrive sur le bon téléphone, même en déplacement. Abonnement chez l’opérateur non inclus.',
    compris: ['Choix d’une offre adaptée', 'Numéro fixe (nouveau ou conservé)', 'Accueil vocal et horaires d’ouverture', 'Renvoi vers les mobiles de l’équipe'],
    pasCompris: ['Abonnement chez l’opérateur'],
    materiel: { q: 'Faut-il des téléphones de bureau ?', ids: ['mobiles', 'deja', 'posteip'] },
    options: [['mobiles', 'Non, tout passe par les mobiles', 0, 'Sans frais'], ['deja', 'J’ai déjà des téléphones de bureau', 0, 'Sans frais'], ['posteip', 'Téléphones de bureau fournis (environ 89 € par poste)', 0, 'Sur devis'],
      ['svi', 'Menu vocal (« tapez 1 pour… »)', 49], ['postes', 'Téléphones de bureau réglés (par poste)', 19], ['messagerie', 'Messages vocaux reçus par email', 0, 'Inclus'], ['whatsapp', 'WhatsApp Business partagé par l’équipe', 49]] },
  // --- Conformité RGPD
  { id: 'rgpd', icon: 'shield', nom: 'Mise en conformité RGPD', desc: 'Données clients, site, cookies', base: 190, modes: ['distance', 'site'],
    note: 'Ce que la loi demande pour les données de vos clients et salariés, mis en place simplement. Ce n’est pas du conseil juridique : en cas de litige, faites appel à un avocat.',
    compris: ['Inventaire des données que vous gardez (registre)', 'Mentions légales et politique de confidentialité du site', 'Bandeau cookies conforme', 'Accès et mots de passe vérifiés'],
    pasCompris: ['Conseil juridique', 'Délégué à la protection des données externalisé'],
    options: [['contrats', 'Clauses pour vos devis et contrats', 59], ['salaries', 'Information des salariés (modèle)', 39], ['form', 'Sensibilisation de l’équipe (1 h)', 99]] },
  // --- Seniors : visite mensuelle à domicile (île la plus âgée de France en 2050)
  { id: 'seniors', icon: 'users', nom: 'Accompagnement seniors', desc: 'Une visite par mois, la famille rassurée', base: 39, mensuel: true, modes: ['site'],
    note: 'Pour vos parents ou grands-parents : chaque mois, la même personne passe à la maison, règle ce qui bloque et répond aux questions. Idéal quand les enfants vivent loin.',
    compris: ['Une visite d’1 h par mois à domicile', 'Démarches en ligne (impôts, Ameli, CAF, banque)', 'Messages et appels douteux vérifiés ensemble', 'Téléphone, tablette et PC à jour'],
    pasCompris: ['Réparations et pièces (tarif réduit pour les abonnés)', 'Achat de matériel'],
    options: [['visite2', 'Deuxième visite dans le mois', 29], ['tel', 'Aide par téléphone sans limite', 9], ['distance', 'Contrôle à distance du téléphone et du PC', 5],
      ['famille', 'Compte rendu à la famille après chaque visite', 0, 'Inclus']] },
  // --- Formation des équipes : arnaques et IA
  { id: 'formation', icon: 'users', nom: 'Former l’équipe aux arnaques', desc: 'Faux emails, mots de passe, IA au travail', base: 290, modes: ['site', 'distance'],
    note: 'La plupart des piratages commencent par un clic sur un faux message. Une demi-journée, avec vos vrais outils et des exemples locaux, jusqu’à 8 personnes.',
    compris: ['Demi-journée de formation (jusqu’à 8 personnes)', 'Reconnaître les faux emails, SMS et appels', 'Mots de passe et double authentification', 'Que faire en cas de doute ou d’incident'],
    pasCompris: ['Audit technique des postes (voir Audit cybersécurité)'],
    options: [['phishing', 'Faux email piégé envoyé à l’équipe, avec bilan', 149], ['ia', 'Module IA : utiliser ChatGPT au travail sans risque', 99],
      ['fiche', 'Fiche mémo et quiz pour chaque participant', 0, 'Inclus'], ['rappel', 'Séance de rappel 6 mois plus tard', 149]] },
  // --- Locations saisonnières gérées à distance
  { id: 'locsaison', icon: 'home', nom: 'Location saisonnière connectée', desc: 'Gérer votre gîte à distance', base: 149, modes: ['site'],
    note: 'Pour les propriétaires et conciergeries : arrivée autonome des voyageurs, climatisation qui ne tourne plus dans le vide, alerte en cas de fuite ou de fête. Matériel à titre indicatif : serrure à code 190 à 290 €, détecteur 25 à 45 €, module de climatisation 35 €.',
    compris: ['Visite du logement et plan d’équipement', 'Box et Wi-Fi réglés pour les voyageurs', 'Application de gestion sur votre téléphone', 'Mode d’emploi pour vous et votre conciergerie'],
    pasCompris: ['Abonnements (internet, 4G de secours)'],
    materiel: { q: 'Avez-vous déjà le matériel ?', ids: ['deja', 'fourni'] },
    options: [['deja', 'J’ai déjà le matériel', 0, 'Sans frais'], ['fourni', 'IloTech fournit le matériel (prix annoncé avant l’achat)', 0, 'Sur devis'],
      ['serrure', 'Serrure à code : un code par séjour, à distance', 89], ['clim', 'Climatisation pilotée et coupée à distance (par appareil)', 39],
      ['capteurs', 'Détecteurs fumée, fuite d’eau et bruit, avec alerte', 49], ['camera', 'Caméra à l’entrée, à l’extérieur seulement', 79],
      ['secours', 'Internet de secours 4G automatique', 79], ['interv', 'Intervention entre deux séjours (forfait annuel)', 149]] },
  // --- Matériel reconditionné et location
  { id: 'reconditionne', icon: 'laptop', nom: 'PC reconditionné', desc: 'Testé, prêt à l’emploi, moins cher que le neuf', base: 99, fixe: true, modes: ['atelier', 'site'],
    note: '99 € de préparation, tout compris, plus le prix de l’ordinateur. Un modèle professionnel reconditionné, choisi selon votre usage et testé avant de vous être remis.',
    compris: ['Choix selon votre usage et votre budget', 'Test complet : batterie, disque, écran, clavier', 'Windows à jour, prêt à l’emploi', 'Garantie sur le matériel'],
        materiel: { q: 'Quel ordinateur ?', ids: ['p1', 'p2', 'p3'] },
    options: [['p1', 'PC portable bureautique (8 Go, SSD)', 349], ['p2', 'PC portable performant (16 Go, SSD, i5 ou i7)', 499], ['p3', 'PC fixe + écran 22 pouces', 449],
      ['transfert', 'Transfert des fichiers depuis l’ancien PC', 0, 'Compris'], ['office', 'Logiciels et messagerie installés', 0, 'Compris'], ['reprise', 'Reprise de l’ancien PC (effacement sécurisé)', 0, 'Compris']] },
  { id: 'locationpc', icon: 'repeat', nom: 'Location de PC', desc: 'Le poste, l’entretien et le remplacement compris', base: 39, mensuel: true, modes: ['site', 'distance'],
    note: 'Prix par poste et par mois. Pas d’achat à avancer : le PC est livré prêt, entretenu, et remplacé en cas de panne. Durée à définir ensemble.',
    compris: ['PC portable ou fixe prêt à l’emploi', 'Mises à jour et antivirus suivis', 'Remplacement en cas de panne', 'Assistance à distance'],
    pasCompris: ['Licences de logiciels métier'],
    options: [['ecran', 'Écran, clavier et souris en plus', 9], ['m365', 'Messagerie Microsoft 365 gérée', 8], ['sauve', 'Sauvegarde en ligne du poste', 5]] },
  // --- Conseil, DSI à temps partagé et données (demande forte des PME, peu d'offre locale accessible)
  { id: 'conseil', icon: 'briefcase', nom: 'Conseil & plan numérique', desc: 'Par où commencer, quel budget, quelles aides', base: 390, modes: ['site', 'distance'],
    note: 'Un regard extérieur sur votre informatique et vos outils, puis un plan clair sur 12 mois, chiffré et classé par priorité. Des aides publiques (Pass Numérique de la CTM, programmes européens) financent parfois une partie : nous vérifions celles qui s’appliquent et montons le dossier avec vous.',
    compris: ['Entretien et visite (demi-journée)', 'Bilan : matériel, logiciels, sécurité, site, réseaux', 'Plan sur 12 mois, chiffré et par priorité', 'Restitution d’1 h avec le dirigeant'],
    pasCompris: ['Réalisation des actions (chiffrée à part)'],
    options: [['aides', 'Montage du dossier d’aide (Pass Numérique, appel à projets)', 190], ['cahier', 'Cahier des charges d’un projet (site, logiciel, application)', 290],
      ['devis', 'Comparaison des devis de vos fournisseurs', 149]] },
  { id: 'dsi', icon: 'briefcase', nom: 'Responsable informatique à temps partagé', desc: 'Votre DSI, une demi-journée par mois', base: 290, mensuel: true, modes: ['site', 'distance'],
    note: 'Le savoir-faire d’un responsable informatique, sans l’embaucher : suivi du plan, des fournisseurs et des achats, et un point chaque mois avec le dirigeant.',
    compris: ['Une demi-journée par mois, sur place ou à distance', 'Suivi du plan et des fournisseurs', 'Avis avant chaque achat ou abonnement', 'Point mensuel avec le dirigeant'],
    pasCompris: ['Interventions techniques (voir Maintenance)'],
    options: [['jour', 'Une journée par mois au lieu d’une demi-journée', 250], ['prio', 'Joignable en priorité pour les urgences', 49]] },
  { id: 'data', icon: 'trending', nom: 'Tableaux de bord & données', desc: 'Vos chiffres clés, à jour tout seuls', base: 290, modes: ['distance', 'site'],
    note: 'Ventes, marges, stock, rendez-vous : vos chiffres rassemblés depuis la caisse, Excel ou votre logiciel, dans un tableau de bord lisible sur le téléphone.',
    compris: ['Choix des 5 à 10 chiffres qui comptent', 'Connexion à vos sources (caisse, Excel, logiciel)', 'Tableau de bord sur PC et téléphone', 'Prise en main (1 h)'],
    pasCompris: ['Abonnement éventuel à l’outil de tableau de bord'],
    options: [['source', 'Source de données en plus', 99], ['nettoyage', 'Nettoyage et regroupement de vos fichiers Excel', 149],
      ['alerte', 'Alertes automatiques (stock bas, baisse des ventes)', 79], ['ia', 'Poser des questions à vos chiffres en langage courant, avec l’IA', 190]] },
  // --- Transition énergétique : voir et réduire la facture d'électricité
  { id: 'energie', icon: 'zap', nom: 'Suivi de l’énergie', desc: 'Voir et réduire la facture d’électricité', base: 149, modes: ['site'],
    note: 'Voir ce qui consomme, appareil par appareil. La climatisation est souvent la plus grosse dépense : on la programme et on la coupe à distance. Si le tableau électrique doit être ouvert, la pose est faite par un électricien partenaire.',
    compris: ['Mesure de la consommation en temps réel', 'Application sur votre téléphone', 'Bilan des appareils qui consomment le plus', 'Conseils de réglage chiffrés'],
    pasCompris: ['Travaux électriques'],
    materiel: { q: 'Avez-vous déjà le matériel ?', ids: ['deja', 'compteur', 'fourni'] },
    options: [['deja', 'J’ai déjà le matériel', 0, 'Sans frais'], ['compteur', 'Compteur connecté fourni (pose par électricien partenaire si besoin)', 129], ['fourni', 'IloTech fournit le matériel (prix annoncé avant l’achat)', 0, 'Sur devis'],
      ['clim', 'Climatisation programmée et pilotée à distance (par appareil)', 39], ['prises', 'Prises connectées pour les gros appareils (par prise)', 15],
      ['rapport', 'Rapport mensuel et alerte de surconsommation', 0, 'Inclus'], ['solaire', 'Suivi d’une installation solaire existante', 79]] }
];

// Onglets « À la carte » : un onglet = un type de besoin, chaque service n'est qu'à un seul endroit
// couleur : thème de la catégorie (onglet, cartes, sélection ; un pack qui mélange plusieurs catégories prend un dégradé)
// bientot : true = onglet affiché mais pas encore disponible
// Univers : regroupent les onglets (ligne du titre « À la carte »)
const UNIVERS = [
  { id: 'info',   court: 'Informatique', nom: 'Informatique',     icon: 'monitor',   badge: 'tools',    resume: 'Dépannage, installation, sécurité et cours : chez vous, en agence ou à distance.', couleur: '#2b8cff', desc: 'Dépannage, installation, sécurité, fichiers et cours, chez vous, en agence ou à distance.' },
  { id: 'maison', court: 'Maison', nom: 'Maison connectée', icon: 'home',      badge: 'wifi',     resume: 'Starlink, caméras, alarme, domotique, Wi-Fi et TV : posés et réglés chez vous.', couleur: '#22c55e', desc: 'Caméras, alarme, domotique et Wi-Fi dans toute la maison.' },
  { id: 'web',    court: 'Web & IA', nom: 'Web, IA & marketing',  icon: 'globe',     badge: 'trending', resume: 'Sites, applications, intelligence artificielle et marketing pour trouver des clients.', couleur: '#6366f1', desc: 'Sites web, intelligence artificielle, boutiques en ligne, applications et stratégie pour trouver des clients.' },
  { id: 'pro',    court: 'Entreprises', nom: 'Entreprises',      icon: 'briefcase', badge: 'shield',   resume: 'Maintenance, cybersécurité, réseau, caisse et gestion pour les commerces et les bureaux.', couleur: '#8b5cf6', desc: 'Maintenance, cybersécurité, conseil, données, plan cyclone, énergie, facture électronique, téléphonie et caisse pour les commerces et les bureaux.' },
  { id: 'crea',   court: 'Drone & immo', nom: 'Drone & immobilier',       icon: 'drone',     badge: 'camera',   resume: 'Photos et vidéos par drone, inspection de toiture, et tout pour vendre ou louer un bien.', couleur: '#38bdf8', desc: 'Photos et vidéos aériennes, inspection de toiture, et tout pour vendre ou louer un bien.' }
];

// accroche : la phrase qui parle au client ; badge : petit pictogramme de l'illustration
const CATEGORIES = [
  { id: 'ordi',      univers: 'info',   nom: 'Ordinateur',    icon: 'monitor',    badge: 'tools',      couleur: '#2b8cff', services: ['repair', 'boost', 'hwfixe', 'hwportable'],
    accroche: 'Votre ordinateur rame, plante ou ne démarre plus ? On le remet en forme.' },
  { id: 'securite',  univers: 'info',   nom: 'Sécurité',      icon: 'shield',     badge: 'lock',       couleur: '#ef4444', services: ['antivirus', 'comptes'],
    accroche: 'Virus, publicités, compte piraté ? On sécurise tout, sans jargon.' },
  { id: 'donnees',   univers: 'info',   nom: 'Fichiers',      icon: 'database',   badge: 'cloud',      couleur: '#14b8a6', services: ['sauvegarde', 'recup', 'stockage', 'recyclage'],
    accroche: 'Vos photos et documents sont précieux : on les sauve et on les protège.' },
  { id: 'install',   univers: 'info',   nom: 'Installation',  icon: 'printer',    badge: 'zap',        couleur: '#a78bfa', services: ['install', 'reconditionne', 'printer', 'ups'],
    accroche: 'Nouveau PC, imprimante, onduleur : on installe, vous profitez.' },
  { id: 'mobile',    univers: 'info',   nom: 'Mobile & tablette', icon: 'smartphone', badge: 'tools',  couleur: '#c084fc', services: ['mobile'],
    accroche: 'Téléphone ou tablette cassé, lent ou tout neuf ? On s’en occupe.' },
  { id: 'gaming',    univers: 'info',   nom: 'Gaming',        icon: 'gamepad',    badge: 'zap',        couleur: '#e040fb', services: ['console', 'emulation', 'gamer'],
    accroche: 'Console qui chauffe, PC gamer à monter, jeux rétro : on règle tout.' },
  { id: 'aide',      univers: 'info',   nom: 'Aide & suivi',  icon: 'users',      badge: 'chat',       couleur: '#f59e0b', services: ['cours', 'seniors', 'demarches', 'abonnement'],
    accroche: 'Apprenez à votre rythme, avec quelqu’un de patient, chez vous.' },
  { id: 'starlink',  univers: 'maison', nom: 'Starlink',      icon: 'satellite',  badge: 'wifi',       couleur: '#94a3b8', services: ['starlink'], nouveau: true,
    accroche: 'Internet rapide partout, même dans les mornes : on installe votre Starlink.' },
  { id: 'camera',    univers: 'maison', nom: 'Caméras',       icon: 'camera',     badge: 'shield',     couleur: '#fb923c', services: ['camera', 'alarme'],
    accroche: 'Surveillez votre maison depuis votre téléphone, de jour comme de nuit.' },
  { id: 'domo',      univers: 'maison', nom: 'Domotique',     icon: 'home',       badge: 'smartphone', couleur: '#22c55e', services: ['domotique'],
    accroche: 'Pilotez lumières, clim et volets depuis votre téléphone.' },
  { id: 'wifi',      univers: 'maison', nom: 'Wi-Fi',         icon: 'wifi',       badge: 'home',       couleur: '#22d3ee', services: ['network'],
    accroche: 'Le Wi-Fi partout dans la maison, sans coupure.' },
  { id: 'multimedia', univers: 'maison', nom: 'TV & multimédia', icon: 'tv',      badge: 'zap',        couleur: '#f472b6', services: ['multimedia'],
    accroche: 'Votre TV, votre box et votre son bien installés, sans prise de tête.' },
  { id: 'web',       univers: 'web',    nom: 'Site web',      icon: 'globe',      badge: 'search',     couleur: '#6366f1', services: ['siteweb', 'maintweb', 'sitepirate'],
    accroche: 'Un site qui présente votre activité et vous apporte des demandes.' },
  { id: 'appli',     univers: 'web',    nom: 'Application',   icon: 'smartphone', badge: 'users',      couleur: '#ec4899', services: ['appmobile'],
    accroche: 'Une application à votre nom, pensée pour vos clients.' },
  { id: 'prog',      univers: 'web',    nom: 'Programmation', icon: 'code',       badge: 'zap',        couleur: '#0ea5e9', services: ['devsurmesure'],
    accroche: 'Gagnez du temps : on automatise vos tâches répétitives.' },
  { id: 'ia',        univers: 'web',    nom: 'IA',            icon: 'sparkles',   badge: 'zap',        couleur: '#a855f7', services: ['iapro'], nouveau: true,
    accroche: 'L’intelligence artificielle au service de votre activité : formation, assistants, automatisations.' },
  { id: 'marketing', univers: 'web',    nom: 'Marketing',     icon: 'megaphone',  badge: 'trending',   couleur: '#84cc16', services: ['marketing', 'reseaux', 'contenuia'],
    accroche: 'Votre agence marketing : réseaux sociaux, vidéos créées avec l’IA, publicité et visibilité Google.' },
  { id: 'pro',       univers: 'pro',    nom: 'Maintenance',   icon: 'tools',      badge: 'shield',     couleur: '#8b5cf6', services: ['maintenance', 'locationpc'],
    accroche: 'Une informatique qui tourne, pour vous concentrer sur votre métier.' },
  { id: 'reseau',    univers: 'pro',    nom: 'Réseau & téléphone', icon: 'network', badge: 'wifi',       couleur: '#06b6d4', services: ['reseaupro', 'telephonie'],
    accroche: 'Un réseau rapide et fiable, et un numéro fixe qui sonne sur vos mobiles.' },
  { id: 'cloud',     univers: 'pro',    nom: 'Emails & cloud', icon: 'mail',      badge: 'cloud',      couleur: '#3b82f6', services: ['cloudpro'],
    accroche: 'Des emails à votre nom et des fichiers partagés, partout.' },
  { id: 'cyber',     univers: 'pro',    nom: 'Cybersécurité', icon: 'lock',       badge: 'search',     couleur: '#f43f5e', services: ['cyberexpress', 'cyber', 'formation', 'rgpd'],
    accroche: 'Vérifiez vos accès et vos sites avant qu’un pirate ne le fasse.' },
  { id: 'continuite', univers: 'pro',  nom: 'Cyclone & énergie', icon: 'battery', badge: 'shield',     couleur: '#0ea5e9', services: ['cyclone', 'energie'], nouveau: true,
    accroche: 'Cyclone, coupure, orage : votre activité continue. Et une facture d’électricité qui baisse.' },
  { id: 'conseil',   univers: 'pro',    nom: 'Conseil & données', icon: 'trending', badge: 'briefcase', couleur: '#6366f1', services: ['conseil', 'dsi', 'data'], nouveau: true,
    accroche: 'Un plan clair, un responsable informatique à temps partagé, vos chiffres en un coup d’œil.' },
  { id: 'gestion',   univers: 'pro',    nom: 'Factures & gestion', icon: 'doc',     badge: 'receipt',    couleur: '#10b981', services: ['efacture', 'erp'], nouveau: true,
    accroche: 'Facture électronique obligatoire : soyez en règle, et gérez devis, stock et clients au même endroit.' },
  { id: 'caisse',    univers: 'pro',    nom: 'Caisse',        icon: 'receipt',    badge: 'zap',        couleur: '#facc15', services: ['pos'],
    accroche: 'Une caisse simple, rapide et fiable pour votre commerce.' },
  { id: 'drone',     univers: 'crea',   nom: 'Drone',         icon: 'drone',      badge: 'camera',     couleur: '#38bdf8', services: ['drone'],
    accroche: 'Votre maison, votre commerce ou votre événement vus du ciel.' },
  { id: 'immo',      univers: 'crea',   nom: 'Immobilier',    icon: 'home',       badge: 'camera',     couleur: '#f97316', services: ['immobilier', 'locsaison'], nouveau: true,
    accroche: 'Vendre ou louer plus vite : photos, vidéo, drone et annonce prêts à publier.' },
  { id: 'print3d',   univers: 'crea',   bientot: true,   nom: 'Impression 3D', icon: 'box',        badge: 'tools',      couleur: '#10b981', services: ['impression3d'],
    accroche: 'Un objet, un support, une pièce : on l’imprime en 3D.' }
];

// Catalogue de la page Services : 10 catégories (cahier des charges, révisé le 29/11). Chaque service est dans UNE catégorie canonique (« services »).
// Le marketing n'est plus une catégorie : il a sa page (/digital/). Ses services (marketing, reseaux, contenuia) restent dans SERVICES et CATEGORIES (devis, packs, recherche), voir MARKETING_HORS.
// « aussi » : liens croisés de navigation (le service apparaît aussi dans la recherche et le filtre de l'autre catégorie, sans doublon de prix ni de carte en « Tout voir »).
// L'ordre de « services » est l'ordre d'affichage. Un service absent de la liste n'apparaît pas : en ajouter un ici en créant un service.
const FAMILLES = [
  { id: 'informatique', court: 'Informatique', nom: 'Informatique & appareils', icon: 'monitor', couleur: '#2b8cff',
    desc: 'Dépannage, réparation, installation, mobiles, fichiers : chez vous, en agence ou à distance.',
    services: ['repair', 'boost', 'hwfixe', 'hwportable', 'install', 'reconditionne', 'printer', 'mobile', 'stockage', 'recup', 'recyclage', 'impression3d'] },
  { id: 'internet', court: 'Internet', nom: 'Internet, réseaux & Starlink', icon: 'wifi', couleur: '#22d3ee',
    desc: 'Starlink, Wi-Fi dans toute la maison, réseau d’entreprise, téléphonie, TV et multimédia.',
    services: ['starlink', 'network', 'reseaupro', 'telephonie', 'multimedia'] },
  { id: 'gaming', court: 'Gaming', nom: 'Gaming', icon: 'gamepad', couleur: '#e11d74',
    desc: 'Entretien de console, émulation et jeux rétro, PC gamer sur mesure.',
    services: ['console', 'emulation', 'gamer'] },
  { id: 'maison', court: 'Maison', nom: 'Sécurité & maison connectée', icon: 'camera', couleur: '#ef4444',
    desc: 'Caméras, alarme et accès, domotique, gîtes connectés et suivi de l’énergie.',
    services: ['camera', 'alarme', 'domotique', 'locsaison', 'energie'] },
  { id: 'drone', court: 'Drone & immo', nom: 'Drone, photo & immobilier', icon: 'drone', couleur: '#38bdf8',
    desc: 'Photos et vidéos aériennes, inspection de toiture, suivi de chantier, pack pour vendre ou louer un bien.',
    services: ['drone', 'immobilier'] },
  { id: 'web', court: 'Sites & applis', nom: 'Sites web, applications & logiciels', icon: 'globe', couleur: '#6366f1',
    desc: 'Site, boutique en ligne, application mobile, programmation sur mesure et logiciel de gestion.',
    services: ['siteweb', 'maintweb', 'sitepirate', 'appmobile', 'devsurmesure', 'erp'] },
  { id: 'ia', court: 'IA', nom: 'IA & automatisation', icon: 'sparkles', couleur: '#a855f7',
    desc: 'Assistants, formation à l’IA, automatisation des tâches et liaison de vos outils.',
    services: ['iapro'] },
  { id: 'cyber', court: 'Cyber & données', nom: 'Cybersécurité, données & continuité', icon: 'shield', couleur: '#f43f5e',
    desc: 'Antivirus, comptes piratés, audit, sauvegardes, RGPD, plan cyclone et protection électrique.',
    services: ['antivirus', 'comptes', 'cyberexpress', 'cyber', 'rgpd', 'sauvegarde', 'cyclone', 'ups'] },
  { id: 'pro', court: 'Entreprises', nom: 'Solutions pour professionnels', icon: 'briefcase', couleur: '#8b5cf6',
    desc: 'Bureau, caisse, maintenance du parc, facture électronique, conseil, DSI à temps partagé et tableaux de bord.',
    services: ['pos', 'maintenance', 'locationpc', 'cloudpro', 'efacture', 'conseil', 'dsi', 'data'] },
  { id: 'suivi', court: 'Formation', nom: 'Formation & suivi', icon: 'users', couleur: '#16a34a',
    desc: 'Cours, accompagnement des seniors, abonnement d’entretien, formation de l’équipe contre les arnaques.',
    services: ['cours', 'seniors', 'demarches', 'abonnement', 'formation'] }
];
// ---------------------------------------------------------------------------------------------------------------
// 30/11 : DEUX PÔLES, DEUX CONFIGURATEURS LÉGERS, UNE SEULE SOURCE DE PRIX (SERVICES ci-dessus)
//  - Services (ilo-tech.com) : interventions techniques, familles FAMILLES (sauf « web » et « ia », passées au pôle Digital).
//  - Digital & Marketing (ilo-tech.com/digital/) : DIGITAL_FAMILLES ci-dessous, lu par digital/devis.js.
// Sous-catégories : [nom, [ids des services]] dans l'ordre d'affichage. Une famille de 3 services ou moins n'en a pas.
const SOUS_FAMILLES = {
  informatique: [['Dépannage & vitesse', ['repair', 'boost']], ['Réparation', ['hwfixe', 'hwportable', 'mobile']],
    ['Équipement & installation', ['install', 'reconditionne', 'printer', 'impression3d']], ['Données & recyclage', ['stockage', 'recup', 'recyclage']]],
  internet: [['Internet & Starlink', ['starlink', 'network', 'multimedia']], ['Pour l’entreprise', ['reseaupro', 'telephonie']]],
  maison: [['Sécurité', ['camera', 'alarme']], ['Maison connectée', ['domotique', 'locsaison', 'energie']]],
  cyber: [['Protection', ['antivirus', 'comptes', 'ups']], ['Audit & conformité', ['cyberexpress', 'cyber', 'rgpd']], ['Sauvegarde & continuité', ['sauvegarde', 'cyclone']]],
  pro: [['Commerce & bureau', ['pos', 'locationpc', 'cloudpro']], ['Parc & conseil', ['maintenance', 'conseil', 'dsi', 'data']], ['Obligations', ['efacture']]],
  suivi: [['Cours & accompagnement', ['cours', 'seniors', 'demarches']], ['Abonnement', ['abonnement']], ['Équipes', ['formation']]]
};
const POLE_DIGITAL = { familles: ['web', 'ia'], services: ['marketing', 'reseaux', 'contenuia', 'siteweb', 'maintweb', 'sitepirate', 'appmobile', 'devsurmesure', 'erp', 'iapro'], lien: '/digital/' };
const DIGITAL_FAMILLES = [
  { id: 'reseaux', court: 'Réseaux & contenus', nom: 'Réseaux sociaux & contenus', icon: 'trending', couleur: '#ec4899',
    desc: 'Vos réseaux tenus chaque semaine, des vidéos et visuels créés avec l’IA, publiés tout seuls.',
    sous: [['Réseaux sociaux', ['reseaux']], ['Contenus créés avec l’IA', ['contenuia']], ['Visibilité locale', ['marketing']]] },
  { id: 'web', court: 'Sites & applis', nom: 'Sites web, applications & logiciels', icon: 'globe', couleur: '#6366f1',
    desc: 'Site vitrine ou boutique, application, logiciel de gestion, programmation sur mesure.',
    sous: [['Sites web', ['siteweb', 'maintweb', 'sitepirate']], ['Applications & logiciels', ['appmobile', 'erp', 'devsurmesure']]] },
  { id: 'ia', court: 'IA & automatisation', nom: 'IA & automatisation', icon: 'sparkles', couleur: '#a855f7',
    desc: 'Assistants pour vos clients, automatisation des tâches répétitives, formation de l’équipe.',
    sous: [['Assistants & automatisation', ['iapro']]] }
];
// 30/11 : tout le pôle Digital (POLE_DIGITAL.services) est sorti du catalogue Services : trouvable par la recherche seulement, avec renvoi vers /digital/?offre=<id>.
const MARKETING_HORS = { ids: POLE_DIGITAL.services, nom: 'Digital & Marketing', lien: POLE_DIGITAL.lien };
// Liens croisés : id du service → autres catégories où on le retrouve (jamais de second prix ni de seconde carte en « Tout voir »). Services Digital retirés (30/11).
const AUSSI = {
  starlink: ['cyber'], network: ['pro'], reseaupro: ['pro'], telephonie: ['pro'], multimedia: ['maison'],
  cyclone: ['internet', 'pro'], ups: ['informatique', 'maison'], energie: ['internet'], locsaison: ['drone'],
  recup: ['cyber'], sauvegarde: ['informatique', 'pro'], stockage: ['cyber'], antivirus: ['informatique'], comptes: ['informatique', 'suivi'],
  immobilier: ['maison'], drone: ['pro'], cloudpro: ['internet'],
  maintenance: ['informatique', 'suivi'], dsi: ['suivi'], conseil: ['suivi'], formation: ['cyber', 'pro'], cours: ['informatique'],
  seniors: ['informatique'], abonnement: ['informatique'], console: ['informatique'], gamer: ['informatique']
};
const famOf = id => FAMILLES.find(f => f.services.includes(id));
// Sous-catégories du cahier (navigation et recherche seulement)
const SOUS_CAT = {
  repair: 'Dépannage PC', boost: 'Optimisation', hwfixe: 'Réparation PC fixe', hwportable: 'Réparation PC portable', install: 'Installation & logiciels',
  reconditionne: 'PC reconditionnés', printer: 'Imprimantes & scanners', mobile: 'Smartphone & tablette', console: 'Gaming & consoles', emulation: 'Gaming & consoles',
  gamer: 'Montage PC gamer', stockage: 'Stockage & transfert', recup: 'Récupération de données', recyclage: 'Reprise & recyclage', cours: 'Accompagnement & cours',
  seniors: 'Assistance seniors', abonnement: 'Abonnement entretien informatique', impression3d: 'Impression 3D',
  starlink: 'Starlink', network: 'Wi-Fi maison', reseaupro: 'Réseau & câblage', telephonie: 'Téléphonie / standard', multimedia: 'TV & multimédia',
  camera: 'Vidéosurveillance', alarme: 'Alarmes & accès', domotique: 'Domotique', locsaison: 'Gîtes & locations connectées', energie: 'Énergie',
  drone: 'Drone & prises de vues', immobilier: 'Pack immobilier',
  siteweb: 'Création de site', maintweb: 'Maintenance web', sitepirate: 'Dépannage web', appmobile: 'Applications', devsurmesure: 'Développement sur mesure', erp: 'Logiciels de gestion',
  iapro: 'Assistants IA, chatbots, automatisation',
  antivirus: 'Sécurité PC & antivirus', comptes: 'Comptes & arnaques', cyberexpress: 'Audit cyber', cyber: 'Audit cyber', formation: 'Formation', rgpd: 'RGPD',
  sauvegarde: 'Sauvegardes / NAS', cyclone: 'Cyclone & continuité', ups: 'Cyclone & continuité',
  pos: 'Commerce & caisse', maintenance: 'Réseau & parc', locationpc: 'Équipement bureau', cloudpro: 'Équipement bureau', efacture: 'Facturation électronique',
  conseil: 'Conseil & aides', dsi: 'DSI externalisée', data: 'Tableaux de bord',
  marketing: 'Visibilité locale', reseaux: 'Réseaux sociaux', contenuia: 'Production de contenu'
};
// Services pensés pour les professionnels (mot-clé « professionnel » de la recherche ; ce n'est pas un filtre imposé)
const SERVICES_PRO = ['reseaupro', 'telephonie', 'pos', 'maintenance', 'locationpc', 'cloudpro', 'efacture', 'erp', 'conseil', 'dsi', 'data', 'cyber', 'cyberexpress', 'formation', 'rgpd', 'marketing', 'reseaux', 'contenuia', 'iapro', 'devsurmesure', 'abonnement'];
// Filtre facultatif « Particulier / Professionnel » : seuls les services réservés à l'un des deux sont listés ; tous les autres conviennent aux deux.
// Pro seul = SERVICES_PRO sans les services ouverts à tous. Particulier seul = services du quotidien (jeux, seniors, cours, mobile, TV, PC reconditionné).
const PUBLIC_PRO_SEUL = SERVICES_PRO.filter(id => !['abonnement', 'iapro', 'devsurmesure', 'cyberexpress', 'marketing', 'reseaux', 'contenuia'].includes(id));
const PUBLIC_PART_SEUL = ['seniors', 'cours', 'console', 'emulation', 'gamer', 'mobile', 'multimedia', 'reconditionne', 'impression3d'];
// Filtre facultatif « À domicile / À distance / En agence » : lit le champ « modes » de chaque service (site, distance, atelier) ; libellés dans MODES.
// Anciens liens #filtre=… (avant les 10 catégories ; jeux, cours et suivi sont passés dans « gaming » et « suivi ») : ancien identifiant → nouveau
const FILTRE_ANCIEN = { reseaux: 'internet', securite: 'maison' };
// Anciens liens #filtre=web, #filtre=ia, #filtre=marketing (pôle Digital depuis le 30/11) : ancien identifiant → service ouvert dans /digital/ ('' = page d'accueil Digital)
const FILTRE_VERS_DIGITAL = { web: '', ia: 'iapro', marketing: 'marketing' };

// Recherche « Que souhaitez-vous faire ? » : suggestions cliquables et intentions (formulation courante → services).
const SUGGESTIONS = ['Installer Starlink', 'Mon Wi-Fi ne marche pas', 'Réparer mon ordinateur', 'Installer des caméras', 'Créer mon site', 'Automatiser mon entreprise', 'Préparer ma maison aux cyclones', 'Récupérer mes fichiers'];
// [formulations (sans accent ni apostrophe), services]. Une formulation est reconnue si ses mots figurent dans la phrase tapée.
const INTENTIONS = [
  [['caf', 'impots', 'impot', 'ameli', 'secu', 'france travail', 'pole emploi', 'ants', 'carte grise', 'demarche', 'demarches', 'administratif', 'administration', 'declaration', 'franceconnect', 'prime activite', 'retraite', 'dossier'], ['demarches', 'seniors']],
  [['pc lent', 'ordinateur lent', 'lent', 'lenteur', 'rame', 'ralenti', 'ralentit', 'optimiser', 'optimisation', 'accelerer', 'demarrage lent'], ['boost', 'repair']],
  [['ne demarre', 'ne demarre plus', 'ne sallume', 'ecran noir', 'ecran bleu', 'plantage', 'plante', 'bloque', 'windows', 'reinstaller'], ['repair']],
  [['reparer mon ordinateur', 'reparer ordinateur', 'reparer pc', 'reparer mon pc', 'ordinateur en panne', 'pc en panne', 'ordinateur casse', 'ordinateur', 'ordi', 'pc'], ['repair', 'hwfixe', 'hwportable', 'boost']],
  [['portable', 'laptop', 'clavier', 'batterie', 'charniere'], ['hwportable']],
  [['pc fixe', 'tour', 'alimentation', 'carte graphique', 'ventilateur', 'surchauffe', 'chauffe'], ['hwfixe']],
  [['internet ne fonctionne', 'internet ne marche', 'plus dinternet', 'pas dinternet', 'internet coupe', 'internet lent', 'internet faible', 'connexion lente', 'connexion faible', 'box en panne'], ['network', 'starlink']],
  [['wifi ne marche', 'wifi ne fonctionne', 'wifi faible', 'wifi lent', 'pas de wifi', 'coupure wifi', 'signal faible', 'mon wifi', 'wifi'], ['network', 'starlink', 'reseaupro']],
  [['wifi maison', 'wifi partout', 'wifi etage', 'mesh', 'repeteur', 'borne wifi', 'couverture wifi', 'zone blanche', 'fibre', 'box'], ['network']],
  [['starlink', 'antenne', 'satellite', 'mini bateau', 'bateau', 'morne', 'zone sans internet'], ['starlink']],
  [['toiture', 'toit', 'tuile', 'inspection', 'vue du ciel', 'aerien', 'aerienne', 'drone', 'chantier', 'terrain'], ['drone']],
  [['gite', 'gites', 'location saisonniere', 'saisonnier', 'airbnb', 'conciergerie', 'meuble de tourisme', 'locataire', 'serrure a code'], ['locsaison', 'alarme', 'immobilier']],
  [['vendre mon bien', 'vendre ma maison', 'agent immobilier', 'agence immobiliere', 'annonce immobiliere', 'visite virtuelle', 'photo immobilier', 'immobilier'], ['immobilier', 'drone']],
  [['caisse', 'encaisser', 'encaissement', 'ticket de caisse', 'commerce', 'boutique', 'magasin', 'restaurant', 'tpe', 'terminal cb', 'carte bancaire'], ['pos']],
  [['email pirate', 'mail pirate', 'compte pirate', 'mot de passe', 'mots de passe', 'piratage', 'pirate', 'hack', 'hacke', '2fa', 'double authentification', 'facebook pirate', 'instagram pirate'], ['comptes', 'cyberexpress']],
  [['arnaque', 'arnaques', 'phishing', 'hameconnage', 'faux mail', 'faux sms', 'sms frauduleux', 'escroquerie'], ['comptes', 'formation']],
  [['virus', 'malware', 'publicites', 'pubs', 'ransomware', 'rancongiciel', 'antivirus', 'trojan', 'popup'], ['antivirus']],
  [['facture', 'factures', 'facturation', 'facture electronique', 'facturation electronique', 'e facture', 'efacture', 'pdp', 'plateforme agreee'], ['efacture', 'erp']],
  [['stock', 'stocks', 'inventaire', 'gestion de stock', 'devis', 'crm', 'clients', 'odoo', 'erp', 'gestion'], ['erp', 'pos']],
  [['whatsapp', 'automatiser whatsapp', 'whatsapp business', 'repondre automatiquement', 'chatbot', 'robot', 'assistant virtuel'], ['iapro', 'telephonie']],
  [['automatiser', 'automatisation', 'automatiser mon entreprise', 'automatique', 'gagner du temps', 'ia', 'intelligence artificielle', 'chatgpt', 'copilot', 'gemini', 'tache repetitive', 'taches repetitives'], ['iapro', 'devsurmesure']],
  [['excel', 'sheets', 'google sheets', 'script', 'api', 'logiciel sur mesure', 'programmation', 'programmer', 'developpeur'], ['devsurmesure', 'erp']],
  [['creer mon site', 'creer un site', 'creation de site', 'creation site', 'faire un site', 'site web', 'site internet', 'page web', 'boutique en ligne', 'e commerce', 'ecommerce', 'wordpress', 'nom de domaine', 'domaine', 'site'], ['siteweb', 'marketing']],
  [['site pirate', 'site en panne', 'site hors ligne', 'site lent', 'site ne marche', 'site piratee', 'site bloque'], ['sitepirate', 'maintweb']],
  [['application', 'application mobile', 'appli', 'app mobile', 'app'], ['appmobile']],
  [['camera', 'cameras', 'videosurveillance', 'video surveillance', 'surveillance', 'surveiller', 'cctv', 'vol', 'cambriolage'], ['camera', 'alarme']],
  [['alarme', 'serrure', 'serrure connectee', 'sonnette', 'visiophone', 'portail', 'garage', 'detecteur', 'fumee'], ['alarme']],
  [['domotique', 'maison connectee', 'volets', 'lumiere connectee', 'assistant vocal', 'alexa', 'google home', 'scenario'], ['domotique']],
  [['tele', 'television', 'tv', 'home cinema', 'barre de son', 'videoprojecteur', 'netflix', 'chromecast', 'canal', 'molotov'], ['multimedia']],
  [['cyclone', 'cyclones', 'ouragan', 'tempete', 'coupure de courant', 'coupure', 'coupures', 'panne de courant', 'orage', 'foudre', 'surtension', 'onduleur', 'preparer ma maison'], ['cyclone', 'ups', 'sauvegarde']],
  [['recuperer mes fichiers', 'recuperer', 'recuperation', 'fichiers', 'fichier perdu', 'photos perdues', 'supprime', 'efface', 'disque dur', 'cle usb', 'carte memoire', 'carte sd'], ['recup', 'stockage', 'sauvegarde']],
  [['sauvegarde', 'sauvegarder', 'backup', 'nas', 'cloud', 'copie de securite'], ['sauvegarde']],
  [['ssd', 'disque', 'cloner', 'clonage', 'transfert', 'transferer', 'stockage', 'espace disque'], ['stockage']],
  [['telephone', 'smartphone', 'iphone', 'samsung', 'tablette', 'ipad', 'ecran casse', 'ecran de telephone', 'portable casse'], ['mobile']],
  [['imprimante', 'imprimer', 'scanner', 'scanneur', 'numeriser'], ['printer']],
  [['console', 'ps5', 'ps4', 'playstation', 'xbox', 'switch', 'nintendo', 'manette'], ['console']],
  [['retro', 'emulateur', 'emulation', 'raspberry', 'steam deck', 'vieux jeux'], ['emulation']],
  [['pc gamer', 'gaming', 'gamer', 'monter un pc', 'jeux video', 'config gamer'], ['gamer', 'console']],
  [['nouveau pc', 'pc neuf', 'ordinateur neuf', 'mise en service', 'office', 'word', 'installer mon pc', 'installer un logiciel', 'logiciel', 'logiciels'], ['install']],
  [['reconditionne', 'reconditionnes', 'occasion', 'pas cher'], ['reconditionne']],
  [['senior', 'seniors', 'personne agee', 'parent', 'parents', 'grand mere', 'grand pere', 'mamie', 'papy', 'retraite'], ['seniors', 'cours']],
  [['cours', 'apprendre', 'initiation', 'debutant', 'formation informatique', 'accompagnement'], ['cours', 'seniors']],
  [['abonnement', 'entretien mensuel', 'suivi mensuel', 'entretien'], ['abonnement', 'maintenance']],
  [['recycler', 'recyclage', 'vieux pc', 'effacement', 'effacer', 'reprise', 'donner mon pc'], ['recyclage']],
  [['rgpd', 'donnees personnelles', 'cnil', 'cookies', 'mentions legales'], ['rgpd']],
  [['audit', 'securite informatique', 'cybersecurite', 'vulnerabilite', 'spf', 'dmarc'], ['cyber', 'cyberexpress']],
  [['former lequipe', 'former mon equipe', 'sensibilisation', 'sensibiliser', 'formation arnaques'], ['formation']],
  [['reseau', 'cablage', 'rj45', 'baie', 'vpn', 'teletravail', 'serveur', 'reseau invite', 'wifi pro'], ['reseaupro', 'network']],
  [['standard', 'standard telephonique', 'telephone fixe', 'voip', 'numero fixe', 'menu vocal', 'messagerie vocale'], ['telephonie']],
  [['email pro', 'mail pro', 'adresse mail', 'adresse email', 'microsoft 365', 'm365', 'google workspace', 'office 365', 'messagerie'], ['cloudpro']],
  [['bureau', 'equiper mon bureau', 'open space', 'coworking'], ['cloudpro', 'reseaupro', 'maintenance', 'locationpc']],
  [['maintenance', 'parc informatique', 'infogerance', 'support informatique', 'assistance'], ['maintenance']],
  [['location pc', 'louer un pc', 'location ordinateur', 'louer des ordinateurs'], ['locationpc']],
  [['dsi', 'responsable informatique', 'directeur informatique', 'informaticien'], ['dsi']],
  [['conseil', 'aide', 'aides', 'subvention', 'subventions', 'plan numerique', 'cahier des charges', 'transformation numerique', 'digitaliser'], ['conseil']],
  [['tableau de bord', 'tableaux de bord', 'kpi', 'chiffres', 'statistiques', 'reporting', 'donnees'], ['data']],
  [['energie', 'consommation', 'electricite', 'facture delectricite', 'compteur', 'clim', 'climatisation', 'solaire', 'economies'], ['energie']],
  [['marketing', 'publicite', 'pub facebook', 'visibilite', 'google', 'fiche google', 'google maps', 'avis', 'referencement', 'seo', 'plus de clients', 'trouver des clients', 'campagne', 'emailing', 'newsletter'], ['marketing']],
  [['reseaux sociaux', 'facebook', 'instagram', 'tiktok', 'community manager', 'reels', 'stories', 'publier'], ['reseaux']],
  [['video ia', 'contenu ia', 'avatar', 'mascotte', 'video', 'videos', 'contenu', 'visuels'], ['contenuia', 'reseaux']]
];

// Annoncés sous les onglets (« Bientôt ») — retirez une ligne quand le service est lancé.
// photos (illustrations) par onglet : img/photos/<nom>.jpg — affichées à la place du dessin quand elles existent
// photos (illustrations) par service : img/photos/svc-<id>.jpg ; sans photo, la carte prend celle de l'onglet (1re carte) ou un dessin
const PHOTOS_SVC = { abonnement: 1, alarme: 1, boost: 1, comptes: 1, contenuia: 1, cyber: 1, emulation: 1, gamer: 1, hwfixe: 1, hwportable: 1, maintweb: 1, printer: 1, recup: 1, reseaux: 1, sitepirate: 1, stockage: 1 };
const PHOTOS_CAT = { starlink: 'starlink-carre', ordi: 'reparation', camera: 'camera', ia: 'ia', drone: 'drone', marketing: 'reseaux', aide: 'seniors', immo: 'immo',
  securite: 'securite', donnees: 'donnees', install: 'install', mobile: 'mobile', gaming: 'gaming', domo: 'domo', wifi: 'wifi', multimedia: 'multimedia', web: 'web', appli: 'appli', prog: 'prog', pro: 'pro', reseau: 'reseau', cloud: 'cloud', cyber: 'cyber', caisse: 'caisse' };

// Vitrines (page Services) : « ce que vous obtenez » (icône, texte) et 3 pastilles d'exemple par onglet
const VITRINES = {
  ordi:      { obtenez: [['search', 'Diagnostic de la panne'], ['doc', 'Prix annoncé avant'], ['database', 'Fichiers préservés'], ['pin', 'Chez vous, en agence ou à distance']], puces: ['Démarrage en 14 s', 'Écran remplacé', 'PC silencieux'] },
  securite:  { obtenez: [['shield', 'Virus supprimés'], ['lock', 'Comptes récupérés'], ['phone', 'Double sécurité activée'], ['help', 'Conseils anti-arnaques']], puces: ['12 virus supprimés', 'Compte récupéré', 'Navigateur sain'] },
  donnees:   { obtenez: [['search', 'Diagnostic du support'], ['database', 'Fichiers récupérés'], ['cloud', 'Sauvegarde automatique'], ['repeat', 'Restauration testée']], puces: ['1 284 photos sauvées', 'Sauvegarde chaque nuit', 'Copie en ligne'] },
  install:   { obtenez: [['laptop', 'PC prêt à l’emploi'], ['drive', 'Fichiers transférés'], ['printer', 'Imprimante connectée'], ['battery', 'Protection des coupures']], puces: ['Office installé', 'Imprimante OK', 'Onduleur posé'] },
  mobile:    { obtenez: [['smartphone', 'Écran et batterie'], ['repeat', 'Transfert complet'], ['chat', 'WhatsApp sauvegardé'], ['users', 'Réglages simples']], puces: ['Stockage libéré', 'Photos transférées', 'Texte agrandi'] },
  gaming:    { obtenez: [['gamepad', 'Console nettoyée'], ['monitor', 'PC gamer sur mesure'], ['zap', 'Jeux optimisés'], ['joystick', 'Rétro-gaming']], puces: ['144 images/s', 'Console silencieuse', 'Budget respecté'] },
  aide:      { obtenez: [['users', 'Cours à votre rythme'], ['home', 'À domicile ou à distance'], ['doc', 'Fiche mémo laissée'], ['shield', 'Repérer les arnaques']], puces: ['Appels vidéo', 'Démarches en ligne', 'Découverte de l’IA'] },
  starlink:  { obtenez: [['search', 'Emplacement sans obstacle'], ['tools', 'Fixation anti-vent'], ['wifi', 'Wi-Fi dans toute la maison'], ['zap', 'Test de débit devant vous']], puces: ['En ligne partout', 'Même dans les mornes', 'Secours de la box'] },
  camera:    { obtenez: [['camera', 'Caméras installées'], ['smartphone', 'Vue sur le téléphone'], ['bell', 'Alerte en cas de mouvement'], ['database', 'Enregistrement']], puces: ['Vision de nuit', 'Alerte portail', 'Caméra solaire 4G'] },
  domo:      { obtenez: [['home', 'Maison connectée'], ['smartphone', 'Tout sur une application'], ['zap', 'Clim et lumières programmées'], ['lock', 'Serrure et portail']], puces: ['Clim à distance', 'Volets programmés', 'Économies'] },
  wifi:      { obtenez: [['search', 'Signal mesuré partout'], ['wifi', 'Bornes Wi-Fi mesh'], ['network', 'Box bien réglée'], ['home', 'Un seul réseau']], puces: ['Wi-Fi à l’étage', 'Jusqu’à la terrasse', 'Télétravail OK'] },
  multimedia:{ obtenez: [['tv', 'TV installée'], ['remote', 'Box et chaînes'], ['smartphone', 'Téléphone sur la TV'], ['tools', 'Câbles rangés']], puces: ['Une télécommande', 'Son puissant', 'Netflix prêt'] },
  web:       { obtenez: [['globe', 'Site adapté au téléphone'], ['search', 'Visible sur Google'], ['chat', 'Bouton WhatsApp'], ['lock', 'Le site vous appartient']], puces: ['Commande en ligne', 'Prise de rendez-vous', 'Paiement en 3 fois'] },
  appli:     { obtenez: [['smartphone', 'Parcours en quelques écrans'], ['users', 'Espace client'], ['calendar', 'Réservation'], ['doc', 'Code remis']], puces: ['Maquette à tester', 'Installable sur mobile', 'Rappels automatiques'] },
  prog:      { obtenez: [['code', 'Outil sur mesure'], ['repeat', 'Tâches automatisées'], ['network', 'Outils reliés'], ['doc', 'Programme à vous']], puces: ['3 h gagnées / semaine', 'Export Excel', 'Factures triées'] },
  ia:        { obtenez: [['sparkles', 'Formation avec vos exemples'], ['chat', 'Assistant pour vos clients'], ['repeat', 'Automatisations'], ['lock', 'Données protégées']], puces: ['Réponses 7 j/7', 'Devis préparés', 'Emails triés'] },
  marketing: { obtenez: [['instagram', 'Tous vos réseaux'], ['sparkles', 'Vidéos créées avec l’IA'], ['calendar', 'Publication automatique'], ['trending', 'Bilan mensuel']], puces: ['Reels et stories', 'Plusieurs comptes', 'Fiche Google'] },
  pro:       { obtenez: [['tools', 'Postes suivis'], ['cloud', 'Sauvegardes vérifiées'], ['shield', 'Antivirus'], ['phone', 'Assistance rapide']], puces: ['8/8 postes à jour', 'Sauvegarde 02:00', 'Rapport mensuel'] },
  reseau:    { obtenez: [['network', 'Câblage propre'], ['wifi', 'Wi-Fi pro'], ['lock', 'Accès sécurisés'], ['drive', 'Fichiers partagés']], puces: ['Wi-Fi invités', 'Télétravail (VPN)', 'Baie rangée'] },
  cloud:     { obtenez: [['mail', 'Emails à votre nom'], ['cloud', 'Microsoft 365 / Google'], ['calendar', 'Agendas partagés'], ['smartphone', 'Sur tous les appareils']], puces: ['contact@votre-nom', 'Anciens emails repris', 'Fichiers partagés'] },
  cyber:     { obtenez: [['search', 'Contrôle express'], ['doc', 'Rapport clair'], ['shield', 'Corrections ciblées'], ['repeat', 'Contre-vérification']], puces: ['4/5 vérifiés', 'Emails protégés', 'Priorités claires'] },
  caisse:    { obtenez: [['receipt', 'Caisse tactile'], ['printer', 'Tickets imprimés'], ['store', 'Stock suivi'], ['battery', 'Pas d’arrêt aux coupures']], puces: ['Paiement CB relié', 'Équipe formée', 'Ventes du jour'] },
  continuite:{ obtenez: [['battery', 'Onduleurs et parafoudres'], ['wifi', 'Internet de secours'], ['cloud', 'Sauvegarde hors de l’île'], ['doc', 'Procédure écrite']], puces: ['Redémarrage en 2 h', 'Bascule 4G auto', 'Test annuel'] },
  gestion:   { obtenez: [['doc', 'Factures électroniques'], ['receipt', 'Devis et factures à votre nom'], ['store', 'Stock suivi'], ['users', 'Équipe formée']], puces: ['En règle 2026-2027', 'Fini Excel', 'Relances auto'] },
  conseil:   { obtenez: [['doc', 'Plan sur 12 mois'], ['trending', 'Tableau de bord'], ['briefcase', 'DSI à temps partagé'], ['receipt', 'Dossier d’aide']], puces: ['Priorités claires', 'Budget maîtrisé', 'Aides publiques'] },
  drone:     { obtenez: [['drone', '30 min de vol'], ['camera', 'Photos HD retouchées'], ['home', 'Toiture vue de près'], ['zap', 'Livré sous 48 h']], puces: ['Vue mer', 'Inspection toiture', 'Clip 4K'] },
  immo:      { obtenez: [['camera', 'Photos intérieures'], ['drone', 'Vue aérienne du bien'], ['globe', 'Page du bien à partager'], ['lock', 'Location saisonnière équipée']], puces: ['Annonce prête', 'Visite en vidéo', 'Serrure connectée'] },
};
const BIENTOT = ['Vente d’accessoires', 'Impression 3D'];

// Type d'appareil demandé à l'étape « Situation » (pré-rempli selon les services choisis)
const APPAREILS = { fixe: 'PC fixe', portable: 'PC portable', aio: 'PC tout-en-un', mac: 'Mac', console: 'Console de jeux', autre: 'Autre' };

// Packs : une solution complète à un besoin précis, à PRIX FIXE.
//   nom    : ce que le client veut obtenir, avec ses mots
//   pour   : à qui il s'adresse (Ordinateur, Maison, Commerce)
//   inclus : 3 lignes simples affichées au client
//   items  : services + options correspondants (sert au calcul « au lieu de »)
//   univers: le pôle où la formule est proposée
// anciennes formules devenues des forfaits (24/12/2026) : les liens et paniers déjà partagés ouvrent le bon service
const PACKS_ANCIENS = { boost: 'boost:startup+clean+drivers+bloat', virus: 'antivirus:virus+install+scan', donnees: 'recup', backup: 'sauvegarde:auto+cloud', newpc: 'install:newpc+transfer+office+imprimante', phone: 'mobile:transfer+backup+setup', tv: 'multimedia:tv+box+cast' };

// Les prix simples des particuliers (24/12/2026) : un prix fixe par type de besoin, main-d’œuvre tout compris. Chaque service doit avoir ce prix de base (generer-site.js vérifie).
const PALIERS = [
  { prix: 39, nom: 'Apprendre', pour: 'Une heure avec vous, à votre rythme', svc: ['cours'], ex: [['Téléphone, emails, WhatsApp', 'cours:mail'], ['Ranger ses photos', 'cours:photos'], ['Repérer les arnaques', 'cours:arnaques']] },
  { prix: 59, nom: 'Petit appareil', pour: 'Réglé ou réparé', svc: ['mobile', 'multimedia', 'printer', 'console', 'comptes', 'sauvegarde', 'stockage', 'ups', 'emulation'], ex: [['Téléphone ou tablette', 'mobile'], ['TV et box internet', 'multimedia'], ['Imprimante', 'printer'], ['Console de jeux', 'console'], ['Compte piraté', 'comptes'], ['Sauvegarde des fichiers', 'sauvegarde']] },
  { prix: 79, nom: 'Ordinateur', pour: 'Quel que soit le souci', svc: ['repair', 'boost', 'antivirus', 'hwfixe', 'hwportable'], ex: [['En panne ou bloqué', 'repair'], ['Lent', 'boost'], ['Virus et publicités', 'antivirus'], ['Portable cassé (écran, clavier, batterie)', 'hwportable'], ['PC fixe à réparer', 'hwfixe']] },
  { prix: 99, nom: 'Installation', pour: 'Posé, réglé, expliqué', svc: ['install', 'network', 'alarme', 'domotique', 'recup'], ex: [['Ordinateur neuf, fichiers repris', 'install'], ['Wi-Fi dans toute la maison', 'network'], ['Alarme, visiophone, serrure', 'alarme'], ['Maison connectée', 'domotique'], ['Fichiers perdus', 'recup']] }
];

const PACKS = [
  // Informatique
  // Maison connectée
  { id: 'wifi',    univers: 'maison', icon: 'wifi',   pour: 'Maison', nom: 'Wi-Fi partout chez moi', prix: 269,
    inclus: ['2 bornes Wi-Fi fournies', 'Signal mesuré partout', 'Box et appareils réglés'], items: { network: ['mesh2', 'audit', 'mesh', 'router'] } },
  { id: 'video',   univers: 'maison', icon: 'camera', pour: 'Maison', nom: 'Surveiller ma maison', prix: 459,
    inclus: ['2 caméras fournies et posées', 'Vision de nuit', 'Vue sur smartphone'], items: { camera: ['kit2', 'cam2', 'remote'] } },
  { id: 'starlink', univers: 'maison', icon: 'satellite', pour: 'Starlink', populaire: true, nom: 'Starlink installé, Wi-Fi partout', prix: 319,
    inclus: ['Antenne posée sur le toit', '2 bornes Wi-Fi fournies', 'Kit : le vôtre ou fourni (en plus)'], items: { starlink: ['pose', 'toit', 'mesh'] } },
  // Web & marketing
  { id: 'lancer',  univers: 'web', icon: 'globe',     pour: 'Entreprise', nom: 'Lancer mon activité en ligne', prix: 890,
    inclus: ['Site vitrine 5 pages à votre nom', 'Fiche Google Maps optimisée', 'Référencement local'], items: { siteweb: ['pages', 'domain', 'seo'], marketing: ['google'] } },
  { id: 'ia',      univers: 'web', icon: 'sparkles',  pour: 'IA', nom: 'Gagner du temps avec l’IA', prix: 459,
    inclus: ['Formation de l’équipe (2 h)', 'Une tâche automatisée avec l’IA', 'Règles pour protéger vos données'], items: { iapro: ['auto', 'charte'] } },
  { id: 'clients', univers: 'web', icon: 'megaphone', pour: 'Entreprise', nom: 'Trouver plus de clients', prix: 379,
    inclus: ['Bilan et plan d’action', 'Fiche Google optimisée', 'Publicité + 4 visuels'], items: { marketing: ['google', 'pub', 'contenu'] } },
  // Entreprises
  { id: 'shop',    univers: 'pro', icon: 'receipt',   pour: 'Commerce', nom: 'Équiper mon commerce', prix: 1249,
    inclus: ['Kit caisse complet fourni', 'Installé et réglé', 'Terminal CB relié'], items: { pos: ['kitcaisse', 'touch', 'drawer', 'scanner', 'printer', 'tpe'], network: ['config', 'rien', 'router'] } },
  { id: 'bureau',  univers: 'pro', icon: 'briefcase', pour: 'Bureau', nom: 'Équiper mon bureau', prix: 349,
    inclus: ['Réseau et Wi-Fi pro', 'Emails à votre nom', 'Microsoft 365 ou Google'], items: { reseaupro: ['cablage', 'wifipro'], cloudpro: ['domaine', 'm365'] } },
  { id: 'secupro', univers: 'pro', icon: 'shield',    pour: 'Entreprise', nom: 'Protéger mon entreprise', prix: 459,
    inclus: ['Audit des accès et emails', 'Sauvegarde automatique', 'Rapport clair'], items: { cyber: ['email', 'acces'], sauvegarde: ['auto', 'cloud'] } },
  // Drone & 3D
  { id: 'vendre',  univers: 'crea', icon: 'home', pour: 'Immobilier', nom: 'Vendre mon bien', prix: 399,
    inclus: ['15 photos + vue drone', 'Vidéo de visite', 'Page web du bien'], items: { immobilier: ['video', 'page'] } },
  { id: 'saison',  univers: 'crea', icon: 'lock', pour: 'Immobilier', nom: 'Louer en saisonnier', prix: 349,
    inclus: ['Photos + vue drone', 'Serrure connectée et Wi-Fi', 'Livret d’accueil QR code'], items: { immobilier: ['serrure', 'wifi', 'guide'] } },
  { id: 'aerien',  univers: 'crea', icon: 'drone',    pour: 'Drone', nom: 'Vue aérienne de mon bien', prix: 219,
    inclus: ['Photos aériennes HD', 'Vidéo montée', 'Idéal location, vente, commerce'], items: { drone: ['photo', 'video'] } },
  // Continuité et conformité (besoins forts des Antilles)
  { id: 'cyclonemaison', univers: 'maison', icon: 'battery', pour: 'Maison', nom: 'Ma maison prête pour les cyclones', prix: 199,
    inclus: ['Onduleur 600 VA fourni et réglé', 'Sauvegarde automatique', 'Copie en ligne de vos photos'], items: { ups: ['ups600', 'auto', 'box'], sauvegarde: ['auto', 'cloud'] } },
  { id: 'cyclonepro', univers: 'pro', icon: 'battery', pour: 'Plan cyclone', nom: 'Entreprise prête pour les cyclones', prix: 279,
    inclus: ['Plan et procédure écrits', 'Internet de secours automatique', 'Sauvegarde hors de l’île', 'Matériel : le vôtre ou sur devis'], items: { cyclone: ['secours', 'cloud'] } },
  { id: 'efacture', univers: 'pro', icon: 'doc', pour: 'Factures & gestion', nom: 'Facture électronique en règle', prix: 219,
    inclus: ['Plateforme agréée choisie et réglée', 'Clients et articles repris', '3 mois de suivi'], items: { efacture: ['reprise', 'suivi'] } },
  { id: 'gitedistance', univers: 'crea', icon: 'lock', pour: 'Immobilier', nom: 'Gérer mon gîte à distance', prix: 269,
    inclus: ['Serrure à code par séjour', 'Climatisation coupée à distance', 'Alerte fuite, fumée et bruit', 'Matériel : le vôtre ou sur devis'], items: { locsaison: ['serrure', 'clim', 'capteurs'] } },
  { id: 'equipe', univers: 'pro', icon: 'shield', pour: 'Cybersécurité', nom: 'Équipe formée contre les arnaques', prix: 359,
    inclus: ['Demi-journée de formation', 'Faux email piégé et bilan', 'Fiche mémo pour chacun'], items: { formation: ['phishing'] } },
  { id: 'plan', univers: 'pro', icon: 'briefcase', pour: 'Conseil & données', nom: 'Plan numérique + dossier d’aide', prix: 469,
    inclus: ['Bilan et plan sur 12 mois', 'Dossier d’aide monté avec vous', 'Restitution avec le dirigeant'], items: { conseil: ['aides'] } }
];

// « Décrire mon problème » : chaque situation sélectionne un pack, ou des services / options
const SYMPTOMES = [
  { id: 'lent',    label: 'Mon ordinateur est lent',                  items: { boost: ['startup', 'clean', 'drivers', 'bloat'] } },
  { id: 'boot',    label: 'Mon PC ne démarre plus',                   items: { repair: ['boot'] } },
  { id: 'chauffe', label: 'Mon PC chauffe ou fait du bruit',          items: { hwfixe: ['fan'] } },
  { id: 'ecran',   label: "L'écran de mon portable est cassé",        items: { hwportable: ['screen'] } },
  { id: 'virus',   label: "J'ai un virus ou des pubs partout",        items: { antivirus: ['virus', 'install', 'scan'] } },
  { id: 'pirate',  label: 'Mon compte a été piraté',                  items: { comptes: ['hack', '2fa'] } },
  { id: 'data',    label: "J'ai perdu des fichiers",                  items: { recup: [] } },
  { id: 'save',    label: 'Je veux sauvegarder mes données',          items: { sauvegarde: ['auto', 'cloud'] } },
  { id: 'plein',   label: 'Mon disque est plein',                     items: { stockage: ['upgrade'] } },
  { id: 'newpc',   label: "J'ai acheté un nouveau PC",                items: { install: ['newpc', 'transfer', 'office'] } },
  { id: 'print',   label: 'Mon imprimante ne marche pas',             items: { printer: ['panne'] } },
  { id: 'courant', label: 'Les coupures de courant abîment mon matériel', items: { ups: ['auto'] } },
  { id: 'emu',     label: 'Je veux jouer à mes anciens jeux',         items: { emulation: ['emu'] } },
  { id: 'consol',  label: 'Ma console chauffe ou rame',               items: { console: ['clean', 'storage'] } },
  { id: 'starlink', label: 'Je veux Starlink (internet par satellite)', pack: 'starlink' },
  { id: 'lenteur', label: 'Internet est lent ou coupe souvent chez moi', items: { network: ['audit'] } },
  { id: 'wifi',    label: 'Le Wi-Fi ne capte pas partout',            pack: 'wifi' },
  { id: 'ia',      label: 'Je veux apprendre à utiliser l’IA (ChatGPT)', items: { cours: ['ia'] } },
  { id: 'iapro',   label: 'Je veux utiliser l’IA dans mon entreprise', pack: 'ia' },
  { id: 'chatbot', label: 'Je veux un assistant qui répond à mes clients', items: { iapro: ['assistant'] } },
  { id: 'immo',    label: 'Je vends ou je loue un bien (photos, vidéo, annonce)', items: { immobilier: [] } },
  { id: 'cyclone', label: 'Je veux que mon entreprise tienne pendant un cyclone', pack: 'cyclonepro' },
  { id: 'cyclmais', label: 'Je veux protéger mon matériel et mes photos (cyclones, coupures)', pack: 'cyclonemaison' },
  { id: 'efact',   label: 'Je dois passer à la facture électronique', pack: 'efacture' },
  { id: 'gestion', label: 'Je fais mes devis et factures sur Word ou Excel', items: { erp: [] } },
  { id: 'standard', label: 'Je rate des appels de clients', items: { telephonie: [] } },
  { id: 'parents', label: 'Mes parents âgés ont besoin d’aide avec le téléphone et internet', items: { seniors: [] } },
  { id: 'gite',    label: 'Je gère ma location saisonnière de loin', pack: 'gitedistance' },
  { id: 'equipe',  label: 'Mes salariés cliquent sur des liens douteux', pack: 'equipe' },
  { id: 'nas',     label: 'Je veux un disque réseau (NAS) pour garder les fichiers de la famille ou du bureau', items: { sauvegarde: ['nas'] } },
  { id: 'pcmoins', label: 'Je veux un ordinateur fiable sans payer le prix du neuf', items: { reconditionne: [] } },
  { id: 'locpc',   label: 'Je veux équiper mon équipe sans acheter les PC', items: { locationpc: [] } },
  { id: 'plan',    label: 'Je ne sais pas par où commencer pour moderniser mon entreprise', pack: 'plan' },
  { id: 'chiffres', label: 'Je veux suivre mes chiffres sans passer des heures sur Excel', items: { data: [] } },
  { id: 'energie', label: 'Ma facture d’électricité est trop élevée', items: { energie: ['clim'] } },
  { id: 'posts',   label: 'Je veux publier sur tous mes réseaux sans y passer du temps', items: { reseaux: [], contenuia: [] } },
  { id: 'cam4g',   label: 'Je veux une caméra sans Wi-Fi (terrain, chantier)', items: { camera: ['solaire'] } },
  { id: 'net',     label: "Je n'ai plus internet",                    items: { network: ['router'] } },
  { id: 'surv',    label: 'Je veux surveiller ma maison',             pack: 'video' },
  { id: 'alarme',  label: 'Je veux une alarme ou un visiophone',      items: { alarme: ['alarm'] } },
  { id: 'domo',    label: 'Je veux piloter ma maison au téléphone',   items: { domotique: ['hub', 'plug'] } },
  { id: 'shop',    label: "J'ouvre ou j'équipe un commerce",          pack: 'shop' },
  { id: 'site',    label: 'Je veux un site web pour mon activité',    items: { siteweb: [] } },
  { id: 'appli',   label: 'Je veux une application pour mes clients', items: { appmobile: [] } },
  { id: 'audit',   label: 'Je veux vérifier la sécurité de mon site', items: { cyberexpress: [] } },
  { id: 'pirate2', label: 'Mon site est piraté ou ne s’affiche plus', items: { sitepirate: [] } },
  { id: 'clients', label: 'Je veux plus de clients / être plus visible', items: { marketing: ['google'] } },
  { id: 'reseau',  label: 'Je n’ai pas le temps de gérer mes réseaux',  items: { reseaux: [] } },
  { id: 'droneph', label: 'Je veux des photos ou vidéos par drone',     items: { drone: ['photo'] } },
  { id: 'tel',     label: 'L’écran de mon téléphone est cassé',      items: { mobile: ['screen'] } },
  { id: 'newtel',  label: 'J’ai un nouveau téléphone à installer',   items: { mobile: ['transfer', 'backup', 'setup'] } },
  { id: 'tv',      label: 'Ma TV ou ma box ne marche pas bien',       items: { multimedia: ['box'] } },
  { id: 'mails',   label: 'Je veux des emails à mon nom (entreprise)', items: { cloudpro: ['domaine'] } },
  { id: 'cable',   label: 'Je veux câbler ou équiper mon bureau',     pack: 'bureau' },
  { id: 'auto',    label: 'Je veux automatiser une tâche répétitive', items: { devsurmesure: ['excel'] } },
  { id: 'gamer',   label: 'Je veux un PC pour jouer',                 items: { gamer: ['build', 'windows'] } },
  { id: 'aide',    label: "J'ai besoin d'aide pour utiliser mon PC",  items: { cours: [] } },
  { id: 'vieux',   label: 'Je veux me débarrasser de mon ancien PC',  items: { recyclage: ['wipe', 'recycle'] } }
];

const MODES = {
  site:     { icon: 'car',    label: 'Chez vous',  desc: 'Un technicien se déplace' },
  atelier:  { icon: 'store',  label: 'En agence',  desc: 'Vous déposez le matériel — gratuit' },
  distance: { icon: 'remote', label: 'À distance', desc: 'Par internet — gratuit' }
};

// Le délai est calculé à partir de la date choisie
const DELAIS = {
  standard: { label: 'Standard',          desc: '3 jours ou plus',     prix: 0 },
  rapide:   { label: 'Rapide',            desc: 'Sous 24 à 48 h',      prix: 15 },
  urgence:  { label: 'Urgence jour même', desc: 'Par téléphone uniquement', prix: 35 }
};

// h : heures de début et de fin (utilisées pour le planning) — samedi uniquement le samedi
const CRENEAUX = {
  matin:  { label: 'Matin',        heures: '8 h – 12 h',  h: [8, 12],  prix: 0 },
  aprem:  { label: 'Après-midi',   heures: '13 h – 17 h', h: [13, 17], prix: 0 },
  samedi: { label: 'Samedi matin', heures: '8 h – 12 h',  h: [8, 12],  prix: 10 }
};

const TYPES = { individual: 'Un particulier', company: 'Une entreprise', commerce: 'Un commerce', liberal: 'Une profession libérale', asso: 'Une association / collectivité' };
const CONTACT_PREF = { appel: 'Un appel', whatsapp: 'WhatsApp', email: 'Email' };
const CONTRAT_PRO = 'contrat de maintenance mensuel (à partir de 49 €/mois par poste)';

const MESSAGES_WA = [
  ['Renseignement', "Bonjour IloTech, j'aimerais un renseignement."],
  ['Devis', 'Bonjour IloTech, je voudrais un devis pour : '],
  ['Suivi réparation', 'Bonjour IloTech, je viens aux nouvelles de ma réparation (référence : ).'],
  ['Urgent', "Bonjour IloTech, j'ai un problème urgent : "],
  ['Professionnel', 'Bonjour IloTech, je suis un professionnel et je souhaite parler de la maintenance de mon parc informatique.']
];

/* Icônes (trait simple) */
const ICONS = {
  monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
  zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
  laptop: '<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 20h20"/>',
  camera: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m16 10 6-3v10l-6-3"/>',
  receipt: '<path d="M5 2h14v20l-3-2-2 2-2-2-2 2-2-2-3 2zM9 7h6M9 11h6M9 15h4"/>',
  wifi: '<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r=".8"/>',
  shield: '<path d="M12 2 4 5v6c0 5 3.5 9.5 8 11 4.5-1.5 8-6 8-11V5z"/><path d="m9 12 2 2 4-4"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>',
  car: '<path d="M5 11l1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11M3 11h18v6H3zM6 17v2M18 17v2"/><circle cx="7" cy="14" r=".8"/><circle cx="17" cy="14" r=".8"/>',
  store: '<path d="M3 9l2-5h14l2 5M4 9v11h16V9M9 20v-6h6v6M3 9h18"/>',
  remote: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4M8 10h8M13 7l3 3-3 3"/>',
  pin: '<path d="M12 22s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M8 14h2M14 14h2M8 18h2"/>',
  doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
  chat: '<path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.6A8.4 8.4 0 1 1 21 11.5z"/><path d="M8 11h.01M12 11h.01M16 11h.01"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8"/>',
  tiktok: '<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.5 2.6 2.4 4.4 5 4.6"/>',
  youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.2v5.6l4.8-2.8z"/>',
  facebook: '<path d="M14 8h2.5V4.5H14A3.5 3.5 0 0 0 10.5 8v2.5H8V14h2.5v6.5H14V14h2.5l.5-3.5h-3V8.5a.5.5 0 0 1 .5-.5z"/>',
  linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10.5V17M8 7.5v.01M12 17v-3.5a2.5 2.5 0 0 1 5 0V17M12 10.5V17"/>',
  sparkles: '<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  satellite: '<path d="M4 10a9 9 0 0 0 10 10z"/><path d="M9 15l4-4"/><circle cx="13.5" cy="10.5" r="1.2"/><path d="M15 3a6 6 0 0 1 6 6M15 6.5a2.5 2.5 0 0 1 2.5 2.5"/>',
  alert: '<path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4M12 17v.5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-5-5"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  cloud: '<path d="M17.5 19a4.5 4.5 0 1 0-1.4-8.8A6 6 0 0 0 4.5 12.5 3.5 3.5 0 0 0 6 19z"/>',
  drive: '<rect x="2" y="13" width="20" height="8" rx="2"/><path d="M6 13 8 4h8l2 9M17 17h.01"/>',
  tools: '<path d="M14.7 6.3a4 4 0 0 0 5 5L12 19l-3 1 1-3 7.7-7.7z"/><path d="M5 3 3 5l4 4 2-2z"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6 6 0 0 1 3.5 5.5"/>',
  repeat: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
  recycle: '<path d="M7 19H4.8a1.8 1.8 0 0 1-1.6-2.7L7.3 9"/><path d="M11 19h8.2a1.8 1.8 0 0 0 1.6-2.7l-1.2-2"/><path d="m14 16-3 3 3 3"/><path d="M8.3 13.6 7.3 9l-4.6 1"/><path d="m9.3 5.7 1-1.8a1.8 1.8 0 0 1 3.1 0l4 6.8"/><path d="m13.4 9.5 4.6 1 1-4.6"/>',
  home: '<path d="M3 11 12 3l9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
  briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2M2 13h20"/>',
  megaphone: '<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
  trending: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  tv: '<rect x="2" y="7" width="20" height="13" rx="2"/><path d="m17 2-5 5-5-5"/>',
  network: '<rect x="9" y="2" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/><path d="M12 8v4M5 16v-2h14v2"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
  code: '<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
  drone: '<circle cx="5" cy="5" r="2.5"/><circle cx="19" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M7 7l3 3M17 7l-3 3M7 17l3-3M17 17l-3-3"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/>',
  printer: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  battery: '<rect x="2" y="7" width="18" height="10" rx="2"/><path d="M22 11v2"/><path d="m12 9-2.5 3.5h4L11 16"/>',
  tower: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M10 6h4M10 10h4"/><circle cx="12" cy="16" r="1.2"/>',
  joystick: '<path d="M12 4v8"/><circle cx="12" cy="4" r="2"/><path d="M5 20h14l-1.5-6h-11z"/><path d="M9 14h6"/>',
  smartphone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
  gamepad: '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10.5v4M5 12.5h4M15.5 12h.01M18 14.5h.01"/>'
};
const ico = name => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ''}</svg>`;

// Statuts de suivi (doivent correspondre à la colonne « Statut » du tableau Google)
const SUIVI = {
  'Nouveau':          'Demande reçue. Un technicien va vous contacter pour confirmer.',
  'Confirmé':         'Rendez-vous confirmé. À bientôt !',
  'En diagnostic':    'Votre matériel est en cours de diagnostic.',
  'En réparation':    'La réparation est en cours.',
  'Prêt à récupérer': 'C’est prêt ! Vous pouvez venir récupérer votre matériel.',
  'Terminé':          'Intervention terminée. Merci de votre confiance.',
  'Devis envoyé':     'Votre devis vous a été envoyé.',
  'Devis accepté':    'Devis accepté : nous planifions l’intervention.',
  'Annulé':           'Cette demande a été annulée.'
};
