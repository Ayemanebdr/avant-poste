// Contenu du stage : personnes, semaines, missions. Tout est fictif.
// Écritures attendues : [compte, débit, crédit, [autres comptes acceptés]]
const GENS = {
  helene: { n: 'Hélène Marchetti', r: 'Responsable administrative et financière, ta tutrice', c: '#c8203f', skin: '#f0c4a4', hair: '#4a2618', h: 'long',
    p: "exigeante mais juste, pédagogue, phrases courtes, veut des chiffres vérifiés et des conclusions claires, tutoie le stagiaire" },
  karim: { n: 'Karim Belhadj', r: 'Comptable', c: '#1f6f5c', skin: '#c98f66', hair: '#1d1412', h: 'court',
    p: "comptable expérimenté, chaleureux, blagueur, très précis sur les pièces et les comptes, tutoie" },
  solene: { n: 'Solène Vernay', r: 'Directrice générale', c: '#2b4c9b', skin: '#f3cfb3', hair: '#b5672c', h: 'chignon',
    p: "pressée, orientée décision, pas comptable : déteste le jargon, demande toujours « et donc, on fait quoi ? », vouvoie" },
  thomas: { n: 'Thomas Guérin', r: 'Responsable commercial', c: '#e08a00', skin: '#eab78f', hair: '#7a4a22', h: 'court',
    p: "enthousiaste, défend ses clients et ses remises, conteste volontiers les chiffres qui le gênent, tutoie" },
  nadia: { n: 'Nadia Costa', r: 'Responsable de la torréfaction', c: '#7a3e8e', skin: '#a86b45', hair: '#17100e', h: 'long',
    p: "concrète, protège son équipe, explique les réalités de l'atelier (pertes, humidité du café vert, réglages), tutoie" }
};

const SOCIETE = `Brûlerie Vernay (fictive), SAS à Villeurbanne, 14 salariés. Torréfie et vend du café en grains (701, TVA 5,5 %), revend des machines (707, TVA 20 %). Chiffre d'affaires 2026 : 1 500 000 € HT, dont 1 290 000 € de café (64 500 kg à 20 €) et 210 000 € de machines. Exercice : année civile.`;

const SEMAINES = [
  { t: 'Prise de poste', p: 'Octobre 2026', d: 'Achats et ventes' },
  { t: 'Banque et TVA', p: 'Début novembre 2026', d: 'Banque et TVA' },
  { t: 'Clients et paie', p: 'Mi-novembre 2026', d: 'Clients et paie' },
  { t: 'Combien coûte un kilo ?', p: 'Début décembre 2026', d: 'Coûts et décision' },
  { t: 'Le budget 2027', p: 'Mi-décembre 2026', d: 'Budget et trésorerie' },
  { t: 'La clôture', p: 'Janvier 2027', d: 'Clôture et résultat' },
  { t: "L'heure des écarts", p: 'Début février 2027', d: 'Écarts et rentabilité' },
  { t: 'Le comité de direction', p: 'Mi-février 2027', d: 'Reporting' }
];

const MISSIONS = [
/* ---------- Semaine 1 ---------- */
{ id: 'm1', s: 0, t: 'Le courrier du lundi', de: 'helene', min: 35,
  mail: `Bonjour et bienvenue !\n\nOn commence par du concret : six documents sont arrivés ce matin. Enregistre ce qui doit l'être, écarte le reste en me disant pourquoi. Je préfère un document écarté avec une bonne raison qu'une écriture passée par réflexe.\n\nRegarde bien qui est facturé, le numéro de la facture, la TVA, et si l'achat sert plusieurs années.\n\nHélène`,
  cours: [
    ['Une facture d\'achat', 'Débit de la charge (classe 6) pour le HT, débit de la TVA déductible (44566), crédit du fournisseur (401) pour le TTC.'],
    ['Un bien durable', 'Ce n\'est pas une charge mais une immobilisation (classe 2). La TVA va au 44562 et la dette au 404. En dessous de 500 € HT, on peut passer le petit matériel en charge.'],
    ['Matière ou marchandise ?', 'Ce que tu transformes va en 601 (café vert). Ce que tu revends tel quel va en 607 (machines).'],
    ['Assurance', 'Pas de TVA récupérable : une prime supporte une taxe spéciale. Tout le montant va en 616.']
  ],
  steps: [{ k: 'entry', t: 'Traite les six documents', pieces: [
    { d: { de: 'Altura Import, Le Havre', no: 'AI-3381', dt: '05/10/2026', l: [['Café vert Brésil, 700 kg à 6,00 €', 4200]], tva: 5.5, tv: 231 },
      e: [['601', 4200, 0], ['44566', 231, 0], ['401', 0, 4431]], why: 'Le café vert est transformé : c\'est une matière première (601). Produit alimentaire, donc TVA à 5,5 %.' },
    { d: { de: 'Rhône Énergie', no: 'E-90417', dt: '05/10/2026', l: [["Électricité de l'atelier, septembre", 1180]], tva: 20, tv: 236 },
      e: [['6061', 1180, 0, ['606']], ['44566', 236, 0], ['401', 0, 1416]], why: "L'électricité est une fourniture non stockable : 6061." },
    { d: { de: 'Altura Import, Le Havre', no: 'AI-3381', dt: '05/10/2026', l: [['Café vert Brésil, 700 kg à 6,00 €', 4200]], tva: 5.5, tv: 231, note: 'Reçu par e-mail, le premier était arrivé par courrier.' },
      x: 'doublon', why: 'Même fournisseur, même numéro, même montant : la passer deux fois gonflerait les charges de 4 200 € et la TVA déductible de 231 €.' },
    { d: { de: 'Toreo Machines', no: 'T-1108', dt: '06/10/2026', l: [["Torréfacteur d'échantillons, garanti 5 ans", 3600]], tva: 20, tv: 720 },
      e: [['2154', 3600, 0, ['215', '2155']], ['44562', 720, 0], ['404', 0, 4320]], why: "La machine servira plusieurs années : immobilisation (2154), TVA sur immobilisations (44562) et fournisseur d'immobilisations (404)." },
    { d: { de: 'Club Forme Gratte-Ciel', no: 'CF-552', dt: '03/10/2026', l: [['Abonnement mensuel, M. Thomas Guérin', 41.58]], tva: 20, tv: 8.32, note: 'Facturé à Thomas Guérin, à son adresse personnelle.' },
      x: 'perso', why: "La facture n'est pas au nom de la société et la dépense est personnelle. On la rend à Thomas." },
    { d: { de: 'Assurances du Parc', no: 'P-77120', dt: '06/10/2026', l: [['Multirisque atelier, du 01/11/2026 au 31/10/2027', 2400]], tva: 0, tv: 0, note: 'Taxe sur les assurances comprise.' },
      e: [['616', 2400, 0], ['401', 0, 2400]], why: 'Aucune TVA récupérable. Retiens les dates : la période déborde sur 2027, tu retrouveras cette facture à la clôture.' }
  ] }],
  apres: { de: 'thomas', s: 'Ma facture de sport', m: "Salut,\n\nKarim me dit que tu as bloqué mon abonnement de sport ? Franchement je m'entretiens pour tenir les salons, c'est presque professionnel. 49,90 €, ça ne va pas couler la boîte. Tu peux la passer quand même ?\n\nThomas" },
  cv: "Enregistrement de factures d'achat, distinction charge / immobilisation, contrôle des doublons" },

{ id: 'm2', s: 0, t: 'Les ventes de la semaine', de: 'karim', min: 25,
  mail: `Salut !\n\nÀ toi les ventes. Quatre factures sorties cette semaine, dont un avoir et un client allemand. Le piège classique ici : on a deux taux de TVA dans la maison, et parfois aucun.\n\nVérifie aussi si on a fabriqué ou simplement revendu.\n\nKarim`,
  cours: [
    ['Une facture de vente', 'Débit du client (411) pour le TTC, crédit de la vente (classe 7) pour le HT, crédit de la TVA collectée (44571).'],
    ['701 ou 707 ?', '701 pour ce qu\'on fabrique (café torréfié), 707 pour ce qu\'on revend en l\'état (machines).'],
    ['Un avoir', 'C\'est la facture à l\'envers : on débite la vente et la TVA, on crédite le client.'],
    ['Vente à un professionnel de l\'UE', 'Livraison intracommunautaire : pas de TVA française si le client a un numéro de TVA valide et si les biens quittent la France.']
  ],
  steps: [{ k: 'entry', t: 'Passe les quatre factures de vente', pieces: [
    { d: { v: 1, de: 'Hôtel Bellerive', no: 'V-2101', dt: '08/10/2026', l: [['Café Signature, 320 kg à 20,00 €', 6400]], tva: 5.5, tv: 352 },
      e: [['411', 6752, 0], ['701', 0, 6400], ['44571', 0, 352, ['4457']]], why: 'Café torréfié par nos soins : 701, TVA 5,5 %.' },
    { d: { v: 1, de: 'Café des Arts', no: 'V-2102', dt: '08/10/2026', l: [['Machine espresso 2 groupes', 2900]], tva: 20, tv: 580 },
      e: [['411', 3480, 0], ['707', 0, 2900], ['44571', 0, 580, ['4457']]], why: 'La machine est revendue en l\'état : 707, et TVA à 20 %.' },
    { d: { v: 1, av: 1, de: 'Hôtel Bellerive', no: 'AV-0098', dt: '09/10/2026', l: [['Retour de 40 kg, sachets percés (facture V-2101)', 800]], tva: 5.5, tv: 44 },
      e: [['701', 800, 0, ['709']], ['44571', 44, 0, ['4457']], ['411', 0, 844]], why: "L'avoir annule une partie de la vente : tout s'inverse." },
    { d: { v: 1, de: 'Kaffeehaus Lindner GmbH, Fribourg (DE)', no: 'V-2103', dt: '09/10/2026', l: [['Café Signature, 250 kg à 20,00 €', 5000]], tva: 0, tv: 0, note: 'TVA intracommunautaire du client vérifiée. Transport vers l\'Allemagne justifié.' },
      e: [['411', 5000, 0], ['701', 0, 5000]], why: 'Livraison intracommunautaire exonérée. Le client déclarera la TVA chez lui.' }
  ] }],
  apres: { de: 'karim', s: 'Question piège', m: "Bien. Petite question avant ton café : si j'avais oublié de vérifier le numéro de TVA du client allemand et qu'il était faux, qu'est-ce qu'on risquerait ? Réponds-moi en deux phrases.\n\nKarim" },
  cv: 'Facturation clients, avoirs, TVA à plusieurs taux et livraison intracommunautaire' },

/* ---------- Semaine 2 ---------- */
{ id: 'm3', s: 1, t: 'La banque ne tombe pas juste', de: 'karim', min: 30,
  mail: `Salut,\n\nAu 31 octobre, notre compte 512 affiche 18 642,50 € et le relevé 20 187,10 €. Personne n'a volé 1 544,60 €, c'est juste un décalage à expliquer.\n\nTrouve ce qui manque de chaque côté, prouve que les deux soldes se rejoignent, puis passe les écritures qui nous manquent.\n\nKarim`,
  cours: [
    ['Le principe', 'On part des deux soldes et on ajoute à chacun ce que l\'autre connaît déjà. Les deux doivent arriver au même chiffre.'],
    ['Côté banque', 'On corrige le solde du relevé avec ce qui est dans nos comptes mais pas encore passé en banque : chèque émis non débité, remise non créditée.'],
    ['Côté entreprise', 'On corrige le 512 avec ce que la banque a passé et que nous ignorons : frais, prélèvements, virements reçus.'],
    ['Quelles écritures ?', 'On n\'enregistre que les corrections côté entreprise. Les suspens côté banque se règleront tout seuls.']
  ],
  docs: [
    { t: 'Nos comptes : lignes du 512 absentes du relevé', h: ['Date', 'Libellé', 'Débit', 'Crédit'], r: [['29/10', 'Chèque n° 0412, Imprimerie Sauvat', '', '1 250,00'], ['31/10', 'Remise de chèques clients', '1 177,00', '']] },
    { t: 'Relevé : lignes absentes de nos comptes', h: ['Date', 'Libellé', 'Débit', 'Crédit'], r: [['27/10', 'Virement reçu Café des Arts', '', '2 926,00'], ['30/10', 'Prélèvement Rhône Énergie E-90417', '1 416,00', ''], ['31/10', 'Frais de tenue de compte', '38,40', '']] }
  ],
  steps: [
    { k: 'pick', t: 'Quelles lignes vont donner lieu à une écriture chez nous ?', o: [['Chèque n° 0412', 0], ['Remise de chèques clients', 0], ['Virement Café des Arts', 1], ['Prélèvement Rhône Énergie', 1], ['Frais de tenue de compte', 1]], why: 'Le chèque et la remise sont déjà dans nos comptes : la banque les passera dans quelques jours.' },
    { k: 'calc', t: 'Fais se rejoindre les deux soldes', f: [
      ['Solde du relevé corrigé', 20114.10, '€', '20 187,10 − 1 250,00 + 1 177,00'],
      ['Solde du 512 corrigé', 20114.10, '€', '18 642,50 + 2 926,00 − 1 416,00 − 38,40']] },
    { k: 'entry', t: 'Régularise nos comptes', pieces: [
      { d: { b: 1, de: 'Virement reçu Café des Arts', dt: '27/10/2026', tot: 2926 }, e: [['512', 2926, 0], ['411', 0, 2926]], why: 'Vu de chez nous, un encaissement est au débit du 512, alors que la banque l\'affiche au crédit.' },
      { d: { b: 1, de: 'Prélèvement Rhône Énergie, facture E-90417', dt: '30/10/2026', tot: 1416 }, e: [['401', 1416, 0], ['512', 0, 1416]], why: 'La charge est déjà passée avec la facture en semaine 1. Ici on solde seulement le fournisseur.' },
      { d: { b: 1, de: 'Frais de tenue de compte', dt: '31/10/2026', tot: 38.4 }, e: [['627', 38.4, 0], ['512', 0, 38.4]], why: 'Services bancaires : 627. Ces frais sont exonérés de TVA.' }] }
  ],
  cv: 'Rapprochement bancaire complet et écritures de régularisation' },

{ id: 'm4', s: 1, t: 'La TVA d\'octobre', de: 'helene', min: 30,
  mail: `Bonjour,\n\nPrépare la déclaration de TVA d'octobre. Karim a sorti les soldes, mais je te demande de les relire avant de calculer : j'ai vu passer une location de voiture de tourisme dans la TVA déductible, et ça m'étonne.\n\nTu corriges, tu calcules, tu passes l'écriture.\n\nHélène`,
  cours: [
    ['Le calcul', 'TVA à payer = TVA collectée − TVA déductible sur biens et services − TVA déductible sur immobilisations − crédit précédent.'],
    ['TVA non déductible', 'La TVA sur l\'achat ou la location d\'une voiture de tourisme ne se récupère pas : elle s\'ajoute à la charge.'],
    ['L\'écriture', 'On solde les comptes de TVA (débit 44571, crédit 44566 et 44562) et la différence va au crédit du 44551.']
  ],
  docs: [{ t: 'Données d\'octobre', h: ['Élément', 'Base HT', 'Taux ou TVA'], r: [['Ventes de café en France', '104 000', '5,5 %'], ['Ventes de machines', '17 500', '20 %'], ['Vente à Kaffeehaus Lindner (DE)', '5 000', 'exonérée'], ['Solde du 44566', '', '6 186'], ['dont location voiture de tourisme (6135)', '480', '96'], ['Solde du 44562', '', '720'], ['Crédit de TVA de septembre', '', '0']] }],
  steps: [
    { k: 'entry', t: 'Corrige d\'abord la location de voiture', pieces: [{ d: { b: 1, de: 'TVA récupérée à tort sur la location', dt: '31/10/2026', tot: 96 }, e: [['6135', 96, 0, ['613']], ['44566', 0, 96]], why: 'La TVA non récupérable est un coût : elle rejoint la charge de location.' }] },
    { k: 'calc', t: 'Calcule la déclaration', f: [
      ['TVA collectée', 9220, '€', '104 000 × 5,5 % + 17 500 × 20 % = 5 720 + 3 500'],
      ['TVA déductible sur biens et services', 6090, '€', '6 186 − 96'],
      ['TVA nette à payer', 2410, '€', '9 220 − 6 090 − 720']] },
    { k: 'entry', t: 'Passe l\'écriture de TVA', pieces: [{ d: { b: 1, de: 'Déclaration de TVA, octobre', dt: '31/10/2026' }, e: [['44571', 9220, 0, ['4457']], ['44566', 0, 6090], ['44562', 0, 720], ['44551', 0, 2410]], why: 'Les trois comptes de TVA du mois sont soldés, il reste une dette envers l\'État.' }] }
  ],
  apres: { de: 'solene', s: 'Ces 2 410 €', m: "Bonjour,\n\nHélène me dit que nous devons 2 410 € de TVA. Donc c'est 2 410 € de bénéfice en moins ce mois-ci ? Expliquez-moi simplement, j'ai deux minutes.\n\nSolène Vernay" },
  cv: 'Préparation et contrôle d\'une déclaration de TVA mensuelle' },

/* ---------- Semaine 3 ---------- */
{ id: 'm5', s: 2, t: 'Qui nous doit de l\'argent ?', de: 'helene', min: 40,
  mail: `Bonjour,\n\nJ'ai besoin d'une balance âgée au 31 octobre sur cinq clients sensibles. Range chaque facture dans sa tranche de retard.\n\nLa Brasserie du Parc est en redressement judiciaire : on estime perdre 60 % de la créance. Et prépare une relance pour Le Comptoir Lyonnais. C'est un bon client, reste courtois, mais je veux une date de paiement.\n\nHélène`,
  cours: [
    ['Balance âgée', 'On classe les factures impayées par nombre de jours écoulés depuis l\'échéance. Plus c\'est vieux, plus c\'est risqué.'],
    ['Client douteux', 'La créance TTC passe du 411 au 416 pour l\'isoler.'],
    ['Dépréciation', 'Elle se calcule sur le HT, car la TVA est récupérable si la créance devient définitivement irrécouvrable. Débit 68174, crédit 491.']
  ],
  docs: [{ t: 'Factures ouvertes au 31/10/2026', h: ['Client', 'TTC', 'Échéance'], r: [['Hôtel Bellerive', '3 240,00', '10/11/2026'], ['Café des Arts', '1 860,00', '12/10/2026'], ['Boulangerie Morin', '990,00', '15/09/2026'], ['Le Comptoir Lyonnais (V-1964)', '4 500,00', '20/08/2026'], ['Brasserie du Parc (TVA 5,5 %)', '2 637,50', '30/06/2026']] }],
  steps: [
    { k: 'calc', t: 'Construis la balance âgée', f: [
      ['Non échu', 3240, '€', 'Hôtel Bellerive'], ['1 à 30 jours', 1860, '€', 'Café des Arts, 19 jours'], ['31 à 60 jours', 990, '€', 'Boulangerie Morin, 46 jours'],
      ['61 à 90 jours', 4500, '€', 'Le Comptoir Lyonnais, 72 jours'], ['Plus de 90 jours', 2637.5, '€', 'Brasserie du Parc, 123 jours'],
      ['Part échue du total', 75.5, '%', '9 987,50 ÷ 13 227,50', .11]] },
    { k: 'entry', t: 'Traite la Brasserie du Parc', pieces: [
      { d: { b: 1, de: 'Reclassement en client douteux', dt: '31/10/2026', tot: 2637.5 }, e: [['416', 2637.5, 0], ['411', 0, 2637.5]], why: 'Le reclassement se fait pour le TTC.' },
      { d: { b: 1, de: 'Dépréciation de 60 %', dt: '31/10/2026' }, e: [['68174', 1500, 0, ['6817']], ['491', 0, 1500]], why: 'HT = 2 637,50 ÷ 1,055 = 2 500 €. Perte probable : 2 500 × 60 % = 1 500 €.' }] },
    { k: 'write', t: 'Écris la relance', to: 'Le Comptoir Lyonnais', brief: 'Facture V-1964, 4 500,00 € TTC, échue le 20/08/2026. Il faut obtenir une date de paiement sans abîmer la relation.',
      rub: ['Numéro de facture, montant et échéance exacts', 'Demande une date de paiement précise', 'Ton courtois mais ferme', 'Ouvre la porte à un litige ou à un échéancier', 'Objet clair et message court'],
      model: "Objet : Facture V-1964, 4 500,00 € : règlement en attente\n\nBonjour,\n\nSauf erreur de notre part, la facture V-1964 d'un montant de 4 500,00 € TTC, échue le 20 août 2026, reste impayée.\n\nPouvez-vous procéder au virement ou nous indiquer votre date de règlement avant vendredi ? Si un point de la commande vous pose question, ou si un paiement en deux fois vous aide, dites-le-moi et nous trouverons une solution.\n\nVous trouverez la facture et notre RIB en pièce jointe.\n\nBien cordialement," }
  ],
  apres: { de: 'thomas', s: 'Doucement avec le Comptoir !', m: "Dis, tu as relancé Le Comptoir Lyonnais ? C'est mon plus gros prospect pour l'an prochain, je leur ai promis 90 jours à l'oral. Tu aurais pu me prévenir. On fait comment maintenant ?\n\nThomas" },
  cv: 'Balance âgée, dépréciation de créance et relance client' },

{ id: 'm6', s: 2, t: 'La paie d\'octobre', de: 'karim', min: 20,
  mail: `Salut,\n\nLe cabinet nous a envoyé le récapitulatif de paie. À toi de le passer en compta. Pour simplifier, toutes les caisses sont regroupées au 431.\n\nEt dis-moi combien nos 14 salariés coûtent vraiment : Solène confond toujours le net et le coût.\n\nKarim`,
  cours: [
    ['Première écriture', 'Le brut au débit du 641. Au crédit : le net dû aux salariés (421), les cotisations salariales (431) et l\'impôt prélevé à la source (4421).'],
    ['Deuxième écriture', 'Les cotisations patronales : débit 645, crédit 431.'],
    ['Coût employeur', 'Brut + cotisations patronales. Le net n\'est que ce qui arrive sur le compte du salarié.']
  ],
  docs: [{ t: 'Récapitulatif de paie, octobre 2026', h: ['Rubrique', 'Montant'], r: [['Salaires bruts', '29 000'], ['Cotisations salariales', '6 380'], ['Impôt prélevé à la source', '1 120'], ['Cotisations patronales', '10 000']] }],
  steps: [
    { k: 'calc', t: 'Les chiffres clés', f: [['Net versé aux salariés', 21500, '€', '29 000 − 6 380 − 1 120'], ['Coût total employeur', 39000, '€', '29 000 + 10 000'], ['Total dû aux caisses', 16380, '€', '6 380 + 10 000']] },
    { k: 'entry', t: 'Passe les deux écritures', pieces: [
      { d: { b: 1, de: 'Salaires et retenues', dt: '31/10/2026' }, e: [['641', 29000, 0], ['421', 0, 21500], ['431', 0, 6380], ['4421', 0, 1120, ['442']]], why: 'Le brut est la charge. Les retenues sont des dettes : l\'entreprise les reverse à la place du salarié.' },
      { d: { b: 1, de: 'Cotisations patronales', dt: '31/10/2026' }, e: [['645', 10000, 0], ['431', 0, 10000]], why: 'Charge supplémentaire pour l\'entreprise, invisible dans le net.' }] }
  ],
  cv: 'Comptabilisation de la paie et calcul du coût employeur' },

/* ---------- Semaine 4 ---------- */
{ id: 'm7', s: 3, t: 'Le vrai coût d\'un kilo', de: 'helene', min: 35,
  mail: `Bonjour,\n\nOn change de casquette : à partir d'aujourd'hui tu fais aussi du contrôle de gestion.\n\nSolène veut savoir combien nous gagnons sur un kilo de café Signature, vendu 20 €, et combien il faut en vendre pour couvrir nos frais. Je veux le coût variable, le coût complet et le seuil de rentabilité.\n\nHélène`,
  cours: [
    ['Coût variable', 'Il bouge avec chaque kilo vendu : café vert, emballage, énergie, main-d\'œuvre directe.'],
    ['Coût complet', 'Coût variable + part des charges fixes. Attention, cette part change si le volume change.'],
    ['Marge sur coût variable', 'Prix − coût variable. C\'est ce que chaque kilo apporte pour payer les charges fixes.'],
    ['Seuil de rentabilité', 'Charges fixes ÷ marge sur coût variable unitaire. Au-delà, on gagne de l\'argent.']
  ],
  docs: [{ t: 'Fiche technique, 1 kg de Signature', h: ['Élément', 'Quantité', 'Prix'], r: [['Café vert (perte à la torréfaction)', '1,20 kg', '6,50 €/kg'], ['Sachet et étiquette', '1', '0,55 €'], ['Énergie', '1', '0,35 €'], ["Main-d'œuvre directe", '0,05 h', '26,00 €/h']] },
    { t: 'Activité café 2026', h: ['Donnée', 'Valeur'], r: [['Volume vendu', '64 500 kg'], ['Prix de vente moyen', '20,00 €/kg'], ['Charges fixes affectées', '516 000 €']] }],
  steps: [
    { k: 'calc', t: 'Par kilo', f: [['Coût variable', 10, '€', '1,20 × 6,50 + 0,55 + 0,35 + 0,05 × 26 = 7,80 + 0,55 + 0,35 + 1,30'], ['Charges fixes par kilo', 8, '€', '516 000 ÷ 64 500'], ['Coût complet', 18, '€', '10 + 8'], ['Marge sur coût variable', 10, '€', '20 − 10'], ['Résultat par kilo', 2, '€', '20 − 18']] },
    { k: 'calc', t: 'Pour toute l\'activité', f: [['Seuil de rentabilité en volume', 51600, 'kg', '516 000 ÷ 10'], ['Seuil de rentabilité en valeur', 1032000, '€', '51 600 × 20'], ['Marge de sécurité', 20, '%', '(1 290 000 − 1 032 000) ÷ 1 290 000']] },
    { k: 'pick', t: 'Si le volume baisse de 10 %, qu\'est-ce qui est vrai ?', o: [['Le coût variable par kilo ne change pas', 1], ['Le coût complet par kilo augmente', 1], ['Le seuil de rentabilité baisse de 10 %', 0], ['Le résultat du café baisse d\'environ moitié', 1]], why: '6 450 kg de moins × 10 € = 64 500 € de marge perdue, sur un résultat de 129 000 €. Les charges fixes, elles, ne bougent pas.' }
  ],
  apres: { de: 'nadia', s: 'Ta perte de 20 %', m: "Coucou,\n\nJ'ai vu ta fiche : 1,20 kg de vert pour 1 kg torréfié. Sur le papier oui, mais quand le café arrive humide on monte à 1,25. Tu comptes ça comment, toi ? Je ne veux pas qu'on dise que l'atelier gaspille.\n\nNadia" },
  cv: 'Calcul de coût variable, coût complet et seuil de rentabilité' },

{ id: 'm8', s: 3, t: 'La commande à 15 €', de: 'solene', min: 35,
  mail: `Bonjour,\n\nUne chaîne d'hôtels nous propose d'acheter 5 000 kg d'un coup, à 15 € le kilo. Hélène me dit que le kilo nous revient à 18 €. Donc nous perdrions 3 € par kilo, et je refuse ?\n\nThomas, lui, veut signer ce soir. Donnez-moi votre avis avec des chiffres.\n\nSolène Vernay`,
  cours: [
    ['Le bon raisonnement', 'On compare seulement ce qui change si on accepte : recettes en plus, coûts en plus.'],
    ['Le piège du coût complet', 'Les 8 € de charges fixes sont payés de toute façon. Ils ne comptent pas dans cette décision, tant qu\'il reste de la capacité.'],
    ['Prix plancher', 'Coût variable de la commande + coûts fixes spécifiques ÷ quantité.']
  ],
  docs: [{ t: 'Commande spéciale', h: ['Donnée', 'Valeur'], r: [['Quantité', '5 000 kg'], ['Prix proposé', '15,00 €/kg'], ['Coût variable habituel', '10,00 €/kg'], ['Emballage à la marque du client', '0,80 €/kg'], ['Outillage spécifique, une seule fois', '6 000 €'], ['Capacité libre de l\'atelier', '8 000 kg']] }],
  steps: [
    { k: 'calc', t: 'Chiffre la décision', f: [['Coût variable de cette commande', 10.8, '€/kg', '10,00 + 0,80'], ['Marge sur coût variable totale', 21000, '€', '5 000 × (15,00 − 10,80)'], ['Gain net de la commande', 15000, '€', '21 000 − 6 000'], ['Prix plancher', 12, '€/kg', '10,80 + 6 000 ÷ 5 000']] },
    { k: 'write', t: 'Réponds à la directrice', to: 'Solène Vernay', brief: 'Elle n\'est pas comptable. Elle veut une décision, un chiffre, et les risques.',
      rub: ['La recommandation arrive dès la première phrase', 'Donne le gain de 15 000 €', 'Explique simplement pourquoi les 18 € ne sont pas le bon repère', 'Cite au moins un risque (autres clients, capacité, répétition)', 'Propose une condition ou un prix plancher'],
      model: "Bonjour,\n\nJe vous recommande d'accepter : cette commande nous rapporterait environ 15 000 €.\n\nLes 18 € comprennent 8 € de frais fixes (loyer, encadrement) que nous payons déjà, avec ou sans cette commande. Ce qu'elle nous coûte réellement en plus, c'est 10,80 € par kilo et 6 000 € d'outillage. À 15 €, il reste donc un gain.\n\nDeux précautions : ce prix doit rester exceptionnel, car nos clients habituels paient 20 €, et il occupera 5 000 des 8 000 kg de capacité libre. Je propose un contrat ponctuel, à la marque du client, et de ne jamais descendre sous 12 €.\n\nBien cordialement," }
  ],
  apres: { de: 'thomas', s: 'Ils veulent 11,50 €', m: "Bon, la chaîne d'hôtels est revenue vers moi : ils signent tout de suite, mais à 11,50 €. C'est toujours au-dessus du coût variable, non ? Je dis oui ?\n\nThomas" },
  cv: 'Étude chiffrée d\'une commande spéciale et recommandation à la direction' },

/* ---------- Semaine 5 ---------- */
{ id: 'm9', s: 4, t: 'Ventes, production, achats', de: 'helene', min: 35,
  mail: `Bonjour,\n\nOn construit le budget du premier trimestre 2027, dans l'ordre : ventes, puis production, puis achats.\n\nLe prix augmente de 3 %. Nadia veut garder en stock, à chaque fin de mois, 20 % des ventes du mois suivant.\n\nHélène`,
  cours: [
    ['L\'ordre du budget', 'Les ventes commandent tout. On en déduit la production, puis les achats, puis la trésorerie.'],
    ['Production', 'Ventes du mois + stock final voulu − stock initial. Le stock final d\'un mois est le stock initial du suivant.'],
    ['Achats de matière', 'Production × quantité de matière par unité.']
  ],
  docs: [{ t: 'Hypothèses 2027', h: ['Donnée', 'Janv.', 'Févr.', 'Mars', 'Avril'], r: [['Ventes prévues (kg)', '5 000', '5 200', '5 800', '5 500']] },
    { t: 'Autres données', h: ['Donnée', 'Valeur'], r: [['Prix 2026', '20,00 €/kg'], ['Hausse prévue', '3 %'], ['Stock de café torréfié au 1er janvier', '1 000 kg'], ['Café vert par kg torréfié', '1,20 kg'], ['Prix du café vert', '6,50 €/kg']] }],
  steps: [
    { k: 'calc', t: 'Budget des ventes', f: [['Prix 2027', 20.6, '€/kg', '20 × 1,03'], ['CA de janvier', 103000, '€', '5 000 × 20,60'], ['CA du trimestre', 329600, '€', '16 000 × 20,60']] },
    { k: 'calc', t: 'Budget de production', f: [['Production de janvier', 5040, 'kg', '5 000 + 20 % × 5 200 − 1 000'], ['Production de février', 5320, 'kg', '5 200 + 20 % × 5 800 − 1 040'], ['Production de mars', 5740, 'kg', '5 800 + 20 % × 5 500 − 1 160']] },
    { k: 'calc', t: 'Budget de café vert', f: [['Café vert à consommer', 19320, 'kg', '16 100 × 1,20'], ['Coût du café vert', 125580, '€', '19 320 × 6,50']] }
  ],
  apres: { de: 'thomas', s: '+3 %, vraiment ?', m: "J'ai vu le budget. +3 % sur le prix sans perdre un kilo, tu y crois ? Moi je dis qu'on perd au moins 5 % de volume. Ça change quoi sur le chiffre d'affaires du trimestre ?\n\nThomas" },
  cv: 'Construction d\'un budget des ventes, de production et d\'approvisionnement' },

{ id: 'm10', s: 4, t: 'Est-ce qu\'on passe l\'hiver ?', de: 'helene', min: 40,
  mail: `Bonjour,\n\nLe budget est rentable. Mais est-ce qu'on aura l'argent au bon moment ? Construis le plan de trésorerie du trimestre.\n\nNos clients paient 40 % le mois même et 60 % le mois suivant. La banque nous autorise 15 000 € de découvert. Si ça coince, je veux tes solutions par écrit.\n\nHélène`,
  cours: [
    ['Rentable n\'est pas liquide', 'La trésorerie suit les dates de paiement, pas les dates de facture. On raisonne en TTC.'],
    ['Encaissements', '40 % des ventes du mois + 60 % de celles du mois précédent.'],
    ['Solde de fin de mois', 'Solde de début + encaissements − décaissements. Il devient le solde de début du mois suivant.']
  ],
  docs: [{ t: 'Ventes TTC (café)', h: ['Déc.', 'Janv.', 'Févr.', 'Mars'], r: [['130 000', '108 700', '113 000', '126 000']] },
    { t: 'Décaissements prévus', h: ['Poste', 'Janv.', 'Févr.', 'Mars'], r: [['Fournisseurs', '82 000', '64 000', '66 000'], ['Salaires et cotisations', '39 000', '39 000', '39 000'], ['Loyer, TVA, emprunt', '14 000', '12 000', '15 000'], ['Nouvelle ensacheuse', '', '30 000', '']] },
    { t: 'Départ', h: ['Donnée', 'Valeur'], r: [['Trésorerie au 1er janvier', '22 000 €'], ['Découvert autorisé', '15 000 €']] }],
  steps: [
    { k: 'calc', t: 'Encaissements', f: [['Janvier', 121480, '€', '40 % × 108 700 + 60 % × 130 000'], ['Février', 110420, '€', '40 % × 113 000 + 60 % × 108 700'], ['Mars', 118200, '€', '40 % × 126 000 + 60 % × 113 000']] },
    { k: 'calc', t: 'Trésorerie de fin de mois', f: [['Fin janvier', 8480, '€', '22 000 + 121 480 − 135 000'], ['Fin février', -26100, '€', '8 480 + 110 420 − 145 000'], ['Fin mars', -27900, '€', '−26 100 + 118 200 − 120 000'], ['Montant à trouver au pire moment pour rester dans le découvert autorisé', 12900, '€', '27 900 − 15 000']] },
    { k: 'write', t: 'Propose des solutions', to: 'Hélène Marchetti', brief: 'Alerte-la, chiffre le problème, propose au moins deux solutions concrètes et dis laquelle tu préfères.',
      rub: ['Annonce le dépassement du découvert, avec le mois et le montant', 'Identifie l\'ensacheuse de 30 000 € payée comptant comme cause principale', 'Propose au moins deux solutions réalistes', 'Chiffre l\'effet d\'au moins une solution', 'Termine par une recommandation'],
      model: "Hélène,\n\nLe découvert autorisé sera dépassé dès février : −26 100 € fin février, puis −27 900 € fin mars, pour 15 000 € autorisés. Il manque 12 900 € au plus fort.\n\nLa cause principale est l'ensacheuse, 30 000 € payés comptant en février.\n\nTrois pistes :\n1. Financer la machine par un emprunt : fin mars reviendrait autour de +2 000 €, avant les mensualités.\n2. Décaler l'achat en avril ou plus tard.\n3. Accélérer les encaissements : passer de 40 % à 50 % payés dans le mois apporterait 12 600 € fin mars, juste sous le besoin.\n\nJe recommande l'emprunt : la machine sert plusieurs années, il est logique de la payer sur plusieurs années. Il faut contacter la banque dès maintenant, pas en février." }
  ],
  apres: { de: 'solene', s: 'Je ne comprends pas', m: "Bonjour,\n\nOn me présente un budget bénéficiaire et, le même jour, un compte en banque dans le rouge. Lequel des deux est faux ?\n\nSolène Vernay" },
  cv: 'Plan de trésorerie prévisionnel et propositions de financement' },

/* ---------- Semaine 6 ---------- */
{ id: 'm11', s: 5, t: 'Les écritures d\'inventaire', de: 'karim', min: 40,
  mail: `Salut,\n\nC'est la clôture 2026. Le principe : chaque charge dans la bonne année. Tu vas retrouver deux vieilles connaissances de ta première semaine, le torréfacteur d'échantillons et l'assurance.\n\nBon courage, c'est là qu'on devient vraiment comptable.\n\nKarim`,
  cours: [
    ['Amortissement', 'On répartit le coût sur la durée d\'utilisation, à partir de la mise en service. Première année au prorata. Débit 68112, crédit 28.'],
    ['Charge constatée d\'avance', 'Payée ou facturée en 2026 mais concerne 2027 : on la sort des charges. Débit 486, crédit de la charge.'],
    ['Facture non parvenue', 'Le service est rendu en 2026, la facture arrivera en 2027. Débit de la charge et du 44586, crédit 4081.'],
    ['Stocks', 'On annule le stock initial (débit 6031, crédit 31) et on constate le stock final (débit 31, crédit 6031).']
  ],
  docs: [{ t: 'Dossier de clôture au 31/12/2026', h: ['Sujet', 'Information'], r: [["Torréfacteur d'échantillons", '3 600 € HT, mis en service le 01/11/2026, 5 ans, linéaire'], ['Assurance P-77120', '2 400 €, du 01/11/2026 au 31/10/2027'], ['Transport de décembre', 'livré, facture non reçue, 850 € HT, TVA 20 %'], ['Stock de café vert', '21 000 € au 1er janvier, 17 500 € au 31 décembre']] }],
  steps: [{ k: 'entry', t: 'Passe les écritures d\'inventaire', pieces: [
    { d: { b: 1, de: 'Amortissement du torréfacteur', dt: '31/12/2026' }, e: [['68112', 120, 0, ['6811']], ['28154', 0, 120, ['2815']]], why: '3 600 ÷ 5 = 720 € par an. Deux mois sur douze : 720 × 2 ÷ 12 = 120 €.' },
    { d: { b: 1, de: "Part de l'assurance qui concerne 2027", dt: '31/12/2026' }, e: [['486', 2000, 0], ['616', 0, 2000]], why: 'Dix mois sur douze concernent 2027 : 2 400 × 10 ÷ 12 = 2 000 €.' },
    { d: { b: 1, de: 'Transport de décembre, facture à recevoir', dt: '31/12/2026' }, e: [['6241', 850, 0, ['624', '6242']], ['44586', 170, 0], ['4081', 0, 1020, ['408']]], why: 'La TVA n\'est pas encore déductible sans facture : elle attend au 44586.' },
    { d: { b: 1, de: 'Annulation du stock initial de café vert', dt: '31/12/2026' }, e: [['6031', 21000, 0, ['603']], ['31', 0, 21000]], why: 'Ce stock a été consommé pendant l\'année.' },
    { d: { b: 1, de: 'Constatation du stock final de café vert', dt: '31/12/2026' }, e: [['31', 17500, 0], ['6031', 0, 17500, ['603']]], why: 'Au total, les charges augmentent de 3 500 € : on a puisé dans les réserves.' }
  ] },
  { k: 'calc', t: 'Mesure l\'effet', f: [['Effet total de ces cinq écritures sur le résultat', -2470, '€', '−120 + 2 000 − 850 − 21 000 + 17 500. Le signe moins indique une baisse.']] }],
  cv: 'Écritures d\'inventaire : amortissements, régularisations, variation de stock' },

{ id: 'm12', s: 5, t: 'Du chiffre d\'affaires au bénéfice', de: 'helene', min: 35,
  mail: `Bonjour,\n\nLes comptes sont prêts. Avant de les envoyer, je veux voir comment on passe de 1 500 000 € de ventes au résultat net : établis les soldes intermédiaires de gestion et calcule l'impôt.\n\nNotre capital est détenu par la famille Vernay et entièrement libéré, donc nous avons droit au taux réduit.\n\nHélène`,
  cours: [
    ['Les étapes', 'Marge commerciale, valeur ajoutée, EBE, résultat d\'exploitation, résultat courant, résultat net. Chaque étape retire un type de charges.'],
    ['Valeur ajoutée', 'Marge commerciale + production − consommations venant de tiers.'],
    ['EBE', 'Valeur ajoutée − impôts et taxes − personnel. Ce que l\'activité rapporte avant amortissements, dettes et impôt.'],
    ['Impôt sur les sociétés', 'PME éligible : 15 % jusqu\'à 42 500 € de bénéfice, 25 % au-delà.']
  ],
  docs: [{ t: 'Comptes 2026', h: ['Poste', 'Montant'], r: [['Ventes de machines', '210 000'], ['Coût d\'achat des machines vendues', '138 000'], ['Production vendue (café)', '1 290 000'], ['Matières consommées', '512 000'], ['Autres achats et charges externes', '226 000'], ['Impôts et taxes', '18 000'], ['Charges de personnel', '468 000'], ['Dotations aux amortissements', '46 000'], ['Autres charges de gestion', '2 000'], ['Charges financières', '8 000']] }],
  steps: [
    { k: 'calc', t: 'Les soldes intermédiaires', f: [['Marge commerciale', 72000, '€', '210 000 − 138 000'], ['Valeur ajoutée', 624000, '€', '72 000 + 1 290 000 − 512 000 − 226 000'], ['EBE', 138000, '€', '624 000 − 18 000 − 468 000'], ["Résultat d'exploitation", 90000, '€', '138 000 − 46 000 − 2 000'], ['Résultat courant avant impôt', 82000, '€', '90 000 − 8 000']] },
    { k: 'calc', t: 'L\'impôt et le résultat', f: [['Impôt sur les sociétés', 16250, '€', '42 500 × 15 % + 39 500 × 25 % = 6 375 + 9 875'], ['Résultat net', 65750, '€', '82 000 − 16 250'], ['Taux de marge nette', 4.4, '%', '65 750 ÷ 1 500 000', .06]] },
    { k: 'pick', t: 'Que peut-on dire à la directrice ?', o: [['Les salaires absorbent les trois quarts de la valeur ajoutée', 1], ['Le résultat net est l\'argent disponible en banque', 0], ['L\'EBE représente 9,2 % du chiffre d\'affaires', 1], ['Une hausse des amortissements ferait baisser l\'EBE', 0]], why: '468 000 ÷ 624 000 = 75 %. 138 000 ÷ 1 500 000 = 9,2 %. Les amortissements viennent après l\'EBE.' }
  ],
  apres: { de: 'solene', s: '65 750 €', m: "Bonjour,\n\n65 750 € de bénéfice : parfait, je peux donc verser 65 750 € de dividendes le mois prochain ?\n\nSolène Vernay" },
  cv: 'Soldes intermédiaires de gestion, calcul de l\'IS et du résultat net' },

/* ---------- Semaine 7 ---------- */
{ id: 'm13', s: 6, t: 'Janvier contre budget', de: 'helene', min: 40,
  mail: `Bonjour,\n\nPremier mois réel de 2027. Le chiffre d'affaires dépasse le budget, Thomas fête ça. Moi, je voudrais savoir pourquoi.\n\nDécompose l'écart de chiffre d'affaires, puis l'écart sur le café vert. Pour les écarts de coût : positif, c'est défavorable.\n\nHélène`,
  cours: [
    ['Écart sur prix', '(prix réel − prix prévu) × quantité réelle.'],
    ['Écart sur quantité', '(quantité réelle − quantité prévue) × prix prévu.'],
    ['Bien comparer les matières', 'La quantité prévue se calcule sur la production réelle : combien de café vert aurait-on dû consommer pour ce qu\'on a vraiment produit ?'],
    ['Lire le signe', 'Un écart positif est favorable pour des ventes, défavorable pour un coût.']
  ],
  docs: [{ t: 'Ventes de janvier', h: ['', 'Budget', 'Réel'], r: [['Volume (kg)', '5 000', '5 300'], ['Prix (€/kg)', '20,60', '19,80']] },
    { t: 'Café vert de janvier (production réelle : 5 100 kg)', h: ['', 'Standard', 'Réel'], r: [['Café vert', '1,20 kg par kg', '6 375 kg au total'], ['Prix (€/kg)', '6,50', '6,80']] }],
  steps: [
    { k: 'calc', t: 'Écart de chiffre d\'affaires', f: [['Écart total', 1940, '€', '104 940 − 103 000'], ['Écart sur prix', -4240, '€', '(19,80 − 20,60) × 5 300'], ['Écart sur volume', 6180, '€', '(5 300 − 5 000) × 20,60']] },
    { k: 'calc', t: 'Écart sur café vert', f: [['Coût prévu pour la production réelle', 39780, '€', '5 100 × 1,20 × 6,50'], ['Écart total', 3570, '€', '43 350 − 39 780'], ['Écart sur prix', 1912.5, '€', '(6,80 − 6,50) × 6 375'], ['Écart sur quantité', 1657.5, '€', '(6 375 − 6 120) × 6,50']] },
    { k: 'pick', t: 'Quelles questions poser, et à qui ?', o: [['À Thomas : quelles remises ont fait baisser le prix moyen ?', 1], ['À Nadia : pourquoi 1,25 kg de vert par kilo au lieu de 1,20 ?', 1], ['Aux achats : la hausse du café vert va-t-elle durer ?', 1], ['À Karim : pourquoi le volume vendu est-il trop élevé ?', 0]], why: 'Un écart ne donne pas une explication, il dit à qui poser la question.' }
  ],
  apres: { de: 'nadia', s: "L'écart de l'atelier", m: "Coucou,\n\nOn me dit que l'atelier a « coûté » 1 657,50 € de trop. Le lot de janvier était très humide, je te l'avais dit ! Tu vas écrire quoi dans ton rapport ?\n\nNadia" },
  cv: 'Analyse d\'écarts prix / volume et prix / quantité' },

{ id: 'm14', s: 6, t: 'Faut-il fermer la boutique en ligne ?', de: 'solene', min: 35,
  mail: `Bonjour,\n\nJ'ai le sentiment que la boutique en ligne nous coûte plus qu'elle ne rapporte. Avant de la fermer, je voudrais la rentabilité de chaque canal en janvier.\n\nDites-moi franchement si je ferme ou non.\n\nSolène Vernay`,
  cours: [
    ['Contribution d\'un canal', 'CA − coûts variables − coûts propres à ce canal. C\'est ce qu\'il apporte pour payer les frais communs.'],
    ['Avant de fermer', 'Demande-toi ce qui disparaîtrait vraiment, et si le mois observé est normal ou exceptionnel.']
  ],
  docs: [{ t: 'Janvier 2027 par canal', h: ['', 'Hôtels et restaurants', 'Épiceries', 'En ligne'], r: [['Volume (kg)', '3 100', '1 400', '800'], ['CA (€)', '60 000', '28 000', '16 940'], ['Coûts propres (€)', '9 000', '4 200', '9 400']] },
    { t: 'À savoir', h: ['Donnée', 'Valeur'], r: [['Coût variable réel', '10,40 €/kg'], ['Dont publicité de lancement en ligne, janvier uniquement', '5 000 €']] }],
  steps: [
    { k: 'calc', t: 'Contribution de chaque canal', f: [['Hôtels et restaurants', 18760, '€', '60 000 − 3 100 × 10,40 − 9 000'], ['Épiceries', 9240, '€', '28 000 − 1 400 × 10,40 − 4 200'], ['En ligne', -780, '€', '16 940 − 800 × 10,40 − 9 400'], ['En ligne, sans la publicité de lancement', 4220, '€', '−780 + 5 000'], ['Taux de contribution des épiceries', 33, '%', '9 240 ÷ 28 000', .06]] },
    { k: 'write', t: 'Donne ton avis', to: 'Solène Vernay', brief: 'Fermer ou garder ? Une position claire, les chiffres qui comptent, et ce qu\'il faut surveiller.',
      rub: ['Position claire dès le début', 'Distingue le −780 € de janvier du +4 220 € hors lancement', 'Explique que la publicité est exceptionnelle', 'Propose un indicateur ou une échéance de suivi', 'Reste compréhensible pour une non-comptable'],
      model: "Bonjour,\n\nJe vous conseille de garder la boutique en ligne et de refaire le point fin avril.\n\nElle a perdu 780 € en janvier, mais ce mois contient 5 000 € de publicité de lancement qui ne se répètera pas. Sans elle, le canal aurait rapporté 4 220 €. La fermer maintenant nous ferait perdre cette contribution alors que nos frais communs resteraient les mêmes.\n\nJe propose de suivre chaque mois son chiffre d'affaires, ses coûts propres et sa contribution. Si elle reste sous 2 000 € en moyenne de février à avril, nous rouvrirons la question. Pour information, les épiceries sont le canal le plus rentable : 33 % de contribution.\n\nBien cordialement," }
  ],
  cv: 'Rentabilité par canal de vente et aide à la décision' },

/* ---------- Semaine 8 ---------- */
{ id: 'm15', s: 7, t: 'Le tableau de bord', de: 'helene', min: 30,
  mail: `Bonjour,\n\nDernière ligne droite. Pour le comité, il me faut les indicateurs de trésorerie au 31 janvier. Base 360 jours.\n\nEt choisis les indicateurs à montrer : Solène ne lira pas une page de quinze chiffres.\n\nHélène`,
  cours: [
    ['BFR', 'Stocks + créances clients − dettes fournisseurs − dettes fiscales et sociales. L\'argent bloqué par l\'activité.'],
    ['Trésorerie nette', 'Fonds de roulement − BFR.'],
    ['Délai clients (DSO)', 'Créances clients TTC ÷ CA annuel TTC × 360.'],
    ['Un bon tableau de bord', 'Peu d\'indicateurs, un objectif pour chacun, et une action possible derrière.']
  ],
  docs: [{ t: 'Bilan simplifié au 31/01/2027', h: ['Poste', 'Montant'], r: [['Fonds de roulement', '62 000'], ['Stocks', '48 000'], ['Créances clients TTC', '132 000'], ['Dettes fournisseurs', '71 000'], ['Dettes fiscales et sociales', '39 000'], ['CA annuel HT', '1 500 000'], ['CA annuel TTC', '1 620 000']] }],
  steps: [
    { k: 'calc', t: 'Calcule les indicateurs', f: [['BFR', 70000, '€', '48 000 + 132 000 − 71 000 − 39 000'], ['BFR en jours de CA HT', 16.8, 'jours', '70 000 ÷ 1 500 000 × 360', .06], ['Trésorerie nette', -8000, '€', '62 000 − 70 000'], ['Délai de paiement des clients', 29.3, 'jours', '132 000 ÷ 1 620 000 × 360', .06], ['Trésorerie gagnée si ce délai baissait de 5 jours', 22500, '€', '1 620 000 ÷ 360 × 5']] },
    { k: 'pick', t: 'Quels indicateurs mets-tu devant la directrice ?', o: [['Chiffre d\'affaires réel contre budget', 1], ['Marge par kilo', 1], ['Trésorerie et prévision à trois mois', 1], ['Délai de paiement des clients', 1], ['Numéro de la dernière facture saisie', 0], ['Solde détaillé de tous les comptes 6', 0]], why: 'Chaque indicateur retenu peut déclencher une décision. Les deux autres sont du détail de travail.' }
  ],
  cv: 'Calcul du BFR, du DSO et choix d\'indicateurs pour un tableau de bord' },

{ id: 'm16', s: 7, t: 'La note au comité', de: 'solene', min: 45,
  mail: `Bonjour,\n\nLe comité se réunit demain. Je vous demande une note d'une page sur le mois de janvier : où en sommes-nous, qu'est-ce qui m'inquiète, qu'est-ce qu'on décide.\n\nJe la lirai dans le taxi. Allez à l'essentiel.\n\nSolène Vernay`,
  cours: [
    ['La règle', 'La conclusion d\'abord, puis les preuves, puis les décisions.'],
    ['Un chiffre, un sens', 'Chaque chiffre est comparé (au budget, au mois d\'avant) et expliqué.'],
    ['Des décisions utiles', 'Qui fait quoi, pour quand.']
  ],
  docs: [{ t: 'Rappel de tes travaux de janvier', h: ['Sujet', 'Chiffre'], r: [['CA café', '104 940 €, budget 103 000 €'], ['Écart sur prix / sur volume', '−4 240 € / +6 180 €'], ['Surcoût café vert', '3 570 €, dont prix 1 912,50 € et quantité 1 657,50 €'], ['Boutique en ligne', '−780 €, +4 220 € hors lancement'], ['Trésorerie nette', '−8 000 €, découvert autorisé 15 000 €'], ['Prévision de trésorerie fin mars', '−27 900 € si l\'ensacheuse est payée comptant']] }],
  steps: [{ k: 'write', t: 'Rédige la note', to: 'Comité de direction', brief: 'Une page au plus : 150 à 300 mots. Situation, alertes, décisions à prendre.', long: 1,
    rub: ['Commence par une conclusion en une ou deux phrases', 'Explique que le CA dépasse le budget grâce au volume mais que le prix a baissé', 'Signale le surcoût du café vert et ses deux causes', 'Alerte sur la trésorerie de fin mars', 'Propose au moins trois décisions avec un responsable et une échéance', 'Une page, sans jargon'],
    model: "Janvier 2027 : les ventes tiennent, la marge et la trésorerie demandent une décision\n\nSituation. Le café a rapporté 104 940 €, soit 1 940 € de plus que prévu. Nous avons vendu 300 kg de plus (+6 180 €), mais à un prix moyen de 19,80 € au lieu de 20,60 € (−4 240 €).\n\nCe qui m'inquiète.\n1. Le café vert a coûté 3 570 € de trop : il est plus cher (1 912,50 €) et nous en avons consommé davantage, à cause d'un lot humide selon l'atelier (1 657,50 €).\n2. La trésorerie nette est à −8 000 €. Sans action, elle atteindrait −27 900 € fin mars, pour 15 000 € de découvert autorisé.\n\nCe qui va mieux qu'il n'y paraît. La boutique en ligne perd 780 €, mais gagnerait 4 220 € sans la publicité de lancement.\n\nDécisions proposées.\n- Financer l'ensacheuse par emprunt : Hélène, avant le 20 février.\n- Valider toute remise supérieure à 3 % : Thomas, dès lundi.\n- Contrôler l'humidité des lots à la réception : Nadia, à partir de la prochaine livraison.\n- Refaire le point sur la boutique en ligne fin avril." }],
  apres: { de: 'helene', s: 'Bilan de ton stage', m: "Voilà, c'est fini !\n\nTu as tenu des comptes, clôturé un exercice, monté un budget et défendu tes chiffres devant la direction. Va voir ton bilan : tes points forts, ce qu'il faut retravailler, et des phrases pour tes entretiens.\n\nUne dernière question, celle qu'on te posera : « Racontez-moi une analyse dont vous êtes fier. » Réponds-moi ici, je te dirai si je t'embauche.\n\nHélène" },
  cv: 'Note de synthèse mensuelle pour un comité de direction' }
];

const COMPTES = { 31: 'Matières premières', 2154: 'Matériel industriel', 28154: 'Amortissement du matériel industriel', 401: 'Fournisseurs', 404: "Fournisseurs d'immobilisations", 4081: 'Fournisseurs, factures non parvenues', 411: 'Clients', 416: 'Clients douteux', 421: 'Personnel, rémunérations dues', 431: 'Sécurité sociale', 4421: 'Prélèvement à la source', 44551: 'TVA à décaisser', 44562: 'TVA déductible sur immobilisations', 44566: 'TVA déductible sur biens et services', 44571: 'TVA collectée', 44586: 'TVA sur factures non parvenues', 486: "Charges constatées d'avance", 487: "Produits constatés d'avance", 491: 'Dépréciation des clients', 512: 'Banque', 601: 'Achats de matières premières', 6031: 'Variation de stock de matières', 6061: 'Énergie, fournitures non stockables', 6064: 'Fournitures administratives', 607: 'Achats de marchandises', 613: 'Locations', 6135: 'Locations mobilières', 616: "Primes d'assurance", 6226: 'Honoraires', 6241: 'Transports sur achats', 6242: 'Transports sur ventes', 627: 'Services bancaires', 635: 'Impôts et taxes', 641: 'Rémunérations du personnel', 645: 'Cotisations sociales', 661: "Charges d'intérêts", 68112: 'Dotations aux amortissements', 68174: 'Dépréciation des créances', 701: 'Ventes de produits finis', 706: 'Prestations de services', 707: 'Ventes de marchandises', 709: 'Remises accordées' };

// Repères pour qui a appris le SYSCOHADA
const SYSCO = [['Achats de marchandises', '601', '607'], ['Achats de matières premières', '602', '601'], ['Banque', '521', '512'], ['Salaires', '661', '641'], ['Charges sociales', '664', '645'], ['TVA collectée', '443', '44571'], ['TVA récupérable', '445', '44566'], ['Ventes de marchandises', '701', '707'], ['Ventes de produits finis', '702', '701']];

const FORMULES = [['Écriture d\'achat', 'D charge + D 44566 = C 401'], ['Écriture de vente', 'D 411 = C vente + C 44571'], ['TVA à payer', 'collectée − déductible − crédit précédent'], ['Marge sur coût variable', 'prix − coût variable'], ['Seuil de rentabilité', 'charges fixes ÷ marge unitaire'], ['Prix plancher', 'coût variable + coûts spécifiques ÷ quantité'], ['Production à prévoir', 'ventes + stock final − stock initial'], ['Écart sur prix', '(prix réel − prix prévu) × quantité réelle'], ['Écart sur quantité', '(quantité réelle − quantité prévue) × prix prévu'], ['EBE', 'valeur ajoutée − taxes − personnel'], ['BFR', 'stocks + clients − dettes d\'exploitation'], ['Délai clients', 'créances TTC ÷ CA TTC × 360']];

if (typeof module !== 'undefined') module.exports = { GENS, SEMAINES, MISSIONS, COMPTES };
