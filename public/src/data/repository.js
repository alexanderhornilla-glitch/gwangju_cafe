import { environment } from '../config/environment.js';
import { DemoDatabase } from './local-db.js';
import { FirebaseDatabase } from './firebase/firebase-database.js';

export const repository = environment.dataMode === 'firebase'
  ? new FirebaseDatabase(environment.firebaseConfig, environment.functionsRegion)
  : new DemoDatabase();
