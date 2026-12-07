/* Firebase adapter: gives app.js the same db / user / sample interface it uses inside Claude. */
const CFG = window.CHQ_CONFIG || {};
const load = () => { const s = document.createElement('script'); s.src = 'app.js'; document.body.appendChild(s); };
const V = '10.14.1', U = m => `https://www.gstatic.com/firebasejs/${V}/firebase-${m}.js`;
let FB = null;
if (CFG.firebase) { try { const [a, b, c] = await Promise.all([import(U('app')), import(U('auth')), import(U('firestore'))]); FB = Object.assign({}, a, b, c); } catch (e) { window.CHQ_SETUP = 'Can\u2019t reach Firebase. Check your internet connection and reload.'; } }
else window.CHQ_SETUP = 'Firebase is not configured yet (config.js).';
if (!FB) load();
else {
  const { initializeApp, getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup, signInWithRedirect, getRedirectResult, GoogleAuthProvider, signOut, initializeFirestore, persistentLocalCache, collection, doc, setDoc, deleteDoc, getDoc, onSnapshot, query, orderBy, limit, runTransaction } = FB;
  const app = initializeApp(CFG.firebase);
  const auth = getAuth(app);
  let fs;
  try { fs = initializeFirestore(app, { localCache: persistentLocalCache() }); } catch (e) { fs = initializeFirestore(app, {}); }
  const code = e => { const c = (e && e.code) || ''; return c.includes('permission') ? 'invalid_argument' : c.includes('resource-exhausted') ? 'resource_exhausted' : c.includes('unavailable') ? 'unavailable' : c || 'unavailable'; };
  const wrapErr = e => { const err = new Error(e && e.message || String(e)); err.code = code(e); return err; };
  const docRef = (ref) => ({
    id: ref.id, path: ref.path,
    get: async () => { const s = await getDoc(ref); return { id: s.id, exists: s.exists(), data: () => s.data(), metadata: s.metadata }; },
    set: d => setDoc(ref, d).catch(e => { throw wrapErr(e); }),
    update: d => setDoc(ref, d, { merge: true }).catch(e => { throw wrapErr(e); }),
    delete: () => deleteDoc(ref).catch(e => { throw wrapErr(e); }),
    acquire: async ({ holder, ttlMs }) => {
      const lease = doc(fs, 'leases', ref.path.replace(/\//g, '__'));
      try {
        return await runTransaction(fs, async tx => {
          const s = await tx.get(lease), now = Date.now();
          if (s.exists() && s.data().exp > now && s.data().holder !== holder) return { acquired: false, expiresAt: new Date(s.data().exp).toISOString() };
          tx.set(lease, { holder, exp: now + (ttlMs || 30000) });
          return { acquired: true, holder };
        });
      } catch (e) { return { acquired: false }; }
    },
    onSnapshot: (next, err) => onSnapshot(ref, s => next({ id: s.id, exists: s.exists(), data: () => s.data(), metadata: s.metadata }), e => err && err(wrapErr(e)))
  });
  const q = (base, parts) => ({
    orderBy: (f, d) => q(base, parts.concat([orderBy(f, d || 'asc')])),
    limit: n => q(base, parts.concat([limit(n)])),
    onSnapshot: (next, err) => onSnapshot(parts.length ? query(base, ...parts) : base, { includeMetadataChanges: false }, s => next({ docs: s.docs, size: s.size, empty: s.empty, metadata: s.metadata }), e => err && err(wrapErr(e)))
  });
  const db = {
    collection: path => { const c = collection(fs, path); return Object.assign(q(c, []), { path, doc: id => docRef(id ? doc(fs, path, id) : doc(c)) }); },
    doc: path => docRef(doc(fs, path))
  };
  let cur = null, ready = false; const subs = [];
  const userNs = {
    id: async () => cur ? cur.uid : null,
    isOwner: async () => !!(cur && CFG.adminEmail && cur.email && cur.email.toLowerCase() === CFG.adminEmail.toLowerCase()),
    canEdit: async () => !!cur, can: async () => !!cur,
    me: async () => ({ id: cur ? cur.uid : null, name: cur ? (cur.displayName || '') : '', email: cur ? cur.email : null }),
    profiles: async ids => Object.fromEntries([].concat(ids).map(id => [id, { id, name: cur && id === cur.uid ? (cur.displayName || '') : '' }]))
  };
  const sample = async (prompt, opts) => {
    if (!CFG.aiProxy) throw new Error('The AI assistant is not connected yet.');
    const token = cur ? await cur.getIdToken() : '';
    const r = await fetch(CFG.aiProxy, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token }, body: JSON.stringify({ prompt, tier: (opts && opts.modelTier) || 'quick' }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || 'The AI assistant is busy. Try again in a minute.');
    return { text: j.text || '' };
  };
  window.claude = { use: async n => n === 'db' ? db : n === 'user' ? userNs : n === 'sample' ? sample : null };
  const mapUser = async u => {
    if (!u) return null;
    const email = (u.email || '').toLowerCase();
    const demo = CFG.demoDomain && email.endsWith('@' + CFG.demoDomain);
    const admin = !!(CFG.adminEmail && email === CFG.adminEmail.toLowerCase());
    if (!demo && !admin && !email.endsWith('@' + CFG.collegeDomain)) { await signOut(auth); window.CHQ_AUTH.lastError = 'Use your @' + CFG.collegeDomain + ' Google account.'; return null; }
    const personId = demo ? email.split('@')[0] : u.uid;
    try { const m = doc(fs, 'users', u.uid); const s = await getDoc(m); if (!s.exists()) await setDoc(m, { personId, email, demo, at: Date.now() }); } catch (e) { console.warn('users map', e); }
    return { uid: u.uid, email, demo, admin, personId, name: u.displayName || '' };
  };
  window.CHQ_AUTH = {
    lastError: '',
    onChange: cb => { subs.push(cb); if (ready) mapUser(cur).then(cb); },
    demo: async (personId, pw) => {
      const email = personId + '@' + CFG.demoDomain;
      try { await signInWithEmailAndPassword(auth, email, pw); }
      catch (e) {
        if (/user-not-found|invalid-credential|invalid-login/.test(e.code || '') && pw === CFG.demoPassword) {
          try { await createUserWithEmailAndPassword(auth, email, pw); } catch (e2) { if (/email-already-in-use/.test(e2.code || '')) throw new Error('Wrong password.'); throw new Error(e2.message); }
        } else if (/wrong-password|invalid-credential|invalid-login/.test(e.code || '')) throw new Error('Wrong password.');
        else throw new Error(e.message);
      }
    },
    google: async () => {
      const p = new GoogleAuthProvider(); p.setCustomParameters({ hd: CFG.collegeDomain, prompt: 'select_account' });
      const standalone = matchMedia('(display-mode: standalone)').matches || /; wv\)|ClubHQ-TWA/.test(navigator.userAgent);
      try { if (standalone) await signInWithRedirect(auth, p); else await signInWithPopup(auth, p); }
      catch (e) { if (/popup-blocked|popup-closed|operation-not-supported/.test(e.code || '')) await signInWithRedirect(auth, p); else throw new Error(e.message); }
    },
    signOut: () => signOut(auth)
  };
  getRedirectResult(auth).catch(e => { window.CHQ_AUTH.lastError = e.message; });
  onAuthStateChanged(auth, async u => { cur = u; ready = true; const m = await mapUser(u); subs.forEach(cb => cb(m)); });
  load();
}
