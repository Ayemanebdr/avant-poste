// L'histoire du stage : journées, documents d'accueil, appels, nouvelles missions. Tout est fictif.
Object.assign(GENS, {
  ines: { n: 'Inès Faure', r: 'Ressources humaines et accueil', c: '#0f8a94', skin: '#d9a27c', hair: '#2a1510', h: 'boucle', v: 'airy',
    p: "souriante, organisée, rassurante, connaît tout le monde et les petites règles de la maison, vouvoie avant l'embauche puis tutoie" }
});
Object.entries({ helene: 'buttery', karim: 'rounded', solene: 'glassy', thomas: 'rounded', nadia: 'airy' }).forEach(([g, v]) => GENS[g].v = v);

const LIEUX = [
  { g: 'ines', t: 'Accueil', x: "Bienvenue ! Moi c'est Inès. Je gère l'accueil, les plannings et la paie avec le cabinet. Ton badge ouvre la porte de 7 h 30 à 19 h. Si tu es en retard ou malade, tu me préviens avant 9 h, et Hélène aussi. Le café est gratuit, tu t'en doutes." },
  { g: 'helene', t: 'Bureau finance', x: "Je dirige la finance : la compta avec Karim, et le contrôle de gestion que je faisais seule jusqu'ici. C'est là que tu entres en jeu. Mon problème : je sais ce qu'on a gagné trois semaines après la fin du mois. Je voudrais le savoir au bout de cinq jours, et surtout comprendre pourquoi." },
  { g: 'karim', t: 'Bureau finance', x: "Salut voisin ! Je tiens les comptes : factures, banque, TVA. Retiens une chose : tes tableaux de contrôle de gestion partent de mes écritures. Si elles sont fausses ou en retard, ton analyse l'est aussi. Alors on va se parler souvent. Et si tu veux un coup de main ou m'en donner un, tu es le bienvenu." },
  { g: 'thomas', t: 'Commerce', x: "Thomas, je vends ! Trois canaux : les hôtels et restaurants, les épiceries, et la boutique en ligne qu'on vient de lancer. Hélène trouve que je fais trop de remises. Moi je trouve qu'elle ne connaît pas les clients. Tu seras au milieu, bon courage." },
  { g: 'nadia', t: 'Atelier de torréfaction', x: "Attention, c'est chaud ! Ici on transforme 1,20 kg de café vert en 1 kg de café torréfié : l'eau s'en va. Si le lot est humide, on perd davantage. Vos tableaux l'appellent un écart, moi j'appelle ça un sac mouillé. Viens me voir avant d'écrire quelque chose sur l'atelier, d'accord ?" },
  { g: 'solene', t: 'Direction', x: "Bonjour et bienvenue. Mes parents ont créé la brûlerie, je l'ai reprise en 2019. Je décide vite et je n'ai pas fait d'études de comptabilité. Ce que j'attends de vous : des chiffres justes, une phrase pour me dire ce qu'ils veulent dire, et une autre pour me dire ce qu'on fait." }
];

const DOCS = {
  offre: { t: 'Offre de stage : assistant contrôle de gestion', de: 'ines', b: [
    ['Qui nous sommes', "Brûlerie Vernay est une PME familiale de Villeurbanne, 14 salariés. Nous torréfions du café et le vendons aux hôtels, restaurants, épiceries et en ligne. Nous revendons aussi des machines. Chiffre d'affaires : environ 1,5 million d'euros."],
    ['Pourquoi ce stage', "Notre responsable financière met en place un vrai contrôle de gestion. Elle cherche une personne curieuse pour l'aider à calculer les coûts, construire le budget 2027 et suivre les écarts."],
    ['Les missions', "Calculer le coût de revient et la marge par produit et par canal.\nParticiper au budget et au plan de trésorerie.\nPréparer le reporting mensuel et expliquer les écarts.\nDonner ponctuellement un coup de main à la comptabilité."],
    ['Le profil', "Master 1 en finance, contrôle de gestion ou équivalent. À l'aise avec les chiffres et Excel, capable d'expliquer simplement et d'aller poser des questions sur le terrain."],
    ['Conditions', "Du 5 octobre 2026 au 26 février 2027, 35 heures par semaine, présence adaptée au rythme de l'école. Gratification au minimum légal. Tutrice : Hélène Marchetti."]] },
  prepa: { t: "Prépare ton entretien", de: 'ines', b: [
    ['Le déroulé', "Environ 20 minutes avec Hélène Marchetti, en visio. Six questions, une à la fois. Elle décide à la fin. Un coup de pouce est disponible à chaque question. Si c'est trop juste, vous recevez ses remarques et vous repassez."],
    ['Ce qu\'elle évalue', "Votre présentation et votre motivation pour ce poste précis.\nVos bases : coût variable et fixe, marge, budget, écart.\nVos exemples concrets, avec ce que vous avez fait et le résultat.\nVotre connaissance de l'entreprise.\nLa clarté de vos réponses."],
    ['Une méthode simple pour un exemple', "La situation en une phrase, ce que vous deviez faire, ce que vous avez fait, le résultat avec un chiffre si possible."],
    ['Une question à préparer', "Elle vous demandera si vous avez des questions. Ayez-en une vraie, sur le poste ou sur l'entreprise."]] },
  livret: { t: "Livret d'accueil", de: 'ines', b: [
    ['Notre métier', "Nous achetons du café vert à des importateurs, nous le torréfions à Villeurbanne, nous l'ensachons et nous le livrons sous deux à cinq jours. Notre café phare s'appelle Signature, vendu 20 € le kilo hors taxes."],
    ['Nos clients', "Hôtels et restaurants : le plus gros volume, des prix négociés.\nÉpiceries : des petites commandes régulières.\nBoutique en ligne : lancée cet automne, encore petite.\nMachines à café : une activité de revente, 210 000 € par an."],
    ['Qui fait quoi', "Direction : Solène Vernay.\nFinance : Hélène Marchetti et Karim Belhadj.\nCommerce : Thomas Guérin et deux commerciaux.\nTorréfaction et ensachage : Nadia Costa et cinq personnes.\nLogistique : deux personnes.\nAccueil et RH : Inès Faure."],
    ['Les règles de la maison', "Horaires : 9 h à 17 h, une heure de pause.\nAbsence ou retard : prévenir Inès et votre responsable avant 9 h.\nDans l'atelier : charlotte, chaussures fermées, pas de bijoux.\nLes prix d'achat et les marges ne sortent pas de l'entreprise."],
    ['Le rythme du mois', "Jour 1 à 5 : Karim clôture le mois.\nJour 6 à 10 : le contrôle de gestion prépare le reporting.\nVers le 15 : Hélène le présente à Solène.\nDernière semaine : prévisions du mois suivant et rapport du stagiaire."]] },
  charte: { t: 'Charte informatique et confidentialité', de: 'ines', signe: 1, b: [
    ['Ton compte', "Ton accès est personnel. Tu verrouilles ton poste quand tu t'éloignes et tu ne prêtes jamais ton mot de passe, même à un collègue pressé."],
    ['Les données', "Les salaires, les prix d'achat et les marges sont confidentiels. Tu ne les envoies pas sur ta messagerie personnelle et tu ne les cites pas dans ton rapport de stage sans l'accord d'Hélène."],
    ['Les fichiers', "Un fichier porte une date et un numéro de version : 2026-10_reporting_v2. On n'écrase jamais la version envoyée à la direction."],
    ['Un doute', "Un mail étrange, une demande de virement urgente, un changement de RIB : tu ne réponds pas, tu appelles Karim."]] },
  mission: { t: 'Ta lettre de mission', de: 'helene', b: [
    ['Ton sujet', "Aider la brûlerie à comprendre où elle gagne de l'argent, et à le savoir plus tôt."],
    ['Octobre : comprendre', "Découvrir les métiers, les coûts et les comptes. Repérer ce qui t'étonne."],
    ['Novembre : mesurer', "Produire le reporting mensuel et prévoir la fin d'année."],
    ['Décembre : prévoir', "Coût de revient, budget 2027, plan de trésorerie."],
    ['Janvier et février : expliquer', "Résultat annuel, écarts, rentabilité par canal, puis présentation au comité de direction."],
    ['Comment on travaille', "Tu m'envoies une première version. Je te la renvoie annotée s'il y a des corrections, tu reprends, et je valide. C'est normal, tout le monde fait des versions 2. À la fin de chaque mois, tu écris un court rapport. À mi-parcours, on fait un point. À la fin, tu rends un rapport et tu soutiens devant Solène et moi."]] },
  flux: { t: "Comment l'argent circule à la brûlerie", de: 'helene', flux: [['Café vert', '7,80 € par kilo vendu'], ['Torréfaction', "1,30 € de main-d'œuvre, 0,35 € d'énergie"], ['Ensachage', '0,55 €'], ['Vente', '20 € facturés'], ['Encaissement', 'environ 30 jours plus tard']], b: [
    ['Deux regards sur les mêmes euros', "La comptabilité dit ce qui s'est passé, selon des règles communes à toutes les entreprises. Le contrôle de gestion dit pourquoi, et ce qui risque d'arriver, avec les découpages utiles à la décision."],
    ['Ton circuit de travail', "Une pièce arrive chez Karim. Il l'enregistre. Tu reprends les totaux, tu les ranges par activité, tu les compares au budget, tu vas voir la personne concernée, puis tu écris ce que cela signifie."],
    ['La question à garder en tête', "Si on vend un kilo de plus demain, qu'est-ce qui change vraiment ? Tout le contrôle de gestion part de là."]] }
};

const CV0 = "";

/* Appels et réunions à l'oral */
const APPELS = {
  entretien: { de: 'helene', t: 'Entretien de recrutement', ou: 'Visio, 14 h', n: 6, seuil: 45,
    crit: ['Présentation et motivation pour ce poste', 'Bases de contrôle de gestion', 'Exemples concrets avec résultat', "Connaissance de l'entreprise et de l'offre", 'Clarté et professionnalisme'],
    j: "Tu fais passer un entretien de recrutement pour le stage d'assistant contrôle de gestion. Vouvoie. Tu suis à peu près cet ordre, en adaptant selon ses réponses : présentation, pourquoi ce stage chez nous, une question technique simple (coût fixe ou variable, marge, écart ou budget), un exemple vécu, une mise en situation (un commercial conteste tes chiffres, une erreur découverte après envoi), puis ses questions à toi. Si une réponse est vague, demande une précision au lieu de passer à la suite. Tu ne donnes pas les bonnes réponses et tu ne dis pas s'il est pris." },
  cafe: { de: 'nadia', t: "Pause café avec Nadia", ou: 'Salle de pause', n: 3, crit: ['Curiosité', 'Écoute et questions ouvertes', 'Aisance'],
    j: "C'est une pause café informelle. Tu demandes au stagiaire d'où il vient, ce qu'il veut faire, et tu le taquines un peu sur les gens de la finance. Tu réponds volontiers à ses questions sur l'atelier." },
  point1: { de: 'helene', t: 'Point de fin de semaine', ou: 'Bureau finance', n: 3, crit: ["Résume clairement sa semaine", 'Reconnaît ce qui reste flou', 'Pose des questions utiles'],
    j: "Premier point hebdomadaire. Tu demandes ce qu'il a compris de l'entreprise, ce qui l'a étonné, ce qui reste flou. Tu tutoies. Tu réexpliques brièvement si quelque chose est mal compris." },
  thomas: { de: 'thomas', t: 'Discuter les remises avec Thomas', ou: 'Bureau commerce', n: 4, crit: ['Chiffres exacts (15 % accordés, 5 % permis, 1 800 € de manque à gagner)', "Écoute l'argument commercial", 'Reste ferme sans accuser', 'Propose une règle ou une solution'],
    j: "Le stagiaire vient te parler de la remise de 15 % accordée au Comptoir Lyonnais (900 kg à 17 €, alors que la règle permet 5 % sous 1 000 kg, soit 1 800 € de manque à gagner). Tu es sur la défensive : c'est un gros prospect, tu lui as promis. Tu contestes, tu demandes d'où sortent ses chiffres. Tu ne cèdes que s'il est précis, respectueux et s'il propose quelque chose (volume engagé, durée limitée, validation préalable)." },
  mi: { de: 'helene', t: 'Point de mi-parcours', ou: 'Bureau finance', n: 4, crit: ['Bilan honnête avec des exemples', 'Chiffres et méthodes maîtrisés', 'Axes de progrès identifiés', 'Objectifs pour la suite'],
    j: "Point formel de mi-stage. Tu demandes : ta réalisation la plus utile et pourquoi, une erreur et ce que tu en as tiré, une question technique sur le coût de revient ou le budget qu'il a construit, ses objectifs pour janvier et février. Tu tutoies." },
  nadia: { de: 'nadia', t: "Comprendre l'écart avec Nadia", ou: 'Atelier', n: 4, crit: ['Questions ouvertes, sans accusation', 'Chiffres exacts (1,25 kg au lieu de 1,20, soit 1 657,50 €)', "Cherche la cause réelle", 'Propose un suivi réaliste'],
    j: "Le stagiaire vient enquêter sur la consommation de café vert de janvier : 6 375 kg pour 5 100 kg produits, soit 1,25 au lieu de 1,20, un écart de 1 657,50 €. La vérité : un lot de 2 000 kg est arrivé trop humide, tu l'as signalé oralement à Karim mais rien n'a été écrit, et personne ne mesure l'humidité à la réception. Tu ne donnes ces informations que si on te pose de bonnes questions. Si on t'accuse, tu te fermes." },
  comite: { de: 'solene', t: 'Présenter au comité de direction', ou: 'Salle de réunion', n: 4, crit: ['Conclusion dès les premières phrases', 'Chiffres exacts et peu nombreux', 'Vocabulaire simple', 'Décisions claires, avec responsable et date'],
    j: "Le stagiaire présente oralement sa note sur janvier au comité. Tu l'interromps avec des questions courtes : pourquoi les ventes montent et la marge non, faut-il s'inquiéter pour la trésorerie de mars (−27 900 € si l'ensacheuse de 30 000 € est payée comptant, découvert autorisé 15 000 €), que décide-t-on aujourd'hui. Tu coupes le jargon." },
  soutenance: { de: 'helene', t: 'Soutenance de stage', ou: 'Salle de réunion', n: 5, seuil: 60, crit: ["Présente l'entreprise et le sujet simplement", 'Explique une analyse de bout en bout', 'Prend du recul sur ses erreurs', 'Relie le stage à son projet professionnel', 'Répond précisément aux questions'],
    j: "Soutenance de fin de stage, devant toi et Solène. Tu demandes d'abord une présentation de deux minutes, puis tu poses des questions de jury : l'analyse dont il est le plus fier et sa méthode, une limite de son travail, ce qu'il ferait différemment, ce que le stage change dans son projet professionnel. Tu vouvoies, c'est formel." }
};

/* Nouvelles missions */
const RAPPORT = (id, mois, faits, brief) => ({ id, s: 8, t: `Rapport ${/^[aeiouyéh]/i.test(mois) ? "d'" : 'de '}${mois}`, de: 'helene', min: 25,
  mail: `Bonjour,\n\nFin de mois : envoie-moi ton rapport, une demi-page. Ce que tu as fait, ce que tu as appris des chiffres, ce qui a coincé, ce que tu veux faire le mois prochain.\n\nGarde-les bien : assemblés, ils feront la moitié de ton rapport de stage.\n\nHélène`,
  cours: [['Un bon rapport mensuel', 'Des faits, un résultat chiffré, une difficulté et ce que tu as fait pour la régler. Pas une liste de tâches.']],
  docs: [{ t: 'Ton mois en bref', h: ['Sujet', 'À retenir'], r: faits }],
  steps: [{ k: 'write', t: 'Écris ton rapport', to: 'Hélène Marchetti', brief: brief || 'Entre 120 et 250 mots, à la première personne.', long: 1,
    rub: ['Explique ce que tu as fait et pourquoi', "Cite au moins un chiffre juste et ce qu'il signifie", 'Parle honnêtement d\'une difficulté', 'Donne un objectif pour la suite', 'Clair, structuré, sans remplissage'],
    model: `Ce mois-ci, j'ai surtout travaillé sur : ${faits[0][0].toLowerCase()} (${faits[0][1]}).\n\nCe que j'en retiens : un chiffre seul ne sert à rien. Il faut le comparer, puis aller voir la personne qui sait pourquoi il a bougé.\n\nMa difficulté : j'ai d'abord voulu aller trop vite et j'ai dû reprendre une première version. Je vérifie maintenant mes totaux avant d'envoyer.\n\nLe mois prochain, je veux gagner en autonomie et préparer mes questions avant d'aller voir les équipes.` }],
  cv: `Rédaction d'un rapport d'activité mensuel` });

MISSIONS.push(
{ id: 'c1', s: 8, t: 'Confirme ton entretien', de: 'ines', min: 10,
  mail: `Bonjour,\n\nMerci de me confirmer votre présence à l'entretien du jeudi 17 septembre à 14 h, en visio, par retour de mail. Dites-moi aussi si vous avez besoin de quelque chose.\n\nBien cordialement,\nInès Faure`,
  cours: [['Le premier mail compte', 'Il est lu par la personne qui te recrute. Court, poli, précis : la date, l\'heure, le poste, un mot de motivation, ta signature.']],
  steps: [{ k: 'write', t: 'Réponds à Inès', to: 'Inès Faure', brief: "Confirme le rendez-vous. Cinq ou six lignes suffisent.",
    rub: ['Confirme la date, l\'heure et la visio', 'Rappelle le poste', 'Remercie et montre de l\'intérêt sans en faire trop', 'Formules de politesse et signature', 'Sans faute et court'],
    model: "Objet : Confirmation de l'entretien du 17 septembre, stage contrôle de gestion\n\nBonjour Madame Faure,\n\nJe vous remercie pour votre message. Je vous confirme ma présence à l'entretien du jeudi 17 septembre à 14 h, en visio, pour le stage d'assistant contrôle de gestion.\n\nPouvez-vous m'envoyer le lien de connexion ? Je me réjouis d'échanger avec Madame Marchetti sur la mise en place du contrôle de gestion.\n\nBien cordialement,\nCamille Martin" }],
  cv: 'Échanges professionnels par écrit avec un recruteur' },

{ id: 'c2', s: 8, t: 'Relis ta convention de stage', de: 'ines', min: 15,
  mail: `Bonjour,\n\nVoici le projet de convention. Relisez-le bien avant de signer : je l'ai repris d'un modèle de l'an dernier et j'ai pu laisser passer des erreurs.\n\nDites-moi ce qu'il faut corriger. Je vous renvoie ensuite la bonne version.\n\nInès Faure`,
  cours: [['La convention', "Elle est signée par toi, l'entreprise, l'école, ta tutrice et l'enseignant référent. Pas de signature, pas de stage."], ['La gratification', "Obligatoire au-delà de deux mois de stage. En 2026, le minimum est de 4,50 € par heure de présence. Elle est versée chaque mois."]],
  docs: [{ t: 'Projet de convention', h: ['Rubrique', 'Texte'], r: [['Poste', 'Assistant contrôle de gestion'], ['Dates', 'Du 05/10/2026 au 26/02/2026'], ['Durée hebdomadaire', '35 heures'], ['Gratification', '4,35 € par heure'], ['Tutrice en entreprise', 'À désigner'], ['Enseignant référent', "Nommé par l'école"], ['Missions', 'Coûts, budget, reporting, appui comptable'], ['Présence prévue en octobre', '13 jours de 7 heures']] }],
  steps: [
    { k: 'pick', t: 'Que faut-il corriger ?', o: [['La date de fin', 1], ['La durée hebdomadaire', 0], ['Le montant de la gratification', 1], ['Le nom de la tutrice', 1], ["L'enseignant référent", 0], ['Les missions', 0]], why: "La fin tombe avant le début (2027, pas 2026). 4,35 € était le minimum de 2025. Et la tutrice doit être nommée : c'est Hélène Marchetti." },
    { k: 'calc', t: 'Vérifie ta gratification', f: [['Heures prévues en octobre', 91, 'h', '13 × 7'], ['Gratification minimale d\'octobre', 409.5, '€', '91 × 4,50']] }],
  cv: "Relecture et contrôle d'un document contractuel" },

{ id: 'q1', s: 8, t: "As-tu compris la maison ?", de: 'helene', min: 10,
  mail: `Bonjour,\n\nAvant de rentrer chez toi, un petit test. Rien de méchant : je veux être sûre que tu sais qui fait quoi et comment on gagne notre vie. Sans ça, les chiffres ne te diront rien.\n\nHélène`,
  cours: [['Où chercher', "Le livret d'accueil, ta lettre de mission et ce que chacun t'a dit pendant la visite."]],
  steps: [
    { k: 'pick', t: "Qu'est-ce qui est vrai ?", o: [['Nous torréfions le café nous-mêmes', 1], ['Nous fabriquons aussi les machines', 0], ['Le plus gros volume part chez les hôtels et restaurants', 1], ['La boutique en ligne est notre premier canal', 0], ['Le reporting se prépare après la clôture de Karim', 1]], why: "Les machines sont achetées puis revendues. La boutique en ligne démarre à peine." },
    { k: 'pick', t: 'La consommation de café vert augmente. Vers qui vas-tu en premier ?', o: [['Nadia, à la torréfaction', 1], ['Thomas, au commerce', 0], ['Solène, à la direction', 0], ['Inès, à l\'accueil', 0]], why: "On va d'abord voir la personne qui connaît le terrain. La direction reçoit une explication, pas une question brute." },
    { k: 'calc', t: 'Deux ordres de grandeur', f: [['Part des machines dans le chiffre d\'affaires', 14, '%', '210 000 ÷ 1 500 000'], ['Kilos de café vendus par an', 64500, 'kg', '1 290 000 ÷ 20']] }],
  cv: "Compréhension du modèle économique d'une PME industrielle" },

{ id: 'n1', s: 3, t: 'Ranger les coûts', de: 'helene', min: 25,
  mail: `Bonjour,\n\nTon premier vrai travail. J'ai la liste des coûts de l'activité café, mais personne ne les a jamais triés. Sépare ce qui bouge avec les kilos vendus de ce qui tombe tous les mois quoi qu'il arrive.\n\nSolène me demande : « Si on vend 10 % de plus, on dépense combien de plus ? » Avec ton tri, tu sauras répondre.\n\nHélène`,
  cours: [['Coût variable', "Il suit le volume : deux fois plus de kilos, deux fois plus de café vert."], ['Coût fixe', "Il ne bouge pas à court terme : loyer, encadrement, assurance."], ['Attention', "Fixe ne veut pas dire éternel. Si on doublait le volume, il faudrait un second atelier."]],
  docs: [{ t: "Coûts annuels de l'activité café", h: ['Poste', 'Montant'], r: [['Café vert', '503 100'], ['Sachets et étiquettes', '35 475'], ['Énergie de torréfaction', '22 575'], ["Main-d'œuvre directe, payée selon les kilos", '83 850'], ['Encadrement et administration', '312 000'], ['Loyer et entretien', '96 000'], ['Amortissements', '46 000'], ['Assurances, informatique et divers', '62 000']] }],
  steps: [
    { k: 'pick', t: 'Quels coûts sont variables ?', o: [['Café vert', 1], ['Sachets et étiquettes', 1], ['Énergie de torréfaction', 1], ["Main-d'œuvre directe", 1], ['Loyer et entretien', 0], ['Amortissements', 0], ['Encadrement et administration', 0]], why: "Les quatre premiers suivent les kilos produits. Les autres seraient payés même si l'atelier s'arrêtait un mois." },
    { k: 'calc', t: 'Réponds à Solène', f: [['Total des coûts variables', 645000, '€', '503 100 + 35 475 + 22 575 + 83 850'], ['Total des coûts fixes', 516000, '€', '312 000 + 96 000 + 46 000 + 62 000'], ['Part des coûts variables', 55.6, '%', '645 000 ÷ 1 161 000', .06], ['Coût total si on vend 10 % de plus', 1225500, '€', '645 000 × 1,10 + 516 000']] }],
  apres: { de: 'solene', s: 'Donc +10 % partout ?', m: "Bonjour,\n\nHélène m'a montré votre travail. Si je vends 10 % de plus, mes coûts augmentent de 5,6 % seulement ? Pourquoi pas 10 % ? Et ça me rapporte quoi, au final ?\n\nSolène Vernay" },
  cv: 'Classement des coûts fixes et variables, simulation de volume' },

{ id: 'n2', s: 3, t: 'Des charges sans propriétaire', de: 'helene', min: 30,
  mail: `Bonjour,\n\nLe loyer et l'informatique sont dans un grand sac « divers ». Je veux les répartir entre nos quatre services, avec une règle que tout le monde comprend.\n\nKarim pense aussi qu'une réparation du torréfacteur a été rangée au mauvais endroit. Vérifie avant de m'envoyer le tableau.\n\nHélène`,
  cours: [['Centre de coûts', "Un service dont on suit les dépenses. Une charge commune se répartit avec une clé."], ['Bien choisir la clé', "Elle doit refléter ce qui cause la dépense : les mètres carrés pour un loyer, le nombre de postes pour l'informatique."], ['Le contrôle', "La somme des parts doit toujours redonner le total de départ."]],
  docs: [{ t: 'Services', h: ['Service', 'Surface (m²)', 'Postes informatiques'], r: [['Atelier', '600', '2'], ['Stockage', '200', '1'], ['Bureaux', '150', '8'], ['Espace machines', '50', '1']] },
    { t: 'À répartir', h: ['Charge', 'Montant'], r: [['Loyer et entretien', '96 000'], ['Informatique', '24 000'], ['Réparation du torréfacteur, imputée aux bureaux', '3 800']] }],
  steps: [
    { k: 'calc', t: 'Répartis le loyer', f: [['Coût par mètre carré', 96, '€', '96 000 ÷ 1 000'], ['Atelier', 57600, '€', '600 × 96'], ['Stockage', 19200, '€', '200 × 96'], ['Bureaux', 14400, '€', '150 × 96'], ['Espace machines', 4800, '€', '50 × 96']] },
    { k: 'calc', t: 'Ajoute l\'informatique et corrige l\'erreur', f: [['Coût par poste', 2000, '€', '24 000 ÷ 12'], ['Total des bureaux, une fois la réparation retirée', 30400, '€', '14 400 + 8 × 2 000'], ['Total de l\'atelier, réparation comprise', 65400, '€', '57 600 + 2 × 2 000 + 3 800']] },
    { k: 'pick', t: 'Quelles clés sont défendables ?', o: [["Répartir l'électricité des fours selon les kilos torréfiés", 1], ["Répartir le ménage selon les mètres carrés", 1], ['Répartir le loyer selon le chiffre d\'affaires de chacun', 0], ["Répartir la téléphonie selon le nombre de lignes", 1]], why: "Le chiffre d'affaires ne crée pas de mètres carrés : un service qui vend mieux paierait plus de loyer sans raison." }],
  apres: { de: 'karim', s: 'La réparation', m: "Bien vu pour la réparation du torréfacteur. Le compte était bon, c'est juste le service qui était faux. Du coup, est-ce que le résultat de l'entreprise change ? Et pourquoi ça vaut quand même le coup de corriger ?\n\nKarim" },
  cv: 'Répartition des charges indirectes par centre de coûts' },

{ id: 'n3', s: 6, t: 'Les remises de Thomas', de: 'helene', min: 30,
  mail: `Bonjour,\n\nNotre prix affiché est de 20 € le kilo, mais on encaisse moins. J'aimerais savoir combien nous coûtent les remises, et si elles respectent notre règle : 10 % au maximum à partir de 1 000 kg, 5 % en dessous.\n\nAprès, tu iras en parler à Thomas. De vive voix, avec tes chiffres. Prépare-toi, il a du répondant.\n\nHélène`,
  cours: [['Prix moyen', "Chiffre d'affaires facturé ÷ kilos vendus. Il révèle les remises que la facture cache."], ['Taux de remise', "Remises ÷ chiffre d'affaires au tarif plein."], ['Le poids d\'une remise', "Elle réduit la marge euro pour euro : à 20 € avec 10 € de coût variable, 10 % de remise retirent 20 % de la marge."]],
  docs: [{ t: 'Quatre clients, octobre 2026', h: ['Client', 'Kilos', 'Facturé HT'], r: [['Hôtel Bellerive', '1 200', '23 040'], ['Café des Arts', '300', '6 000'], ['Le Comptoir Lyonnais', '900', '15 300'], ['Brasserie du Parc', '400', '7 600']] }],
  steps: [
    { k: 'calc', t: 'Mesure les remises', f: [["Chiffre d'affaires au tarif plein", 56000, '€', '2 800 × 20'], ['Total des remises', 4060, '€', '56 000 − 51 940'], ['Taux de remise moyen', 7.25, '%', '4 060 ÷ 56 000', .06], ['Prix moyen réel', 18.55, '€/kg', '51 940 ÷ 2 800']] },
    { k: 'pick', t: 'Qui dépasse la règle ?', o: [['Hôtel Bellerive', 0], ['Café des Arts', 0], ['Le Comptoir Lyonnais', 1], ['Brasserie du Parc', 0]], why: "Le Comptoir paie 17 €, soit 15 % de remise pour 900 kg, alors que la règle permet 5 %. Bellerive est à 4 % et la Brasserie à 5 %." },
    { k: 'calc', t: 'Chiffre le dépassement', f: [['Prix minimum autorisé pour Le Comptoir', 19, '€/kg', '20 × 95 %'], ['Manque à gagner du mois', 1800, '€', '900 × (19 − 17)'], ['Marge par kilo sur ce client', 7, '€', '17 − 10']] }],
  cv: 'Analyse des remises commerciales et du prix moyen par client' },

{ id: 'n4', s: 7, t: "Le reporting d'octobre", de: 'helene', min: 35,
  mail: `Bonjour,\n\nKarim a clôturé octobre. À toi le premier reporting : réel contre budget. Solène l'attend demain matin.\n\nJe ne veux pas seulement les écarts. Je veux trois lignes qui disent ce qui se passe.\n\nHélène`,
  cours: [['Lire un écart', "Plus de ventes : favorable. Plus de charges : défavorable. Le signe ne suffit pas, on dit toujours dans quel sens cela joue."], ['Taux de marge', "(chiffre d'affaires − achats consommés) ÷ chiffre d'affaires. S'il baisse, vendre plus peut rapporter moins."]],
  docs: [{ t: 'Octobre 2026', h: ['Poste', 'Budget', 'Réel'], r: [["Chiffre d'affaires", '124 000', '126 500'], ['Achats consommés', '57 000', '60 300'], ['Charges externes', '19 000', '18 200'], ['Personnel', '39 000', '39 000'], ['Autres charges', '6 000', '6 200']] }],
  steps: [
    { k: 'calc', t: 'Construis le tableau', f: [["Écart de chiffre d'affaires", 2500, '€', '126 500 − 124 000'], ['Écart sur achats consommés', 3300, '€', '60 300 − 57 000'], ['Résultat au budget', 3000, '€', '124 000 − 57 000 − 19 000 − 39 000 − 6 000'], ['Résultat réel', 2800, '€', '126 500 − 60 300 − 18 200 − 39 000 − 6 200'], ['Taux de marge au budget', 54, '%', '67 000 ÷ 124 000', .06], ['Taux de marge réel', 52.3, '%', '66 200 ÷ 126 500', .06]] },
    { k: 'write', t: 'Écris le commentaire', to: 'Solène Vernay, avec Hélène en copie', brief: 'Trois à six lignes : ce qui se passe, pourquoi, ce qu\'on surveille.',
      rub: ['Dit que les ventes dépassent le budget mais pas le résultat', 'Relie cela aux achats et à la baisse du taux de marge', 'Chiffres exacts', 'Propose une vérification ou une action', 'Compréhensible par une non-comptable'],
      model: "Octobre : nous vendons plus que prévu, mais nous gagnons un peu moins.\n\nLe chiffre d'affaires dépasse le budget de 2 500 €. En face, les achats dépassent de 3 300 € : notre marge passe de 54 % à 52,3 % des ventes. Le résultat est de 2 800 €, contre 3 000 € prévus.\n\nDeux pistes à vérifier cette semaine : les remises accordées et le prix du café vert. Je vous propose de suivre le prix moyen de vente chaque mois." }],
  cv: 'Reporting mensuel réel contre budget, commenté pour la direction' },

{ id: 'n4b', s: 7, t: 'Le chiffre a changé', de: 'karim', min: 20,
  mail: `Salut,\n\nDésolé, vraiment. J'ai retrouvé deux documents d'octobre après ton envoi : une facture de transport de 1 900 € HT, et un avoir client de 600 € HT.\n\nTon reporting est déjà chez Solène. Il faut refaire le calcul et lui dire. Ça arrive à tout le monde, mais plus on attend, pire c'est.\n\nKarim`,
  cours: [['Corriger un chiffre déjà envoyé', "On prévient vite, on donne l'ancien et le nouveau chiffre, on explique la cause, et on dit ce qu'on change pour que ça n'arrive plus."], ['L\'effet des pièces', "Un avoir réduit les ventes. Une facture oubliée augmente les charges."]],
  steps: [
    { k: 'calc', t: 'Recalcule octobre', f: [["Chiffre d'affaires corrigé", 125900, '€', '126 500 − 600'], ['Charges externes corrigées', 20100, '€', '18 200 + 1 900'], ['Résultat corrigé', 300, '€', '2 800 − 1 900 − 600'], ['Écart de résultat avec le budget', -2700, '€', '300 − 3 000']] },
    { k: 'write', t: 'Préviens Solène', to: 'Solène Vernay', brief: 'Le résultat passe de 2 800 € à 300 €. Annonce-le sans te cacher et sans accuser Karim.',
      rub: ['Annonce la correction dès le début', "Donne l'ancien et le nouveau résultat", 'Explique les deux causes', 'Ne rejette pas la faute sur un collègue', 'Propose une mesure pour éviter que cela se reproduise'],
      model: "Objet : Reporting d'octobre, version corrigée\n\nBonjour,\n\nLe résultat d'octobre que nous vous avons envoyé doit être corrigé : il est de 300 €, et non de 2 800 €.\n\nDeux documents nous sont parvenus après l'envoi : une facture de transport de 1 900 € et un avoir client de 600 €. Le résultat est donc inférieur de 2 700 € au budget.\n\nVous trouverez la version 2 en pièce jointe, elle remplace la première. Pour les prochains mois, nous ferons la liste des factures de transport attendues avant de clôturer.\n\nJe vous prie de nous excuser pour ce changement." }],
  apres: { de: 'solene', s: 'Re : version corrigée', m: "Bonjour,\n\nMerci de me l'avoir dit. Mais hier j'ai annoncé 2 800 € à la banque. Comment puis-je me fier au prochain chiffre ?\n\nSolène Vernay" },
  cv: "Correction d'un reporting diffusé et communication à la direction" },

{ id: 'n5', s: 7, t: "Où va-t-on atterrir ?", de: 'solene', min: 25,
  mail: `Bonjour,\n\nLa banque me demande comment nous allons finir l'année. J'ai dix mois de chiffres et deux mois devant moi. Donnez-moi une prévision que je puisse défendre.\n\nSolène Vernay`,
  cours: [['Atterrissage', "Réel depuis janvier + meilleure prévision des mois restants. On le compare au budget de l'année."], ['Pourquoi ne pas faire une règle de trois', "Elle suppose que tous les mois se ressemblent. Décembre est notre plus gros mois."]],
  docs: [{ t: 'Année 2026', h: ['', "Chiffre d'affaires", 'Résultat avant impôt'], r: [['Réel, janvier à octobre', '1 232 000', '66 000'], ['Prévision de novembre', '128 000', '5 000'], ['Prévision de décembre', '140 000', '11 000'], ["Budget de l'année", '1 480 000', '90 000']] }],
  steps: [
    { k: 'calc', t: 'Calcule l\'atterrissage', f: [["Chiffre d'affaires prévu fin 2026", 1500000, '€', '1 232 000 + 128 000 + 140 000'], ['Écart avec le budget', 20000, '€', '1 500 000 − 1 480 000'], ['Résultat avant impôt prévu', 82000, '€', '66 000 + 5 000 + 11 000'], ['Écart avec le budget', -8000, '€', '82 000 − 90 000'], ['Taux de résultat prévu', 5.5, '%', '82 000 ÷ 1 500 000', .06], ['Prévision par simple règle de trois', 1478400, '€', '1 232 000 ÷ 10 × 12']] },
    { k: 'pick', t: 'Que dire à la banque ?', o: [["Les ventes dépasseront le budget d'environ 20 000 €", 1], ['Le résultat sera un peu en dessous du budget', 1], ['La prévision est certaine', 0], ["Décembre pèse lourd : c'est le principal risque", 1]], why: "Une prévision se donne avec son risque. Ici, 11 000 € de résultat dépendent d'un seul mois." }],
  apres: { de: 'thomas', s: 'Décembre, je le sens bien', m: "Hé, j'ai vu ta prévision de 140 000 € pour décembre. Moi je serais à 155 000 €, je le sens bien ! Tu peux changer ton chiffre avant que Solène l'envoie à la banque ?\n\nThomas" },
  cv: "Prévision d'atterrissage annuel et comparaison au budget" },

{ id: 'r1', s: 8, t: "Ton rapport d'étonnement", de: 'helene', min: 20,
  mail: `Bonjour,\n\nTu as une semaine de recul et un regard neuf, profites-en : dans un mois, tu trouveras tout normal.\n\nÉcris-moi ce qui t'a étonné, en bien ou en mal, et ce que tu changerais. Dis-le franchement, avec tact.\n\nHélène`,
  cours: [["Rapport d'étonnement", "Un exercice classique en début de stage. On observe un fait, on dit pourquoi il surprend, on propose une idée ou une question. On ne juge pas les personnes."]],
  steps: [{ k: 'write', t: "Écris ton rapport d'étonnement", to: 'Hélène Marchetti', brief: 'Deux ou trois étonnements, tirés de la visite, du livret ou de tes premiers travaux. 100 à 200 mots.', long: 1,
    rub: ['Au moins deux étonnements précis', "S'appuie sur des faits vus dans l'entreprise", 'Au moins un point positif', 'Au moins une idée ou une question', 'Franc, sans juger les personnes'],
    model: "Trois choses m'ont étonné cette semaine.\n\nD'abord, la perte à la torréfaction : il faut 1,20 kg de café vert pour en vendre 1 kg. Je n'imaginais pas qu'un sac humide pouvait se voir dans le résultat. Nadia l'explique très bien. Est-ce que quelqu'un mesure cette perte lot par lot ?\n\nEnsuite, les remises. Thomas les accorde au téléphone et la finance les découvre sur la facture. Un petit tableau partagé suffirait peut-être.\n\nEnfin, en bien : tout le monde a pris le temps de m'expliquer son métier, même en pleine production. C'est précieux pour quelqu'un qui doit comprendre les chiffres." }],
  cv: "Rapport d'étonnement : observation et propositions" },

RAPPORT('r10', "octobre", [['Tri des coûts', '645 000 € variables, 516 000 € fixes'], ['Répartition des charges', "65 400 € pour l'atelier"], ['Remises', '4 060 €, dont 1 800 € hors règle']]),
RAPPORT('r11', 'novembre', [['Reporting d\'octobre', '2 800 € puis 300 € après correction'], ['Balance âgée', '75,5 % des créances suivies étaient échues'], ["Prévision d'atterrissage", '1 500 000 € de ventes, 82 000 € de résultat avant impôt']]),
RAPPORT('r12', 'décembre', [['Coût de revient', '10 € variable, 18 € complet, 20 € de prix'], ['Commande spéciale', '15 000 € de gain, prix plancher 12 €'], ['Budget et trésorerie', '−27 900 € fin mars si rien ne change']]),
RAPPORT('r01', 'janvier', [['Soldes de gestion', 'EBE de 138 000 €, 9,2 % des ventes'], ['Résultat net 2026', '65 750 €'], ['Question de Solène', 'un bénéfice n\'est pas de l\'argent disponible']]),

{ id: 'rf', s: 8, t: 'Ton rapport de stage', de: 'helene', min: 60,
  mail: `Bonjour,\n\nC'est le moment d'assembler ce que tu as fait. Une version courte me suffit : elle te servira de base pour la soutenance de vendredi.\n\nRaconte moins, démontre plus. Choisis deux analyses et va au bout.\n\nHélène`,
  cours: [['Le plan', "L'entreprise et son enjeu. Ta mission. Deux analyses menées de bout en bout : question, méthode, résultat, décision. Ce que tu as appris, avec une erreur. Ton projet."], ['Confidentialité', "Dans un vrai stage, on fait valider les chiffres cités par sa tutrice."]],
  steps: [{ k: 'write', t: 'Rédige ton rapport', to: 'Hélène Marchetti et ton enseignant référent', brief: '350 à 700 mots. Relis tes rapports mensuels dans Dossiers avant de commencer.', long: 1,
    rub: ["Présente l'entreprise et son enjeu en quelques lignes", 'Développe deux analyses avec méthode, chiffres et décision', 'Chiffres exacts', 'Revient sur une erreur et ce qu\'elle a appris', 'Relie le stage au projet professionnel', 'Structure claire'],
    model: "1. L'entreprise. Brûlerie Vernay, 14 salariés, torréfie du café à Villeurbanne et réalise 1,5 million d'euros de ventes. Son enjeu : savoir plus vite où elle gagne de l'argent.\n\n2. Première analyse, la commande à 15 €. La directrice voulait refuser, car le coût complet est de 18 €. J'ai séparé les coûts qui changeaient (10,80 € par kilo et 6 000 € d'outillage) de ceux qui étaient déjà payés. Le gain était de 15 000 €, avec un prix plancher de 12 €. Ma recommandation : accepter, une seule fois.\n\n3. Seconde analyse, janvier. Les ventes dépassaient le budget de 1 940 €. Derrière, un volume en hausse (+6 180 €) cachait un prix en baisse (−4 240 €). J'ai interrogé le commerce et l'atelier avant de conclure.\n\n4. Mon erreur. J'ai envoyé un reporting avant d'avoir vérifié les factures attendues. Le résultat est passé de 2 800 € à 300 €. Depuis, je fais une liste de contrôle avant chaque envoi.\n\n5. La suite. Ce stage confirme mon projet : débuter en contrôle de gestion, près du terrain." }],
  cv: "Rédaction d'un rapport de stage structuré" }
);

/* Retouches des missions existantes pour coller à l'histoire */
{ const f = id => MISSIONS.find(m => m.id === id);
  f('m1').mail = f('m1').mail.replace('Bonjour et bienvenue !\n\nOn commence par du concret : six documents sont arrivés ce matin.', "Bonjour,\n\nAujourd'hui, tu passes la journée côté compta. Tu ne deviendras pas comptable, mais tes analyses partiront de ces écritures : il faut savoir comment elles naissent. Six documents sont arrivés ce matin.");
  f('m1').t = "Une journée dans la peau de Karim";
  f('m7').mail = f('m7').mail.replace("On change de casquette : à partir d'aujourd'hui tu fais aussi du contrôle de gestion.\n\n", "On entre dans le cœur de ta mission.\n\n");
  f('m11').mail = f('m11').mail.replace('de ta première semaine', "d'octobre");
  f('m16').apres = null; }
SEMAINES.push({ d: 'Vie de stage et écrits' });

/* Les journées. o : facultatif. */
const mail = (id, de, s, m) => ({ k: 'mail', id, de, s, m }), doc = (id, o) => ({ k: 'doc', id, ...o }), mi = (id, o) => ({ k: 'm', id, o }), ap = (id, o) => ({ k: 'ap', id, o });
const JOURS = [
  { p: 'Candidature', d: 'Lundi 14 septembre 2026', t: 'Une réponse, enfin', i: [
    mail('x1', 'ines', 'Votre candidature au stage de contrôle de gestion', `Bonjour,\n\nNous avons bien reçu votre candidature pour le stage d'assistant contrôle de gestion, et votre profil a retenu notre attention.\n\nNous serions heureux d'échanger avec vous. Hélène Marchetti, notre responsable administrative et financière, vous propose un entretien en visio le jeudi 17 septembre à 14 h.\n\nVous trouverez l'offre complète dans votre espace. Relisez-la : les questions porteront dessus.\n\nBien cordialement,\nInès Faure\nRessources humaines, Brûlerie Vernay`), doc('offre'), mi('c1', 1)], fin: "Le rendez-vous est pris. Il te reste trois jours pour te préparer." },
  { p: 'Candidature', d: 'Jeudi 17 septembre 2026', t: "Le jour de l'entretien", i: [doc('prepa'), ap('entretien')], fin: "L'entretien est terminé. Hélène a promis une réponse demain." },
  { p: 'Candidature', d: 'Vendredi 18 septembre 2026', t: 'La réponse', i: [
    mail('x2', 'ines', 'Bienvenue chez Brûlerie Vernay !', S => `Bonjour,\n\nJ'ai le plaisir de vous annoncer que votre candidature est retenue. Hélène a apprécié votre échange et vous attend le lundi 5 octobre à 9 h.${S.ap.entretien?.avis ? `\n\nElle m'a laissé ce mot pour vous : « ${S.ap.entretien.avis} »` : ''}\n\nPour que tout soit prêt, il nous faut une convention signée. Je vous envoie le projet tout de suite.\n\nÀ très vite,\nInès Faure`), mi('c2')], fin: "La convention corrigée est signée par l'école, l'entreprise et toi. C'est officiel." },
  { p: 'Candidature', d: 'Vendredi 2 octobre 2026', t: 'Dernier jour avant le départ', i: [
    mail('x3', 'ines', 'Lundi, 9 h : les infos pratiques', `Bonjour,\n\nPlus que trois jours ! Voici l'essentiel pour lundi :\n\nRendez-vous à 9 h à l'accueil. Demandez-moi, je vous remettrai votre badge.\nPrévoyez des chaussures fermées, nous passerons par l'atelier.\nApportez une pièce d'identité et votre exemplaire de la convention.\nLe midi, l'équipe déjeune souvent ensemble en salle de pause.\n\nJe vous joins le livret d'accueil. Lisez-le ce week-end, il vous fera gagner du temps.\n\nBon week-end,\nInès`), doc('livret')], fin: 'Le réveil est réglé. Lundi, tu commences.' },
  { p: 'Octobre : comprendre', d: 'Lundi 5 octobre 2026', t: 'Premier jour', i: [
    mail('x4', 'helene', 'Bienvenue dans l\'équipe', `Bonjour et bienvenue !\n\nInstalle-toi tranquillement. Ton bureau est à côté de celui de Karim, ton ordinateur est prêt.\n\nCe matin, Inès te fait faire le tour : va saluer chacun, pose des questions. Cet après-midi, tu lis ta lettre de mission et on fait un petit point avant ce soir.\n\nNe cherche pas à tout retenir. On se tutoie, au fait.\n\nHélène`), { k: 'visite', id: 'visite' }, doc('charte'), doc('mission'), mi('q1')], fin: "Première journée terminée. Tu as un badge, un bureau et beaucoup de prénoms à retenir." },
  { p: 'Octobre : comprendre', d: 'Mardi 6 octobre 2026', t: "Suivre l'argent", i: [doc('flux'), mi('n1'), ap('cafe', 1)], fin: "Tu sais maintenant ce qui bouge quand on vend un kilo de plus." },
  { p: 'Octobre : comprendre', d: 'Mercredi 7 octobre 2026', t: 'Une journée côté compta', i: [mi('m1'), mi('m2', 1)], fin: 'Karim te paie un café. Bon signe.' },
  { p: 'Octobre : comprendre', d: 'Vendredi 9 octobre 2026', t: 'Fin de la première semaine', i: [mi('r1'), ap('point1')], fin: "Une semaine déjà. La suivante, tu es à l'école." },
  { p: 'Octobre : comprendre', d: 'Mardi 20 octobre 2026', t: 'Le grand sac « divers »', i: [mi('n2')], fin: 'Le tableau circule dans les services. Thomas trouve que les bureaux coûtent cher.' },
  { p: 'Octobre : comprendre', d: 'Vendredi 30 octobre 2026', t: 'Parler des remises', i: [mi('n3'), ap('thomas'), mi('r10')], fin: "Fin du premier mois. Ta gratification arrive sur ton compte." },
  { p: 'Novembre : mesurer', d: 'Mardi 10 novembre 2026', t: 'La clôture du mois', i: [mi('m3', 1), mi('m4', 1), mi('m5')], fin: "Les relances sont parties. On verra qui paie." },
  { p: 'Novembre : mesurer', d: 'Mardi 17 novembre 2026', t: 'Ton premier reporting', i: [mi('n4'), mi('n4b'), mi('m6', 1)], fin: "Tu as envoyé une version 2 à la direction. Tu ne l'oublieras pas." },
  { p: 'Novembre : mesurer', d: 'Vendredi 27 novembre 2026', t: 'La banque veut savoir', i: [mi('n5'), mi('r11')], fin: 'Solène a transmis ta prévision à la banque.' },
  { p: 'Décembre : prévoir', d: 'Mardi 1er décembre 2026', t: 'Le vrai coût', i: [mi('m7')], fin: "Le chiffre de 18 € fait le tour de la maison. Il va resservir." },
  { p: 'Décembre : prévoir', d: 'Jeudi 3 décembre 2026', t: 'Une décision à prendre ce soir', i: [mi('m8')], fin: 'Solène a décidé en dix minutes, avec ta note sous les yeux.' },
  { p: 'Décembre : prévoir', d: 'Mardi 15 décembre 2026', t: 'Le budget 2027', i: [mi('m9'), mi('m10')], fin: "Le budget est prêt, et tout le monde parle de l'ensacheuse." },
  { p: 'Décembre : prévoir', d: 'Vendredi 18 décembre 2026', t: 'À mi-chemin', i: [mi('r12'), ap('mi')], fin: 'La brûlerie ferme pour les fêtes. Tu repars avec un sachet de Signature.' },
  { p: 'Janvier et février : expliquer', d: 'Mardi 12 janvier 2027', t: "On ferme l'année", i: [mi('m11', 1), mi('m12')], fin: 'Le résultat 2026 est connu : 65 750 €.' },
  { p: 'Janvier et février : expliquer', d: 'Vendredi 29 janvier 2027', t: 'Fin de mois', i: [mi('r01')], fin: 'Lundi, les premiers chiffres de 2027 tombent.' },
  { p: 'Janvier et février : expliquer', d: 'Mercredi 3 février 2027', t: 'Mener l\'enquête', i: [mi('m13'), ap('nadia')], fin: "Tu tiens l'explication, et Nadia te fait confiance." },
  { p: 'Janvier et février : expliquer', d: 'Mardi 9 février 2027', t: 'Fermer ou garder ?', i: [mi('m14')], fin: 'La boutique en ligne a un sursis.' },
  { p: 'Janvier et février : expliquer', d: 'Lundi 15 février 2027', t: 'Le tableau de bord', i: [mi('m15')], fin: "Quatre indicateurs, une page. Hélène l'a imprimée." },
  { p: 'Janvier et février : expliquer', d: 'Jeudi 18 février 2027', t: 'Devant le comité', i: [mi('m16'), ap('comite')], fin: "Tu as parlé devant la direction. Et ils ont pris des décisions." },
  { p: 'Janvier et février : expliquer', d: 'Mercredi 24 février 2027', t: 'Écrire le rapport', i: [mi('rf')], fin: 'Le rapport est rendu. Vendredi, tu le défends.' },
  { p: 'Janvier et février : expliquer', d: 'Vendredi 26 février 2027', t: 'Dernier jour', i: [ap('soutenance'),
    mail('x5', 'helene', 'Merci, et ta fiche d\'évaluation', S => `Bonjour,\n\nVoilà, c'est fini. En cinq mois, tu as trié nos coûts, corrigé un reporting devant la direction, monté un budget et enquêté sur nos écarts.${S.ap.soutenance?.avis ? `\n\nDe ta soutenance, je retiens ceci : ${S.ap.soutenance.avis}` : ''}\n\nTa fiche d'évaluation est dans ton bilan. Lis surtout la partie « à travailler » : c'est elle qui te servira dans ton prochain entretien, le vrai.\n\nPense à rendre ton badge à Inès. Et passe nous voir, le café est gratuit.\n\nHélène`)], fin: 'Stage terminé.' }
];
