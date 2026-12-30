// Comptes et sauvegarde en ligne (Firebase, projet avant-poste). CONFIG est public par nature : ce sont firestore.rules qui protègent les données.
// Tant que OUVERT vaut false, l'outil marche sans compte, dans le navigateur.
const OUVERT = false; // passer à true quand la connexion et les règles sont actives dans Firebase
const CONFIG = OUVERT && { apiKey: 'AIzaSyDG4UaD04mExjgbrU67ganax1H-LDD3GJE', authDomain: 'avant-poste.firebaseapp.com', projectId: 'avant-poste', appId: '1:311946885037:web:acefc5fb64033a1ead9324' };
const EN_LIGNE = {
  actif: !!CONFIG, moi: null, editeur: '', contact: 'ayemanepro@gmail.com',
  async demarrer(cb) {
    if (!CONFIG) return; const charge = f => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = `https://www.gstatic.com/firebasejs/10.12.2/firebase-${f}-compat.js`; s.onload = ok; s.onerror = ko; document.head.append(s); });
    try { await charge('app'); await Promise.all([charge('auth'), charge('firestore')]); firebase.initializeApp(CONFIG); firebase.auth().languageCode = 'fr'; firebase.auth().onAuthStateChanged(u => { this.moi = u; cb(u); }); } catch (e) { console.warn('Comptes indisponibles', e); }
  },
  doc: uid => firebase.firestore().doc('stages/' + uid),
  inscrire: (m, p) => firebase.auth().createUserWithEmailAndPassword(m, p),
  entrer: (m, p) => firebase.auth().signInWithEmailAndPassword(m, p),
  google: () => firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider()),
  oubli: m => firebase.auth().sendPasswordResetEmail(m),
  sortir: () => firebase.auth().signOut(),
  async effacer() { const u = firebase.auth().currentUser; await this.doc(u.uid).delete(); await u.delete(); },
  message: e => ({ 'auth/email-already-in-use': 'Un compte existe déjà avec cette adresse. Connecte-toi.', 'auth/invalid-email': "Cette adresse mail n'est pas valide.", 'auth/weak-password': 'Choisis un mot de passe plus long.', 'auth/invalid-credential': 'Adresse ou mot de passe incorrect.', 'auth/wrong-password': 'Adresse ou mot de passe incorrect.', 'auth/user-not-found': 'Adresse ou mot de passe incorrect.', 'auth/too-many-requests': 'Trop d\'essais. Réessaie dans quelques minutes.', 'auth/requires-recent-login': 'Par sécurité, reconnecte-toi puis recommence.' }[e?.code] || "Ça n'a pas marché. Vérifie ta connexion et réessaie.")
};
