import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

if (!getApps().length) {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n');
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;

  if (projectId && privateKey && clientEmail) {
    initializeApp({
      credential: cert({
        projectId,
        privateKey,
        clientEmail,
      }),
    });
  } else {
    console.warn('Firebase Admin credentials missing — Firestore writes will be skipped.');
    initializeApp({ projectId: projectId || 'demo-project' });
  }
}

export const adminDb = getFirestore();
