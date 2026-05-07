'use client';
import { useState } from 'react';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
  PolarRadiusAxis,
  Legend,
} from 'recharts';
import type { Scores } from './RadarSurvey';

const SCORE_KEYS: (keyof Scores)[] = ['aroma', 'taste', 'sweetness', 'freshness', 'body', 'aftertaste'];

const AXIS_LABELS: Record<keyof Scores, { ko: string; emoji: string }> = {
  aroma:      { ko: '향',     emoji: '🌸' },
  taste:      { ko: '맛',     emoji: '👅' },
  sweetness:  { ko: '단맛',   emoji: '🍯' },
  freshness:  { ko: '상쾌함', emoji: '💧' },
  body:       { ko: '바디감', emoji: '⚖️' },
  aftertaste: { ko: '여운',   emoji: '✨' },
};

const PURPOSE_LABELS: Record<string, { label: string; emoji: string }> = {
  relax:     { label: '릴랙스',   emoji: '💆' },
  focus:     { label: '집중력',   emoji: '🎯' },
  energy:    { label: '활력',     emoji: '⚡' },
  digestive: { label: '소화',     emoji: '🍃' },
  sleep:     { label: '숙면',     emoji: '😴' },
  refresh:   { label: '기분전환', emoji: '🌟' },
};

const FLAVOR_LABELS: Record<string, { label: string; emoji: string }> = {
  floral: { label: '플로럴',   emoji: '🌸' },
  fruity: { label: '프루티',   emoji: '🍋' },
  herbal: { label: '허브',     emoji: '🌿' },
  minty:  { label: '민트',     emoji: '❄️' },
  woody:  { label: '우디',     emoji: '🌳' },
  spicy:  { label: '스파이시', emoji: '🌶️' },
};

const CAFFEINE_LABELS: Record<string, { label: string; emoji: string }> = {
  none:     { label: '무카페인', emoji: '✨' },
  light:    { label: '약함',    emoji: '🌱' },
  moderate: { label: '보통',    emoji: '🍃' },
  strong:   { label: '강함',    emoji: '⚡' },
};

interface ReviewSubmitProps {
  email: string;
  tea: string;
  experience: Scores;
  desired: Scores;
  purposes: string[];
  flavors: string[];
  caffeine: string;
  onBack: () => void;
  onSuccess: () => void;
}

export default function ReviewSubmit({
  email,
  tea,
  experience,
  desired,
  purposes,
  flavors,
  caffeine,
  onBack,
  onSuccess,
}: ReviewSubmitProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const combinedData = SCORE_KEYS.map((key) => ({
    axis: AXIS_LABELS[key].ko,
    경험: experience[key],
    희망: desired[key],
  }));

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tea,
          experience,
          requirements: {
            ...desired,
            purposes,
            flavors,
            caffeine,
          },
          created_at: new Date().toISOString(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || '오류가 발생했습니다. 다시 시도해 주세요.');
        return;
      }
      onSuccess();
    } catch {
      setError('네트워크 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-xl font-bold text-gray-900">최종 확인</h2>
        <p className="text-sm text-gray-500 mt-1">입력 내용을 확인하고 제출해 주세요</p>
      </div>

      {/* Info */}
      <div className="step-card flex flex-col gap-0 divide-y divide-gray-100">
        <div className="flex items-center gap-3 py-3">
          <div className="w-8 h-8 rounded-lg bg-sage-100 flex items-center justify-center text-sm">✉️</div>
          <div className="min-w-0">
            <p className="text-xs text-gray-400 uppercase tracking-wide">Google 계정</p>
            <p className="font-semibold text-gray-800 text-sm truncate">{email}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 py-3">
          <div className="w-8 h-8 rounded-lg bg-sage-100 flex items-center justify-center text-sm">🍵</div>
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide">선택한 티</p>
            <p className="font-semibold text-gray-800">{tea}</p>
          </div>
        </div>
      </div>

      {/* Comparison Radar */}
      <div className="step-card p-4">
        <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">경험 vs 희망 프로필</p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={combinedData} margin={{ top: 10, right: 24, bottom: 10, left: 24 }}>
              <PolarGrid stroke="#d1d5db" gridType="polygon" />
              <PolarAngleAxis
                dataKey="axis"
                tick={{ fill: '#4b5563', fontSize: 12, fontWeight: 600 }}
              />
              <PolarRadiusAxis angle={90} domain={[0, 10]} tick={false} axisLine={false} />
              <Radar
                name="경험"
                dataKey="경험"
                stroke="#477033"
                strokeWidth={2}
                fill="#477033"
                fillOpacity={0.2}
                dot={{ r: 3, fill: '#477033', stroke: '#fff', strokeWidth: 1.5 }}
              />
              <Radar
                name="희망"
                dataKey="희망"
                stroke="#2563eb"
                strokeWidth={2}
                fill="#2563eb"
                fillOpacity={0.2}
                dot={{ r: 3, fill: '#2563eb', stroke: '#fff', strokeWidth: 1.5 }}
              />
              <Legend
                iconType="circle"
                iconSize={8}
                formatter={(value) => (
                  <span className="text-xs text-gray-600">{value}</span>
                )}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Comparison grid */}
        <div className="mt-3 flex flex-col gap-2">
          {SCORE_KEYS.map((key) => {
            const exp = experience[key];
            const des = desired[key];
            const diff = des - exp;
            return (
              <div key={key} className="flex items-center gap-2">
                <span className="text-base w-5">{AXIS_LABELS[key].emoji}</span>
                <span className="text-xs text-gray-600 w-12">{AXIS_LABELS[key].ko}</span>
                <div className="flex-1 flex items-center gap-2">
                  <span className="text-sm font-semibold text-sage-700 w-5 text-right">{exp}</span>
                  <span className="text-gray-300 text-xs">→</span>
                  <span className="text-sm font-semibold text-blue-600 w-5">{des}</span>
                </div>
                <span className={`text-xs font-semibold w-10 text-right
                  ${diff > 0 ? 'text-blue-500' : diff < 0 ? 'text-orange-400' : 'text-gray-300'}`}>
                  {diff > 0 ? `+${diff}` : diff < 0 ? `${diff}` : '='}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Requirements summary */}
      <div className="step-card p-4 flex flex-col gap-4">
        <p className="text-xs text-gray-400 uppercase tracking-wide">블렌딩 요구사항</p>

        {purposes.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-gray-500 mb-2">목적</p>
            <div className="flex flex-wrap gap-1.5">
              {purposes.map((id) => {
                const p = PURPOSE_LABELS[id];
                return p ? (
                  <span key={id} className="flex items-center gap-1 px-2.5 py-1 bg-sage-50 text-sage-800 rounded-full text-xs font-medium">
                    {p.emoji} {p.label}
                  </span>
                ) : null;
              })}
            </div>
          </div>
        )}

        {flavors.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-gray-500 mb-2">향미</p>
            <div className="flex flex-wrap gap-1.5">
              {flavors.map((id) => {
                const f = FLAVOR_LABELS[id];
                return f ? (
                  <span key={id} className="flex items-center gap-1 px-2.5 py-1 bg-sage-50 text-sage-800 rounded-full text-xs font-medium">
                    {f.emoji} {f.label}
                  </span>
                ) : null;
              })}
            </div>
          </div>
        )}

        {purposes.length === 0 && flavors.length === 0 && (
          <p className="text-xs text-gray-400">선택한 목적/향미 없음</p>
        )}

        <div>
          <p className="text-xs font-semibold text-gray-500 mb-2">카페인</p>
          {(() => {
            const c = CAFFEINE_LABELS[caffeine];
            return c ? (
              <span className="flex items-center gap-1 px-2.5 py-1 bg-sage-50 text-sage-800 rounded-full text-xs font-medium w-fit">
                {c.emoji} {c.label}
              </span>
            ) : null;
          })()}
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
          <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </div>
      )}

      <div className="flex flex-col gap-3">
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="btn-primary flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              분석 중...
            </>
          ) : (
            '제출하기 🌿'
          )}
        </button>
        <button
          type="button"
          onClick={onBack}
          disabled={loading}
          className="w-full py-3 text-gray-500 text-sm font-medium hover:text-gray-700 transition-colors disabled:opacity-50"
        >
          ← 이전으로
        </button>
      </div>
    </div>
  );
}
