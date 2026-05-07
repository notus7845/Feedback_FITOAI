import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from './auth/[...nextauth]';
import {
  saveSubmission,
  hasRecentSubmission,
  type SubmissionData,
  type SensoryScores,
  type BlendRequirements,
} from '@/lib/firebase';

type ApiResponse = { success: boolean; message?: string; id?: string };

const SCORE_KEYS = ['aroma', 'taste', 'sweetness', 'freshness', 'body', 'aftertaste'] as const;
const VALID_CAFFEINE = ['none', 'light', 'moderate', 'strong'] as const;

function validateScores(obj: unknown, label: string): SensoryScores {
  if (typeof obj !== 'object' || obj === null) {
    throw new Error(`${label} 데이터가 없습니다.`);
  }
  const data = obj as Record<string, unknown>;
  const scores: Record<string, number> = {};
  for (const key of SCORE_KEYS) {
    const num = Number(data[key]);
    if (!Number.isInteger(num) || num < 1 || num > 10) {
      throw new Error(`${label}.${key} 값이 올바르지 않습니다 (1–10 사이 정수).`);
    }
    scores[key] = num;
  }
  return scores as unknown as SensoryScores;
}

function validatePayload(email: string, body: Record<string, unknown>): SubmissionData {
  const { tea, created_at, experience, requirements } = body;

  if (typeof tea !== 'string' || !tea.trim()) {
    throw new Error('티 선택이 필요합니다.');
  }

  const expScores = validateScores(experience, '경험');

  if (typeof requirements !== 'object' || requirements === null) {
    throw new Error('요구사항 데이터가 없습니다.');
  }
  const req = requirements as Record<string, unknown>;
  const reqScores = validateScores(req, '요구사항');

  if (!Array.isArray(req.purposes)) {
    throw new Error('purposes 값이 올바르지 않습니다.');
  }
  if (!Array.isArray(req.flavors)) {
    throw new Error('flavors 값이 올바르지 않습니다.');
  }
  if (!VALID_CAFFEINE.includes(req.caffeine as typeof VALID_CAFFEINE[number])) {
    throw new Error('카페인 선호도 값이 올바르지 않습니다.');
  }

  const blendReqs: BlendRequirements = {
    ...reqScores,
    purposes: req.purposes as string[],
    flavors: req.flavors as string[],
    caffeine: req.caffeine as string,
  };

  return {
    email,
    tea: tea.trim(),
    experience: expScores,
    requirements: blendReqs,
    created_at: typeof created_at === 'string' ? created_at : new Date().toISOString(),
  };
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  const session = await getServerSession(req, res, authOptions);
  if (!session?.user?.email) {
    return res.status(401).json({ success: false, message: '로그인이 필요합니다.' });
  }
  const email = session.user.email;

  let data: SubmissionData;
  try {
    data = validatePayload(email, req.body as Record<string, unknown>);
  } catch (err) {
    const message = err instanceof Error ? err.message : '입력값이 올바르지 않습니다.';
    return res.status(400).json({ success: false, message });
  }

  try {
    const duplicate = await hasRecentSubmission(email);
    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: '같은 계정으로 24시간 이내에 이미 참여하셨습니다.',
      });
    }
  } catch {
    // 확인 실패 시 진행
  }

  try {
    const id = await saveSubmission(data);
    return res.status(200).json({ success: true, id });
  } catch (err) {
    console.error('[submit] Firebase error:', err);
    return res.status(500).json({
      success: false,
      message: '데이터 저장 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.',
    });
  }
}
