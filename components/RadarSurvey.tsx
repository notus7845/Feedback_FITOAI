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

export interface Scores {
  aroma: number;
  taste: number;
  sweetness: number;
  freshness: number;
  body: number;
  aftertaste: number;
}

interface Axis {
  key: keyof Scores;
  label: string;
  labelKo: string;
  emoji: string;
  description: string;
}

const AXES: Axis[] = [
  { key: 'aroma',      label: 'Aroma',      labelKo: '향',    emoji: '🌸', description: '찻잎의 향기, 아로마 강도' },
  { key: 'taste',      label: 'Taste',      labelKo: '맛',    emoji: '👅', description: '전반적인 풍미의 깊이' },
  { key: 'sweetness',  label: 'Sweetness',  labelKo: '단맛',  emoji: '🍯', description: '자연스러운 달콤함의 정도' },
  { key: 'freshness',  label: 'Freshness',  labelKo: '상쾌함', emoji: '💧', description: '목 넘김의 청량감' },
  { key: 'body',       label: 'Body',       labelKo: '바디감', emoji: '⚖️', description: '입 안에서 느껴지는 무게감' },
  { key: 'aftertaste', label: 'Aftertaste', labelKo: '여운',  emoji: '✨', description: '마신 후 남는 잔향' },
];

const LEVEL_LABELS: Record<number, string> = {
  1: '매우 약함', 2: '매우 약함',
  3: '약함',     4: '약함',
  5: '보통',     6: '보통',
  7: '강함',     8: '강함',
  9: '매우 강함', 10: '매우 강함',
};

interface RadarSurveyProps {
  scores: Scores;
  onChange: (scores: Scores) => void;
  onNext: () => void;
  onBack: () => void;
  selectedTea: string;
}

// Custom dot rendered on the radar so we can see data points
function CustomRadarDot(props: Record<string, unknown>) {
  const { cx, cy } = props as { cx: number; cy: number };
  return <circle cx={cx} cy={cy} r={5} fill="#477033" stroke="#fff" strokeWidth={2} />;
}

export default function RadarSurvey({
  scores,
  onChange,
  onNext,
  onBack,
  selectedTea,
}: RadarSurveyProps) {
  const chartData = AXES.map(({ key, label, labelKo }) => ({
    axis: `${labelKo}\n${label}`,
    value: scores[key],
    fullMark: 10,
  }));

  const handleSlider = useCallback(
    (key: keyof Scores, value: number) => {
      onChange({ ...scores, [key]: value });
    },
    [scores, onChange]
  );

  // Compute progress % for CSS fill on each slider
  const progressPct = (v: number) => ((v - 1) / 9) * 100;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-xs font-semibold text-sage-600 uppercase tracking-wider mb-1">1단계 · 차 경험 기록</p>
        <h2 className="text-xl font-bold text-gray-900">지금 마신 차 어떠셨나요?</h2>
        <p className="text-sm text-gray-500 mt-1">
          <span className="font-medium text-sage-700">{selectedTea}</span>를 마신 느낌을 솔직하게 평가해 주세요
        </p>
      </div>

      {/* Radar Chart */}
      <div className="step-card p-4">
        <div className="h-64 sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={chartData} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
              <PolarGrid
                stroke="#d1d5db"
                gridType="polygon"
              />
              <PolarAngleAxis
                dataKey="axis"
                tick={({ payload, x, y, textAnchor }: {
                  payload: { value: string };
                  x: number;
                  y: number;
                  textAnchor: 'inherit' | 'end' | 'middle' | 'start';
                }) => {
                  const lines = payload.value.split('\n');
                  return (
                    <text x={x} y={y} textAnchor={textAnchor} fill="#4b5563" fontSize={12}>
                      <tspan x={x} dy="-0.4em" fontWeight="600" fill="#374151">
                        {lines[0]}
                      </tspan>
                      <tspan x={x} dy="1.2em" fill="#9ca3af" fontSize={10}>
                        {lines[1]}
                      </tspan>
                    </text>
                  );
                }}
              />
              <PolarRadiusAxis
                angle={90}
                domain={[0, 10]}
                tick={false}
                axisLine={false}
              />
              <Radar
                name="감각 평가"
                dataKey="value"
                stroke="#477033"
                strokeWidth={2.5}
                fill="#477033"
                fillOpacity={0.25}
                dot={<CustomRadarDot />}
                activeDot={{ r: 7, fill: '#477033', stroke: '#fff', strokeWidth: 2 }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Score summary pills */}
        <div className="flex justify-center gap-1.5 flex-wrap mt-1">
          {AXES.map(({ key, labelKo }) => (
            <span key={key} className="px-2 py-0.5 bg-sage-100 text-sage-800 rounded-full text-xs font-semibold">
              {labelKo} {scores[key]}
            </span>
          ))}
        </div>
      </div>

      {/* Sliders */}
      <div className="step-card flex flex-col gap-5">
        <p className="text-sm font-semibold text-gray-700 text-center">
          슬라이더를 조절하여 각 항목을 평가해 주세요
        </p>
        {AXES.map(({ key, labelKo, emoji, description }) => {
          const val = scores[key];
          const pct = progressPct(val);
          return (
            <div key={key}>
              {/* Label row */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{emoji}</span>
                  <div>
                    <span className="text-sm font-semibold text-gray-800">{labelKo}</span>
                    <span className="text-xs text-gray-400 ml-2">{description}</span>
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-lg font-bold text-sage-700 leading-none">{val}</span>
                  <span className="text-xs text-gray-400">{LEVEL_LABELS[val]}</span>
                </div>
              </div>

              {/* Slider */}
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

              {/* Tick labels */}
              <div className="flex justify-between mt-1 px-0.5">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                  <span
                    key={n}
                    className={`text-xs ${n === val ? 'text-sage-700 font-bold' : 'text-gray-300'}`}
                  >
                    {n}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-3">
        <button onClick={onNext} className="btn-primary">
          다음 단계 →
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
