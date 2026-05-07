interface SuccessScreenProps {
  email: string;
  tea: string;
}

export default function SuccessScreen({ email, tea }: SuccessScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center gap-6 px-4">
      {/* Animated icon */}
      <div className="relative">
        <div className="w-28 h-28 rounded-full bg-sage-100 flex items-center justify-center">
          <span className="text-6xl animate-bounce">🌿</span>
        </div>
        <div className="absolute -bottom-2 -right-2 w-10 h-10 rounded-full bg-sage-500 flex items-center justify-center shadow-lg">
          <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
        </div>
      </div>

      {/* Message */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 leading-tight">
          당신의 티 성향이
          <br />
          분석되었습니다 🌿
        </h2>
        <p className="text-gray-500 mt-3 text-sm leading-relaxed max-w-xs mx-auto">
          <span className="font-medium text-sage-700">{tea}</span>에 대한 감각 데이터가
          성공적으로 저장되었습니다.
          <br />
          FITOAI 팀이 곧 분석 결과를 안내해 드릴게요.
        </p>
      </div>

      {/* Account chip */}
      <div className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-sage-200 rounded-full shadow-sm max-w-xs">
        <span className="text-xs text-gray-500 flex-shrink-0">제출 계정</span>
        <span className="text-sm font-medium text-sage-700 truncate">{email}</span>
      </div>

      {/* Note */}
      <div className="max-w-xs mx-auto p-4 bg-cream-100 border border-cream-300 rounded-2xl">
        <p className="text-xs text-gray-600 leading-relaxed">
          🍵 평가해 주신 티 성향 데이터는 FITOAI 퍼스널 블렌딩 서비스 개선에 소중하게
          활용됩니다. 감사합니다!
        </p>
      </div>
    </div>
  );
}
