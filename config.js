/* ClubHQ standalone configuration. The Firebase web config is public by design; access is controlled by firestore.rules. */
window.CHQ_CONFIG = {
  firebase: null, // paste the firebaseConfig object from Firebase console here
  adminEmail: '', // the @iimraipur.ac.in account that administers ClubHQ
  collegeDomain: 'iimraipur.ac.in',
  demoDomain: 'demo.clubhq.app', // sample accounts sign in as <personId>@demo.clubhq.app
  demoPassword: 'clubhq2026',
  aiProxy: '', // Cloudflare Worker URL for the AI assistant, e.g. https://clubhq-ai.<name>.workers.dev
  apkUrl: 'https://github.com/suvamtripathy17-del/suvamtripathy17-del.github.io/releases/latest/download/ClubHQ.apk'
};
