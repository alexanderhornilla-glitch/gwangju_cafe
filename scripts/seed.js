import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { seedProducts, seedSettings } from '../public/src/data/seed.js';

const projectId = process.env.GC_FIREBASE_PROJECT_ID || process.env.GOOGLE_CLOUD_PROJECT || process.env.GC_EMULATOR_PROJECT_ID;
if (!projectId) {
  console.error('Set GC_FIREBASE_PROJECT_ID to the NEW Firebase project ID.');
  process.exit(1);
}
const emulator = Boolean(process.env.FIRESTORE_EMULATOR_HOST);
initializeApp(emulator ? { projectId } : { projectId, credential: applicationDefault() });
const db = getFirestore();

console.log(`Seeding ${emulator ? 'emulator' : 'Firebase'} project: ${projectId}`);
const batchLimit = 400;
const products = seedProducts();
for (let offset = 0; offset < products.length; offset += batchLimit) {
  const batch = db.batch();
  for (const product of products.slice(offset, offset + batchLimit)) {
    batch.set(db.doc(`products/${product.id}`), { ...product, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  }
  await batch.commit();
}
await db.doc('settings/store').set({ ...seedSettings, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
console.log(`Seeded ${products.length} products and store settings.`);
