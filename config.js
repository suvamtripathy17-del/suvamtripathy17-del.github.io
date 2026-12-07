/* ClubHQ standalone configuration. The Firebase web config is public by design; access is controlled by firestore.rules. */
window.CHQ_CONFIG = {
  firebase: {
    apiKey: 'AIzaSyAUmbP__Jm52DEwzmzZz2tvwuwxCdn5vxE',
    authDomain: 'clubhq-iimr.firebaseapp.com',
    projectId: 'clubhq-iimr',
    storageBucket: 'clubhq-iimr.firebasestorage.app',
    messagingSenderId: '653025178862',
    appId: '1:653025178862:web:9b928c604a4ebad375efff'
  },
  adminEmail: '26mba385@iimraipur.ac.in', // the @iimraipur.ac.in account that administers ClubHQ
  collegeDomain: 'iimraipur.ac.in',
  demoDomain: 'demo.clubhq.app', // sample accounts sign in as <personId>@demo.clubhq.app
  demoPassword: 'clubhq2026',
  aiProxy: '', // Cloudflare Worker URL for the AI assistant, e.g. https://clubhq-ai.<name>.workers.dev
  apkUrl: 'https://github.com/suvamtripathy17-del/suvamtripathy17-del.github.io/releases/latest/download/ClubHQ.apk'
};
