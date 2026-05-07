import * as admin from 'firebase-admin';

export interface SensoryScores {
  aroma: number;
  taste: number;
  sweetness: number;
  freshness: number;
  body: number;
  aftertaste: number;
}

export interface BlendRequirements {
  aroma: number;
  taste: number;
  sweetness: number;
  freshness: number;
  body: number;
  aftertaste: number;
  purposes: string[];
  flavors: string[];
  caffeine: string;
}

export interface SubmissionData {
  email: string;
  tea: string;
  experience: SensoryScores;
  requirements: BlendRequirements;
  created_at: string;
}

function getApp(): admin.app.App {
  if (admin.apps.length > 0) return admin.apps[0]!;

  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const databaseURL = process.env.FIREBASE_DATABASE_URL;

  if (!clientEmail || !privateKey || !databaseURL) {
    throw new Error('Firebase 환경 변수가 설정되지 않았습니다.');
  }

  return admin.initializeApp({
    credential: admin.credential.cert({ clientEmail, privateKey, projectId }),
    databaseURL,
  });
}

export async function saveSubmission(data: SubmissionData): Promise<string> {
  const db = admin.database(getApp());
  const ref = await db.ref('submissions').push({
    ...data,
    timestamp: Date.now(),
  });
  return ref.key!;
}

export async function hasRecentSubmission(email: string): Promise<boolean> {
  try {
    const db = admin.database(getApp());
    const cutoff = Date.now() - 24 * 60 * 60 * 1000;
    const snapshot = await db
      .ref('submissions')
      .orderByChild('email')
      .equalTo(email)
      .once('value');
    if (!snapshot.exists()) return false;
    const data = snapshot.val() as Record<string, { timestamp: number }>;
    return Object.values(data).some((row) => row.timestamp > cutoff);
  } catch {
    return false;
  }
}
