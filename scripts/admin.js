import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

const email = process.argv[2];
const projectId = process.env.GC_FIREBASE_PROJECT_ID || process.env.GOOGLE_CLOUD_PROJECT || process.env.GC_EMULATOR_PROJECT_ID;
if (!email || !projectId) {
  console.error('Usage: GC_FIREBASE_PROJECT_ID=<NEW_PROJECT> npm run set-admin -- admin@example.com');
  process.exit(1);
}
const authEmulator = Boolean(process.env.FIREBASE_AUTH_EMULATOR_HOST);
initializeApp(authEmulator ? { projectId } : { projectId, credential: applicationDefault() });
const auth = getAuth();
const db = getFirestore();
const user = await auth.getUserByEmail(email);
await auth.setCustomUserClaims(user.uid, { role: 'admin' });
await db.doc(`users/${user.uid}`).set({ email:user.email, name:user.displayName || 'Administrator', phone:'', role:'admin', active:true, updatedAt:FieldValue.serverTimestamp(), createdAt:FieldValue.serverTimestamp() }, { merge:true });
console.log(`Admin role granted to ${email} in ${projectId}.`);
