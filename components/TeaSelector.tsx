import { useState } from 'react';

interface Tea {
  id: string;
  name: string;
  nameKo: string;
  description: string;
  emoji: string;
  tags: string[];
  color: string;
}

const TEAS: Tea[] = [
  {
    id: 'relax-mint',
    name: 'Relax Mint Tea',
    nameKo: '릴렉스 민트티',
    description: '상쾌한 페퍼민트와 스피어민트의 조화로 몸과 마음의 긴장을 풀어줍니다.',
    emoji: '🌿',
    tags: ['진정', '상쾌함', '소화'],
    color: 'bg-emerald-50 border-emerald-300',
  },
  {
    id: 'calm-chamomile',
    name: 'Calm Chamomile Tea',
    nameKo: '캄 캐모마일티',
    description: '달콤하고 은은한 캐모마일 꽃향기로 편안한 수면을 도와줍니다.',
    emoji: '🌼',
    tags: ['수면', '안정', '달콤함'],
    color: 'bg-amber-50 border-amber-300',
  },
  {
    id: 'focus-herb',
    name: 'Focus Herb Blend',
    nameKo: '포커스 허브 블렌드',
    description: '로즈마리와 바질의 허브향이 집중력과 에너지를 높여줍니다.',
    emoji: '🌱',
    tags: ['집중력', '에너지', '허브'],
    color: 'bg-lime-50 border-lime-300',
  },
  {
    id: 'energy-green',
    name: 'Energize Green Tea',
    nameKo: '에너자이즈 그린티',
    description: '고산지대 유기농 녹차로 맑고 선명한 에너지를 채워드립니다.',
    emoji: '🍵',
    tags: ['활력', '항산화', '청명함'],
    color: 'bg-green-50 border-green-300',
  },
  {
    id: 'sleep-lavender',
    name: 'Sleep Well Lavender',
    nameKo: '슬립웰 라벤더티',
    description: '프로방스 라벤더와 발레리안 루트가 깊고 편안한 숙면을 선사합니다.',
    emoji: '💜',
    tags: ['숙면', '릴렉스', '플로럴'],
    color: 'bg-purple-50 border-purple-300',
  },
];

interface TeaSelectorProps {
  onNext: (tea: string) => void;
  onBack: () => void;
  showBack?: boolean;
}

export default function TeaSelector({ onNext, onBack, showBack = true }: TeaSelectorProps) {
  const [selected, setSelected] = useState<string>('');

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-xl font-bold text-gray-900">티를 선택해 주세요</h2>
        <p className="text-sm text-gray-500 mt-1">오늘 테스트할 FITOAI 티를 골라주세요</p>
      </div>

      {/* Tea list */}
      <div className="flex flex-col gap-3">
        {TEAS.map((tea) => {
          const isSelected = selected === tea.id;
          return (
            <button
              key={tea.id}
              type="button"
              onClick={() => setSelected(tea.id)}
              className={`tea-card text-left ${isSelected ? 'selected' : ''}`}
            >
              {/* Emoji */}
              <div
                className={`flex-shrink-0 w-14 h-14 rounded-xl flex items-center justify-center text-3xl
                  ${isSelected ? 'bg-sage-100' : 'bg-gray-100'}
                `}
              >
                {tea.emoji}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-gray-900 text-sm leading-tight">{tea.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{tea.nameKo}</p>
                  </div>
                  {/* Selection indicator */}
                  <div
                    className={`flex-shrink-0 w-5 h-5 rounded-full border-2 mt-0.5
                      transition-all duration-200
                      ${isSelected
                        ? 'border-sage-500 bg-sage-500'
                        : 'border-gray-300 bg-white'
                      }
                    `}
                  >
                    {isSelected && (
                      <svg className="w-full h-full text-white p-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                </div>
                <p className="text-xs text-gray-600 mt-1 leading-relaxed line-clamp-2">
                  {tea.description}
                </p>
                {/* Tags */}
                <div className="flex gap-1.5 mt-2 flex-wrap">
                  {tea.tags.map((tag) => (
                    <span
                      key={tag}
                      className={`px-2 py-0.5 rounded-full text-xs font-medium
                        ${isSelected ? 'bg-sage-200 text-sage-800' : 'bg-gray-100 text-gray-600'}
                      `}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-3 pt-2">
        <button
          onClick={() => {
            if (selected) {
              const tea = TEAS.find((t) => t.id === selected)!;
              onNext(tea.name);
            }
          }}
          disabled={!selected}
          className="btn-primary"
        >
          설문 시작 →
        </button>
        {showBack && (
          <button
            type="button"
            onClick={onBack}
            className="w-full py-3 text-gray-500 text-sm font-medium hover:text-gray-700 transition-colors"
          >
            ← 이전으로
          </button>
        )}
      </div>
    </div>
  );
}
