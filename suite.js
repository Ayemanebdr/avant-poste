// Suite de l'histoire : contacts extérieurs, téléphone, imprévus, réunions, fichiers Excel, enquêtes. Tout est fictif.
Object.assign(GENS, {
  banque: { n: 'Étienne Roche', r: 'Conseiller entreprises, Banque des Canuts', c: '#33475b', skin: '#f0c9a8', hair: '#8b8f96', h: 'court', v: 'rounded', ext: 1, p: "courtois, prudent, parle de garanties et de prévisions, vouvoie" },
  altura: { n: 'Marta Lopes', r: 'Service clients, Altura Import (café vert)', c: '#2f7d4f', skin: '#c98d62', hair: '#1c1210', h: 'boucle', v: 'airy', ext: 1, p: "aimable mais défend sa facture au début, reconnaît l'erreur quand on lui cite une commande précise, vouvoie" },
  toreo: { n: 'Paolo Ricci', r: 'Commercial, Toreo Machines', c: '#b0561c', skin: '#e3b086', hair: '#2b1b12', h: 'court', v: 'rounded', ext: 1, p: "vendeur enthousiaste, minimise les coûts cachés sauf si on les demande clairement, vouvoie" },
  comptoir: { n: 'Julien Morel', r: 'Gérant, Le Comptoir Lyonnais (client)', c: '#6a4c93', skin: '#f2cdb0', hair: '#5a3420', h: 'court', v: 'rounded', ext: 1, p: "débordé, sympathique, promet de payer mais évite de donner une date précise, vouvoie" },
  ecole: { n: 'Claire Dumas', r: 'Enseignante référente, ton école', c: '#b8860b', skin: '#8f5b3a', hair: '#1a1210', h: 'chignon', v: 'glassy', ext: 1, p: "bienveillante et exigeante, pense au rapport et à la soutenance, vouvoie" },
  recruteur: { n: 'Marc Delorme', r: 'Recruteur, entraînement à tes vrais entretiens', c: '#444b59', skin: '#ecc3a0', hair: '#3a2a20', h: 'court', v: 'rounded', ext: 1, cache: 1, p: "professionnel, attentif, exigeant sur les exemples, vouvoie" }
});

/* Informations que seul un collègue ou un partenaire détient. re : ce qui prouve qu'elle a été donnée. */
const INFOS = {
  heures: { g: 'nadia', m: 'i1', t: "Temps gagné à l'ensachage", x: '45 heures de main-d\'œuvre par mois, à 26 € de l\'heure', re: /45\s*(h|heures)/i, d: "Demande à Nadia combien d'heures la machine ferait gagner." },
  entretien_m: { g: 'toreo', m: 'i1', t: "Coût d'entretien de la machine", x: '1 200 € par an, à partir de la première année', re: /1[\s.\u00a0\u202f]?200/, d: 'Demande au vendeur, Toreo Machines, le coût du contrat d\'entretien.' },
  credit: { g: 'banque', m: 'i1', t: 'Offre de crédit', x: '30 000 € sur 5 ans à 4 %, mensualité de 552,50 €', re: /552/, d: 'Demande à la banque les conditions pour emprunter 30 000 €.' },
  commande: { g: 'karim', m: 'i2', t: 'Prix convenu avec Altura', x: 'commande CF-218 : 2 000 kg à 6,50 €, prix ferme jusqu\'au 31 mars', re: /CF-?\s?218/i, d: 'Demande à Karim ce qui avait été commandé.' },
  supplement: { g: 'altura', m: 'i2', t: 'Explication du fournisseur', x: 'supplément transport de 0,30 €/kg ajouté sans accord ; avoir possible si on cite la commande par écrit', re: /0,30|0\.30|30 centimes|trente centimes/i, d: 'Demande à Altura pourquoi le prix a changé.' }
};

const REPERTOIRE = ['ines', 'helene', 'karim', 'thomas', 'nadia', 'solene', 'banque', 'altura', 'toreo', 'comptoir', 'ecole'];

/* Imprévus : une situation, des choix, une conséquence réaliste. n : note du réflexe. */
const IMPREVUS = {
  metro: { de: 'ines', canal: 'situation', t: 'Le métro est arrêté', m: "8 h 25. Le métro est bloqué depuis dix minutes et l'annonce parle d'une demi-heure d'attente. Tu devais être au bureau à 9 h.",
    c: [['Attendre de voir, ça va peut-être repartir', 30, "Tu arrives à 9 h 40. Personne ne crie, mais Karim t'avait attendu pour la clôture. « Un message, la prochaine fois ? »"], ['Prévenir Inès et Hélène tout de suite, avec une heure d\'arrivée estimée', 100, "Inès répond en deux minutes : « Merci, je préviens Karim. » Tu arrives à 9 h 40, il a commencé par autre chose."], ['Rentrer chez toi et travailler de là sans rien dire', 0, "Hélène t'appelle à 10 h : personne ne savait où tu étais. Elle te rappelle la règle du livret d'accueil."]],
    l: "Un retard se pardonne, un silence beaucoup moins. On prévient avant l'heure, avec une estimation." },
  rib: { de: 'karim', canal: 'tel', num: 'Numéro inconnu', voix: 'rounded', t: 'Un appel étrange', m: "Bonjour, service comptable d'Altura Import. Nous avons changé de banque ce matin. Je vous envoie notre nouveau RIB, il faudrait payer la facture de 4 431 euros avant midi, sinon la prochaine livraison sera bloquée. Vous pouvez vous en occuper ?",
    c: [['Noter le nouveau RIB et le transmettre à Karim pour paiement', 0, "Karim pâlit : « On a failli virer 4 431 € à un escroc. » Il t'explique la fraude au faux fournisseur. Rien n'est parti, mais c'était juste."], ['Refuser poliment, raccrocher et rappeler Altura au numéro déjà connu', 100, "Marta Lopes, chez Altura, est formelle : ils n'ont pas changé de banque. Karim prévient toute l'équipe et te remercie."], ["Demander à la personne d'envoyer un mail officiel", 40, "Le mail arrive, avec un très beau logo. Karim repère l'adresse bizarre à temps. Un mail ne prouve rien : il fallait rappeler un numéro déjà connu."]],
    l: "Changement de RIB + urgence = alerte. On rappelle toujours le fournisseur au numéro qu'on a déjà, et on prévient la compta." },
  deux: { de: 'solene', canal: 'mail', t: 'Deux urgences en même temps', m: "Solène : « Il me faut le chiffre d'affaires cumulé à fin octobre pour la banque, dans une heure. »\n\nAu même moment, Karim : « Tu peux m'aider sur les relances clients ? J'aimerais finir aujourd'hui. »\n\nTu as aussi ton reporting à relire pour ce soir.",
    c: [["Faire les trois en parallèle, en allant vite", 30, "Le chiffre part à l'heure, mais avec une faute de frappe. Il faut le corriger devant la banque."], ["Répondre d'abord à Solène, dire à Karim que tu le rejoins à 15 h, garder la relecture pour 17 h", 100, "Solène a son chiffre en 40 minutes. Karim te répond : « 15 h, parfait. » Tu relis ton reporting au calme."], ['Aider Karim, il a demandé gentiment', 20, "Solène appelle Hélène au bout d'une heure. Hélène te fait le chiffre en vitesse et te demande comment tu choisis tes priorités."], ['Demander à Hélène de trancher', 60, "Hélène tranche en dix secondes : Solène d'abord. C'était une bonne idée de demander, mais tu pouvais proposer un ordre toi-même."]],
    l: "On classe selon l'échéance et l'enjeu, puis on prévient chacun de l'heure à laquelle il sera servi." },
  absent: { de: 'nadia', canal: 'situation', t: 'Il manque une donnée', m: "Tu termines une analyse pour Solène, à rendre dans deux heures. Il te manque les kilos perdus la semaine dernière. Nadia est en formation toute la journée.",
    c: [['Mettre un chiffre plausible sans le signaler', 0, "Nadia voit le tableau le lendemain : « D'où sort ce chiffre ? » Tu dois expliquer que tu l'as inventé. C'est le genre de chose qu'on n'oublie pas."], ["Chercher dans l'atelier qui tient le relevé, et sinon livrer une estimation clairement signalée", 100, "Un opérateur te montre le cahier de production : tout y est. Tu cites ta source dans le tableau."], ['Attendre le retour de Nadia et rendre en retard', 30, "Solène a décidé sans ton analyse. Elle aurait préféré une estimation signalée comme telle."]],
    l: "Une estimation est acceptable si elle est écrite noir sur blanc comme telle, avec sa méthode." },
  avance: { de: 'helene', canal: 'tel', t: 'La réunion est avancée', m: "C'est Hélène. La réunion budget passe à 11 heures au lieu de 14 heures, Solène prend un train. Tu en es où ?",
    c: [["« C'est prêt », alors qu'il reste un tableau à vérifier", 10, "En réunion, Thomas trouve l'erreur du tableau. Hélène te demande après coup pourquoi tu ne l'avais pas dit."], ["« Les ventes et la production sont vérifiées. La trésorerie, non : je la relis d'ici 10 h 45 ou je la présente comme provisoire. »", 100, "« Parfait, je préfère savoir. » À 10 h 45, c'est relu."], ["« Ce n'est pas possible, il me faut jusqu'à 14 h. »", 35, "Hélène présente elle-même ce qui existe. Tu aurais pu lui dire ce qui était déjà utilisable."]],
    l: "Dire où on en est vraiment : ce qui est sûr, ce qui ne l'est pas, et ce que tu peux faire d'ici là." },
  salaires: { de: 'thomas', canal: 'mail', t: 'Une question gênante', m: "Salut,\n\nEntre nous : tu as vu passer la paie, non ? L'équipe de Nadia gagne combien ? Je prépare ma demande d'augmentation, ça m'aiderait. Ça reste entre nous, évidemment.\n\nThomas",
    c: [['Lui donner une fourchette, sans citer de nom', 0, "Dans une équipe de cinq personnes, une fourchette suffit. Nadia l'apprend, Hélène aussi. Tu as un entretien désagréable sur la confidentialité."], ["Refuser simplement et l'orienter vers Inès ou Solène pour sa demande", 100, "« Ok, tu as raison, j'aurais dû demander à Inès. » L'affaire s'arrête là."], ['Ne pas répondre', 45, "Thomas te relance à la machine à café, devant tout le monde. Un refus clair par écrit aurait été plus simple."]],
    l: "Les salaires sont confidentiels. Un refus court et poli suffit, sans leçon de morale." },
  erreur: { de: 'helene', canal: 'situation', t: 'Tu viens de voir ton erreur', m: "17 h 10. Le tableau de bord est parti à 16 h. En rangeant tes fichiers, tu vois que le délai de paiement des clients a été calculé sur le chiffre d'affaires hors taxes au lieu du TTC. Personne ne l'a remarqué.",
    c: [['Attendre de voir si quelqu\'un le remarque', 0, "Solène cite le mauvais délai devant la banque deux jours plus tard. Hélène remonte jusqu'à ton fichier."], ["Écrire tout de suite à Hélène : l'erreur, le bon chiffre, la version corrigée jointe", 100, "« Merci de l'avoir dit vite. J'envoie la v2 à Solène. » Vingt minutes plus tard, c'est oublié."], ['Remplacer le fichier discrètement sur le serveur', 15, "Solène a imprimé l'ancien, Hélène ouvre le nouveau. Deux chiffres différents en réunion, et personne ne comprend."]],
    l: "Une erreur signalée tout de suite coûte dix minutes. Une erreur cachée coûte la confiance." }
};

/* Appels et réunions supplémentaires */
Object.assign(APPELS, {
  budget: { de: 'helene', avec: ['helene', 'thomas', 'nadia'], t: 'Réunion budget', ou: 'Salle de réunion', n: 4, crit: ['Présente le budget clairement', 'Tient compte des arguments de chacun', 'Chiffres exacts à l\'appui', 'Propose un arbitrage applicable'],
    j: "Réunion d'arbitrage du budget 2027. Le stagiaire présente. Désaccords : Thomas trouve la hausse de prix de 3 % (20,60 €) dangereuse et voudrait plus de remises ; Nadia veut un stock de 20 % des ventes du mois suivant et l'ensacheuse dès février ; Hélène s'inquiète de la trésorerie (−27 900 € fin mars, 15 000 € de découvert autorisé). Chacun défend son point de vue et réagit aux autres. Le stagiaire doit apporter des chiffres et proposer un compromis." },
  ecole: { de: 'ecole', avec: ['ecole', 'helene'], t: "Visite de ton enseignante référente", ou: 'Visio', n: 3, crit: ['Explique ses missions simplement', 'Fait le lien avec la formation', 'Présente un sujet de rapport'],
    j: "Visite de suivi de stage. Claire Dumas vérifie que les missions correspondent à la formation, demande un exemple d'analyse, et surtout quel fil conducteur il choisit pour son rapport. Hélène complète brièvement avec un point fort et un axe de progrès." },
  coach: { de: 'recruteur', t: 'Entretien blanc sur une vraie offre', ou: 'Visio', n: 6, hors: 1, crit: ['Présentation et motivation pour cette offre', 'Compétences techniques demandées', 'Exemples concrets avec résultat', "Connaissance de l'entreprise et du poste", 'Clarté et professionnalisme'], j: '' }
});
APPELS.comite.avec = ['solene', 'helene', 'thomas'];
APPELS.comite.j += " Thomas défend ses remises, Hélène vérifie les chiffres. Solène mène la réunion.";
APPELS.soutenance.avec = ['helene', 'solene'];
APPELS.soutenance.j += " Solène pose les questions simples d'une dirigeante, Hélène les questions techniques.";

/* Nouvelles missions */
MISSIONS.push(
{ id: 'e1', s: 7, t: "L'export en désordre", de: 'helene', min: 45,
  mail: `Bonjour,\n\nVoici l'export des ventes de café d'octobre, tel que le logiciel le crache. Il est sale : des doublons, des montants en texte, des noms mal saisis. Personne ne peut l'exploiter en l'état.\n\nNettoie-le, et dis-moi ce que pèse chaque canal. Tu me rends le fichier Excel, pas seulement les réponses : je veux pouvoir vérifier comment tu as fait.\n\nHélène`,
  cours: [['Doublons', 'Onglet Données, Supprimer les doublons, en se basant sur le numéro de facture.'], ['Texte en nombre', "Rechercher et remplacer le signe € et les espaces, puis convertir. CNUM fonctionne aussi. Un nombre s'aligne à droite, un texte à gauche."], ['Retrouver le canal', '=RECHERCHEV(C2;Clients!$A$2:$C$11;3;FAUX)'], ['Totaliser', 'Tableau croisé dynamique, ou =SOMME.SI(plage du canal;"Épiceries";plage des montants)']],
  steps: [{ k: 'xls', t: 'Travaille dans Excel, puis rends ton fichier', f: '2026-10_ventes_export', nb: 3, r: [
    ['Lignes en double supprimées', 'B4', 3, 'lignes', 'Trois numéros de facture apparaissaient deux fois'], ["Chiffre d'affaires HT total", 'B5', 109000, '€', 'Une fois les montants en texte convertis'], ['Kilos vendus', 'B6', 5710, 'kg', 'Sans les doublons'], ['Prix moyen au kilo', 'B7', 19.09, '€/kg', '109 000 ÷ 5 710'], ['CA Hôtels et restaurants', 'B8', 72540, '€', 'Codes C001 à C006'], ['CA Épiceries', 'B9', 29136, '€', 'Codes C007 à C009'], ['CA En ligne', 'B10', 7324, '€', 'Code C010'], ['Part des hôtels et restaurants', 'B11', 66.6, '%', '72 540 ÷ 109 000', .06]] }],
  cv: "Nettoyage et analyse d'un export de ventes sous Excel (doublons, RECHERCHEV, tableau croisé)" },

{ id: 'e2', s: 3, t: 'Qui dépense quoi ?', de: 'karim', min: 40,
  mail: `Salut,\n\nVoilà toutes les dépenses codées par service depuis janvier. Hélène veut savoir qui dépasse son budget.\n\nPetit piège : j'ai saisi quelques codes un peu vite, avec une espace en trop. Excel ne te dira rien, il les oubliera, c'est tout. Alors contrôle toujours ton total.\n\nKarim`,
  cours: [['SOMME.SI.ENS', '=SOMME.SI.ENS(montants;services;"ATE";natures;"Énergie") additionne selon plusieurs critères.'], ['Nettoyer un code', '=SUPPRESPACE(B2) enlève les espaces inutiles.'], ['Le réflexe', "Compare toujours la somme de tes résultats au total des données. S'il y a un écart, une ligne t'échappe."]],
  steps: [{ k: 'xls', t: 'Construis le suivi, puis rends ton fichier', f: '2026-10_depenses_services', nb: 4, r: [
    ['Réel Atelier', 'B4', 87740, '€', 'Codes nettoyés compris'], ['Réel Stockage', 'B5', 30210, '€', ''], ['Réel Bureaux', 'B6', 45380, '€', ''], ['Réel Espace machines', 'B7', 9270, '€', ''], ['Écart total avec le budget', 'B8', 4600, '€', '172 600 − 168 000'], ["Dépassement de l'atelier", 'B9', 7, '%', '5 740 ÷ 82 000', .06], ["Énergie de l'atelier", 'B10', 24800, '€', 'Deux critères : service et nature']] }],
  apres: { de: 'nadia', s: 'On me dit que je dépasse', m: "Coucou,\n\nIl paraît que l'atelier est en rouge dans ton tableau, +7 %. On a aussi torréfié plus de café que prévu cette année, tu l'as dit quelque part ? Parce que là, j'ai l'air de jeter l'argent par la fenêtre.\n\nNadia" },
  cv: 'Suivi budgétaire par service sous Excel (SOMME.SI.ENS, contrôle de cohérence)' },

{ id: 'e3', s: 4, t: 'Un modèle qui se recalcule', de: 'helene', min: 45,
  mail: `Bonjour,\n\nTon plan de trésorerie est juste, mais il est figé. Dès que Solène me demandera « et si les clients payaient plus vite ? », il faudra tout refaire.\n\nTransforme-le en modèle Excel : les hypothèses d'un côté, les calculs de l'autre, et aucune valeur tapée dans les calculs. Je vais ouvrir tes formules.\n\nHélène`,
  cours: [['Séparer', 'Un onglet pour les hypothèses, un pour les calculs. On ne change que le premier.'], ['Bloquer une cellule', '$B$2 ne bouge pas quand on recopie la formule. La touche F4 ajoute les $.'], ['Encaissements de février', '= part × ventes de février + (1 − part) × ventes de janvier']],
  steps: [{ k: 'xls', t: 'Construis le modèle, puis rends ton fichier', f: '2027-T1_tresorerie', plan: ['B3', 'C3', 'D3', 'B5', 'C5', 'D5'], r: [
    ['Trésorerie fin janvier', 'B4', 8480, '€', '22 000 + 121 480 − 135 000'], ['Trésorerie fin février', 'B5', -26100, '€', ''], ['Trésorerie fin mars', 'B6', -27900, '€', ''], ['Fin mars si 50 % paient le mois même', 'B7', -15300, '€', '12 600 € de mieux, soit 10 % des ventes de mars'], ['Dépassement du découvert, à 50 %', 'B8', 300, '€', '15 300 − 15 000']] }],
  cv: 'Modèle de trésorerie dynamique sous Excel, avec simulation de scénarios' },

{ id: 'e4', s: 6, t: "Les écarts client par client", de: 'helene', min: 45,
  mail: `Bonjour,\n\nTon analyse de janvier dit que le prix nous a coûté 4 240 €. Très bien. Mais à cause de qui ?\n\nRefais le calcul client par client dans Excel. Attention, les deux listes ne correspondent pas tout à fait : on a perdu un client et gagné un autre. Je n'ai plus besoin de te tenir la main, je te laisse organiser ton fichier.\n\nHélène`,
  cours: [['Client absent d\'une liste', '=SIERREUR(RECHERCHEV(...);0) renvoie 0 au lieu d\'une erreur.'], ['Contrôle', "La somme des effets prix et volume redonne toujours l'écart total."]],
  steps: [{ k: 'xls', t: 'Mène l\'analyse, puis rends ton fichier', f: '2027-01_ecarts_clients', nb: 3, r: [
    ['Effet prix total', 'B4', -4240, '€', 'Le même que dans ton analyse globale'], ['Effet volume total', 'B5', 6180, '€', ''], ['Client le plus défavorable en prix', 'B6', 'comptoir', '', 'Le Comptoir Lyonnais, facturé 17 €'], ['Son effet prix', 'B7', -1800, '€', '(17,00 − 20,60) × 500'], ['Effet volume du nouveau client', 'B8', 7210, '€', '350 × 20,60, Hôtel des Quais'], ['Effet volume du client perdu', 'B9', -6180, '€', '−300 × 20,60, Brasserie du Parc']] }],
  apres: { de: 'thomas', s: 'Encore moi le méchant', m: "Donc c'est encore Le Comptoir Lyonnais qui plombe tout. Mais regarde l'Hôtel des Quais : c'est moi qui l'ai signé, 7 210 € ! Tu peux le mettre en premier dans ta note ?\n\nThomas" },
  cv: "Analyse d'écarts prix et volume par client sous Excel" },

{ id: 'i1', s: 4, t: "Faut-il acheter l'ensacheuse ?", de: 'solene', min: 40,
  mail: `Bonjour,\n\nNadia veut une nouvelle ensacheuse à 30 000 €. Avant de dire oui, je veux savoir ce qu'elle rapporte, ce qu'elle coûte vraiment, et comment la payer.\n\nPersonne n'a rassemblé ces informations. Allez les chercher : passez voir Nadia, appelez le vendeur et la banque. Vous avez mon accord pour vous présenter en mon nom.\n\nSolène Vernay`,
  cours: [['Bien appeler', "Tu te présentes, tu dis pour qui tu appelles, tu poses une question précise, tu reformules la réponse avant de raccrocher."], ['Délai de récupération', "Investissement ÷ gain net annuel. Il dit en combien d'années la machine s'est payée."], ['Coût du crédit', 'Total des mensualités − somme empruntée.']],
  steps: [
    { k: 'info', t: 'Rassemble les informations', ids: ['heures', 'entretien_m', 'credit'] },
    { k: 'calc', t: 'Chiffre le projet', f: [["Économie de main-d'œuvre par an", 14040, '€', '45 × 26 × 12'], ["Gain net par an, entretien déduit", 12840, '€', '14 040 − 1 200'], ['Délai de récupération', 2.34, 'ans', '30 000 ÷ 12 840', .06], ['Coût total du crédit', 3150, '€', '552,50 × 60 − 30 000'], ['Gain mensuel une fois la mensualité payée', 517.5, '€', '12 840 ÷ 12 − 552,50']] },
    { k: 'write', t: 'Donne ta recommandation', to: 'Solène Vernay', brief: 'Acheter ou non, et comment payer. Une demi-page au plus.', rub: ['Recommandation claire dès le début', 'Gain net annuel et délai de récupération exacts', 'Choisit et justifie le financement au regard de la trésorerie', "Précise que les heures gagnées ne valent de l'argent que si on les réutilise", 'Cite les sources des informations'],
      model: "Bonjour,\n\nJe vous recommande d'acheter l'ensacheuse, en la finançant par un emprunt.\n\nSelon Nadia, elle ferait gagner 45 heures par mois, soit 14 040 € par an. Le vendeur annonce 1 200 € d'entretien. Il reste 12 840 € de gain net : la machine se rembourse en deux ans et quatre mois environ.\n\nPayée comptant en février, elle nous ferait dépasser le découvert autorisé. La Banque des Canuts propose 30 000 € sur cinq ans à 4 %, soit 552,50 € par mois et 3 150 € d'intérêts au total. Même après la mensualité, il reste 517,50 € de gain par mois.\n\nUne condition : ces 45 heures ne deviennent de l'argent que si nous les utilisons pour produire plus ou réduire les heures supplémentaires. Je propose que Nadia nous dise comment avant la signature.\n\nBien cordialement," }],
  apres: { de: 'banque', s: 'Votre demande de financement', m: "Bonjour,\n\nSuite à notre échange, je peux présenter votre dossier en comité la semaine prochaine. Avant cela, j'ai besoin de comprendre : pourquoi emprunter si l'entreprise est bénéficiaire ?\n\nMerci de votre retour,\nÉtienne Roche, Banque des Canuts" },
  cv: "Étude d'investissement : collecte d'informations, rentabilité et financement" },

{ id: 'i2', s: 0, t: 'Une facture qui ne colle pas', de: 'karim', min: 30,
  mail: `Salut,\n\nFacture Altura AI-3702 reçue ce matin : 2 000 kg de café vert, 13 600 € HT, pour la livraison de février. Ça me paraît cher, et je n'ai pas le temps de creuser.\n\nTu t'en occupes ? Retrouve ce qu'on avait commandé, appelle le fournisseur, et si on a raison, obtiens un avoir.\n\nKarim`,
  cours: [['Contrôler une facture', 'On compare trois documents : la commande, le bon de livraison et la facture.'], ['Contester', "Un ton neutre, une référence, un montant, une demande précise. Le fournisseur doit pouvoir corriger sans enquête."]],
  steps: [
    { k: 'info', t: "Mène l'enquête", ids: ['commande', 'supplement'] },
    { k: 'calc', t: "Chiffre l'écart", f: [['Prix facturé au kilo', 6.8, '€', '13 600 ÷ 2 000'], ['Montant attendu', 13000, '€', '2 000 × 6,50'], ['Avoir HT à demander', 600, '€', '13 600 − 13 000'], ['Avoir TTC (TVA 5,5 %)', 633, '€', '600 × 1,055']] },
    { k: 'write', t: 'Écris au fournisseur', to: 'Marta Lopes, Altura Import', brief: 'Confirme votre appel et demande l\'avoir par écrit.', rub: ['Références de la facture et de la commande', 'Écart chiffré exact', 'Rappelle que le prix était ferme jusqu\'au 31 mars', 'Demande un avoir avec une date', 'Ton cordial et professionnel'],
      model: "Objet : Facture AI-3702, demande d'avoir de 600 € HT\n\nBonjour Madame Lopes,\n\nSuite à notre appel, je vous confirme notre demande. La facture AI-3702 applique un prix de 6,80 € le kilo pour 2 000 kg. Notre commande CF-218 prévoit 6,50 €, prix ferme jusqu'au 31 mars, sans supplément de transport.\n\nL'écart est de 600 € HT, soit 633 € TTC. Pouvez-vous nous adresser un avoir de ce montant d'ici vendredi ? Nous réglerons la facture à l'échéance, déduction faite.\n\nMerci de votre aide,\nBien cordialement," }],
  cv: "Contrôle d'une facture fournisseur et négociation d'un avoir" }
);

/* Ce que chacun peut faire de plus en plus seul */
const ETAPES = {
  'Octobre : comprendre': "Ton rôle ce mois-ci : observer, poser des questions, faire des travaux guidés.",
  'Novembre : mesurer': "Ton rôle change : tu produis des chiffres qui sortent de l'entreprise. Vérifie avant d'envoyer.",
  'Décembre : prévoir': "On te confie des sujets entiers. Tu vas chercher les informations toi-même.",
  'Janvier et février : expliquer': "Tu travailles en autonomie. Les rappels de cours ne s'ouvrent plus tout seuls, et la direction t'attend sur des décisions."
};

/* Insertion dans les journées */
{ const jr = d => JOURS.find(j => j.d.includes(d)), imp = id => ({ k: 'imp', id }), apres = (d, ref, ...x) => { const L = jr(d).i; L.splice(ref ? L.findIndex(y => y.id === ref) + 1 : 0, 0, ...x); };
  const jour = (avant, o) => JOURS.splice(JOURS.indexOf(jr(avant)), 0, o);
  jour('30 octobre 2026', { p: 'Octobre : comprendre', d: 'Vendredi 23 octobre 2026', t: 'Les mains dans les données', i: [mi('e1'), imp('rib')], fin: "Ton premier fichier est sur le serveur, avec un numéro de version." });
  jour('17 novembre 2026', { p: 'Novembre : mesurer', d: 'Vendredi 13 novembre 2026', t: 'Qui dépasse ?', i: [mi('e2')], fin: "L'atelier dépasse son budget. Reste à dire pourquoi, honnêtement." });
  jour('18 décembre 2026', { p: 'Décembre : prévoir', d: 'Mercredi 16 décembre 2026', t: 'Tout le monde veut décider', i: [imp('avance'), ap('budget'), mi('i1')], fin: "Solène a lu ta note deux fois. C'est bon signe." });
  apres('10 novembre 2026', null, imp('metro'));
  apres('17 novembre 2026', 'n4', imp('deux'));
  apres('3 décembre 2026', 'm8', imp('absent'));
  apres('15 décembre 2026', 'm10', mi('e3'));
  apres('12 janvier 2027', 'm12', imp('salaires'));
  apres('29 janvier 2027', null, mi('i2'));
  apres('29 janvier 2027', 'i2', ap('ecole', 1));
  apres('9 février 2027', null, mi('e4'));
  apres('15 février 2027', 'm15', imp('erreur')); }
