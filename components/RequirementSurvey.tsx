'use client';
import { useCallback } from 'react';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
  PolarRadiusAxis,
} from 'recharts';
import type { Scores } from './RadarSurvey';

export interface Requirements {
  desired: Scores;
  purposes: string[];
  flavors: string[];
  caffeine: string;
}

const AXES: { key: keyof Scores; labelKo: string; emoji: string; description: string }[] = [
  { key: 'aroma',      labelKo: '향',     emoji: '🌸', description: '원하는 향기 강도' },
  { key: 'taste',      labelKo: '맛',     emoji: '👅', description: '원하는 풍미 깊이' },
  { key: 'sweetness',  labelKo: '단맛',   emoji: '🍯', description: '원하는 달콤함 정도' },
  { key: 'freshness',  labelKo: '상쾌함', emoji: '💧', description: '원하는 청량감' },
  { key: 'body',       labelKo: '바디감', emoji: '⚖️', description: '원하는 무게감' },
  { key: 'aftertaste', labelKo: '여운',   emoji: '✨', description: '원하는 잔향 길이' },
];

const LEVEL_LABELS: Record<number, string> = {
  1: '매우 약함', 2: '매우 약함',
  3: '약함',     4: '약함',
  5: '보통',     6: '보통',
  7: '강함',     8: '강함',
  9: '매우 강함', 10: '매우 강함',
};

const PURPOSES = [
  { id: 'relax',     label: '릴랙스',   emoji: '💆' },
  { id: 'focus',     label: '집중력',   emoji: '🎯' },
  { id: 'energy',    label: '활력',     emoji: '⚡' },
  { id: 'digestive', label: '소화',     emoji: '🍃' },
  { id: 'sleep',     label: '숙면',     emoji: '😴' },
  { id: 'refresh',   label: '기분전환', emoji: '🌟' },
];

const FLAVORS = [
  { id: 'floral',  label: '플로럴',   emoji: '🌸' },
  { id: 'fruity',  label: '프루티',   emoji: '🍋' },
  { id: 'herbal',  label: '허브',     emoji: '🌿' },
  { id: 'minty',   label: '민트',     emoji: '❄️' },
  { id: 'woody',   label: '우디',     emoji: '🌳' },
  { id: 'spicy',   label: '스파이시', emoji: '🌶️' },
];

const CAFFEINE_OPTIONS = [
  { id: 'none',     label: '무카페인', emoji: '✨' },
  { id: 'light',    label: '약함',    emoji: '🌱' },
  { id: 'moderate', label: '보통',    emoji: '🍃' },
  { id: 'strong',   label: '강함',    emoji: '⚡' },
];

interface RequirementSurveyProps {
  desired: Scores;
  onDesiredChange: (s: Scores) => void;
  purposes: string[];
  onPurposesChange: (p: string[]) => void;
  flavors: string[];
  onFlavorsChange: (f: string[]) => void;
  caffeine: string;
  onCaffeineChange: (c: string) => void;
  onNext: () => void;
  onBack: () => void;
}

function CustomDot(props: Record<string, unknown>) {
  const { cx, cy } = props as { cx: number; cy: number };
  return <circle cx={cx} cy={cy} r={5} fill="#2563eb" stroke="#fff" strokeWidth={2} />;
}

export default function RequirementSurvey({
  desired, onDesiredChange,
  purposes, onPurposesChange,
  flavors, onFlavorsChange,
  caffeine, onCaffeineChange,
  onNext, onBack,
}: RequirementSurveyProps) {
  const chartData = AXES.map(({ key, labelKo }) => ({
    axis: labelKo,
    value: desired[key],
    fullMark: 10,
  }));

  const progressPct = (v: number) => ((v - 1) / 9) * 100;

  const handleSlider = useCallback(
    (key: keyof Scores, value: number) => {
      onDesiredChange({ ...desired, [key]: value });
    },
    [desired, onDesiredChange]
  );

  const togglePurpose = (id: string) =>
    onPurposesChange(
      purposes.includes(id) ? purposes.filter((p) => p !== id) : [...purposes, id]
    );

  const toggleFlavor = (id: string) =>
    onFlavorsChange(
      flavors.includes(id) ? flavors.filter((f) => f !== id) : [...flavors, id]
    );

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider mb-1">2단계 · 블렌딩 요구사항</p>
        <h2 className="text-xl font-bold text-gray-900">나만의 블렌딩 티</h2>
        <p className="text-sm text-gray-500 mt-1">원하는 티의 특성을 알려주세요</p>
      </div>

      {/* Section 1: Desired sensory profile */}
      <div className="step-card p-4">
        <p className="text-sm font-semibold text-gray-700 mb-4">원하는 향미 프로필</p>

        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={chartData} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
              <PolarGrid stroke="#dbeafe" gridType="polygon" />
              <PolarAngleAxis
                dataKey="axis"
                tick={{ fill: '#4b5563', fontSize: 12, fontWeight: 600 }}
              />
              <PolarRadiusAxis angle={90} domain={[0, 10]} tick={false} axisLine={false} />
              <Radar
                name="원하는 프로필"
                dataKey="value"
                stroke="#2563eb"
                strokeWidth={2.5}
                fill="#2563eb"
                fillOpacity={0.2}
                dot={<CustomDot />}
                activeDot={{ r: 7, fill: '#2563eb', stroke: '#fff', strokeWidth: 2 }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Score pills */}
        <div className="flex justify-center gap-1.5 flex-wrap mt-1">
          {AXES.map(({ key, labelKo }) => (
            <span key={key} className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xs font-semibold">
              {labelKo} {desired[key]}
            </span>
          ))}
        </div>

        {/* Sliders */}
        <div className="flex flex-col gap-5 mt-4">
          {AXES.map(({ key, labelKo, emoji, description }) => {
            const val = desired[key];
            const pct = progressPct(val);
            return (
              <div key={key}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{emoji}</span>
                    <div>
                      <span className="text-sm font-semibold text-gray-800">{labelKo}</span>
                      <span className="text-xs text-gray-400 ml-2">{description}</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-lg font-bold text-blue-600 leading-none">{val}</span>
                    <span className="text-xs text-gray-400">{LEVEL_LABELS[val]}</span>
                  </div>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  value={val}
                  onChange={(e) => handleSlider(key, parseInt(e.target.value, 10))}
                  className="range-slider"
                  style={{ '--progress': `${pct}%` } as React.CSSProperties}
                  aria-label={labelKo}
                />
                <div className="flex justify-between mt-1 px-0.5">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                    <span key={n} className={`text-xs ${n === val ? 'text-blue-600 font-bold' : 'text-gray-300'}`}>
                      {n}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Section 2: Purpose */}
      <div className="step-card p-4">
        <p className="text-sm font-semibold text-gray-700 mb-1">티를 마시는 목적</p>
        <p className="text-xs text-gray-400 mb-3">복수 선택 가능</p>
        <div className="flex flex-wrap gap-2">
          {PURPOSES.map(({ id, label, emoji }) => (
            <button
              key={id}
              type="button"
              onClick={() => togglePurpose(id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-medium transition-all
                ${purposes.includes(id)
                  ? 'bg-sage-600 text-white shadow-sm scale-105'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
            >
              <span>{emoji}</span>
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Section 3: Flavors */}
      <div className="step-card p-4">
        <p className="text-sm font-semibold text-gray-700 mb-1">선호하는 향미</p>
        <p className="text-xs text-gray-400 mb-3">복수 선택 가능</p>
        <div className="flex flex-wrap gap-2">
          {FLAVORS.map(({ id, label, emoji }) => (
            <button
              key={id}
              type="button"
              onClick={() => toggleFlavor(id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-medium transition-all
                ${flavors.includes(id)
                  ? 'bg-sage-600 text-white shadow-sm scale-105'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
            >
              <span>{emoji}</span>
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Section 4: Caffeine */}
      <div className="step-card p-4">
        <p className="text-sm font-semibold text-gray-700 mb-3">카페인 선호도</p>
        <div className="grid grid-cols-4 gap-2">
          {CAFFEINE_OPTIONS.map(({ id, label, emoji }) => (
            <button
              key={id}
              type="button"
              onClick={() => onCaffeineChange(id)}
              className={`flex flex-col items-center gap-1.5 py-3 px-1 rounded-xl text-sm font-medium transition-all
                ${caffeine === id
                  ? 'bg-sage-600 text-white shadow-sm scale-105'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
            >
              <span className="text-xl">{emoji}</span>
              <span className="text-xs">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-3">
        <button onClick={onNext} className="btn-primary">
          결과 확인 →
        </button>
        <button
          type="button"
          onClick={onBack}
          className="w-full py-3 text-gray-500 text-sm font-medium hover:text-gray-700 transition-colors"
        >
          ← 이전으로
        </button>
      </div>
    </div>
  );
}
