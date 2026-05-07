import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // 환경변수 로딩 확인 (값 마스킹)
  const envCheck = {
    FIREBASE_PROJECT_ID:    !!process.env.FIREBASE_PROJECT_ID,
    FIREBASE_CLIENT_EMAIL:  !!process.env.FIREBASE_CLIENT_EMAIL,
    FIREBASE_PRIVATE_KEY:   !!process.env.FIREBASE_PRIVATE_KEY,
    FIREBASE_DATABASE_URL:  process.env.FIREBASE_DATABASE_URL ?? '❌ NOT SET',
  };

  // Firebase RTDB 직접 쓰기 테스트
  let rtdbResult: unknown = null;
  const dbUrl = process.env.FIREBASE_DATABASE_URL?.replace(/\/$/, '');

  if (dbUrl) {
    try {
      const r = await fetch(`${dbUrl}/debug-test.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ok: true, ts: Date.now() }),
      });
      rtdbResult = await r.json();
    } catch (e) {
      rtdbResult = String(e);
    }
  } else {
    rtdbResult = 'FIREBASE_DATABASE_URL not set';
  }

  return res.status(200).json({ envCheck, rtdbResult });
}
