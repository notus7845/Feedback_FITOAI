interface ProgressBarProps {
  currentStep: number;
  totalSteps?: number;
}

const STEP_LABELS = ['티 선택', '경험 평가', '요구사항', '최종 확인'];

export default function ProgressBar({ currentStep, totalSteps = 4 }: ProgressBarProps) {
  return (
    <div className="w-full mb-8">
      <div className="flex items-center justify-between relative">
        <div className="absolute top-4 left-0 right-0 h-0.5 bg-gray-200 -z-0" />
        <div
          className="absolute top-4 left-0 h-0.5 bg-sage-500 transition-all duration-500 -z-0"
          style={{ width: `${((currentStep - 1) / (totalSteps - 1)) * 100}%` }}
        />

        {Array.from({ length: totalSteps }, (_, i) => {
          const step = i + 1;
          const isComplete = step < currentStep;
          const isActive = step === currentStep;

          return (
            <div key={step} className="flex flex-col items-center gap-2 z-10">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold
                  transition-all duration-300
                  ${isComplete ? 'bg-sage-500 text-white' : ''}
                  ${isActive ? 'bg-sage-600 text-white ring-4 ring-sage-200' : ''}
                  ${!isComplete && !isActive ? 'bg-white border-2 border-gray-300 text-gray-400' : ''}
                `}
              >
                {isComplete ? (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  step
                )}
              </div>
              <span
                className={`text-xs font-medium hidden sm:block
                  ${isActive ? 'text-sage-700' : 'text-gray-400'}
                `}
              >
                {STEP_LABELS[i]}
              </span>
            </div>
          );
        })}
      </div>

      <p className="sm:hidden text-center text-sm font-medium text-sage-700 mt-3">
        Step {currentStep} / {totalSteps} — {STEP_LABELS[currentStep - 1]}
      </p>
    </div>
  );
}
