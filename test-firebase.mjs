// Firebase Realtime Database 연결 테스트
// 실행: "/mnt/c/Program Files/nodejs/node.exe" test-firebase.mjs

import { readFileSync } from 'fs';

const envRaw = readFileSync('.env.local', 'utf-8');
const env = {};
for (const line of envRaw.split('\n')) {
  const match = line.match(/^([^#=][^=]*)=(.*)$/);
  if (match) env[match[1].trim()] = match[2].trim().replace(/^"(.*)"$/s, '$1');
}

const DB = env.FIREBASE_DATABASE_URL.replace(/\/$/, '');
console.log('🔌 Firebase Realtime DB 연결 테스트');
console.log('   DB URL:', DB);

// ── 쓰기 ──────────────────────────────────────
const writeRes = await fetch(`${DB}/submissions.json`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    phone:      '010-1234-5678',
    tea:        'Relax Mint Tea',
    aroma: 4, taste: 3, sweetness: 2, freshness: 5, body: 3, aftertaste: 4,
    created_at: new Date().toISOString(),
    timestamp:  Date.now(),
    _isTest:    true,
  }),
});

if (!writeRes.ok) {
  console.error('❌ 쓰기 실패:', await writeRes.json());
  process.exit(1);
}
const { name: key } = await writeRes.json();
console.log('✅ 쓰기 성공! 키:', key);

// ── 읽기 ──────────────────────────────────────
const readRes = await fetch(`${DB}/submissions/${key}.json`);
const doc = await readRes.json();
console.log('✅ 읽기 성공! phone:', doc.phone, '/ tea:', doc.tea);

// ── 중복 확인 쿼리 ────────────────────────────
const queryRes = await fetch(
  `${DB}/submissions.json?orderBy="phone"&equalTo="010-1234-5678"`
);
const found = await queryRes.json();
console.log('✅ 쿼리 성공! 결과 수:', Object.keys(found ?? {}).length);

// ── 정리 ─────────────────────────────────────
await fetch(`${DB}/submissions/${key}.json`, { method: 'DELETE' });
console.log('🧹 테스트 문서 삭제 완료');
console.log('\n🎉 Firebase Realtime DB 연동 완료!');
