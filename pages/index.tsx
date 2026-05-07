import { useState } from 'react';
import { useSession } from 'next-auth/react';
import ProgressBar from '@/components/ProgressBar';
import GoogleLogin from '@/components/GoogleLogin';
import TeaSelector from '@/components/TeaSelector';
import RadarSurvey, { type Scores } from '@/components/RadarSurvey';
import RequirementSurvey from '@/components/RequirementSurvey';
import ReviewSubmit from '@/components/ReviewSubmit';
import SuccessScreen from '@/components/SuccessScreen';

const DEFAULT_SCORES: Scores = {
  aroma: 5,
  taste: 5,
  sweetness: 5,
  freshness: 5,
  body: 5,
  aftertaste: 5,
};

export default function Home() {
  const { data: session, status } = useSession();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [tea, setTea] = useState('');
  const [experience, setExperience] = useState<Scores>(DEFAULT_SCORES);
  const [desired, setDesired] = useState<Scores>(DEFAULT_SCORES);
  const [purposes, setPurposes] = useState<string[]>([]);
  const [flavors, setFlavors] = useState<string[]>([]);
  const [caffeine, setCaffeine] = useState('moderate');
  const [submitted, setSubmitted] = useState(false);

  const next = () => setStep((s) => Math.min(s + 1, 4) as 1 | 2 | 3 | 4);
  const back = () => setStep((s) => Math.max(s - 1, 1) as 1 | 2 | 3 | 4);

  const email = session?.user?.email ?? '';

  return (
    <div className="min-h-screen bg-cream-100 flex flex-col">
      <header className="sticky top-0 z-20 bg-cream-100/90 backdrop-blur-sm border-b border-cream-200 px-4 py-3">
        <div className="max-w-lg mx-auto flex items-center gap-3">
          <span className="text-2xl">🌿</span>
          <span className="font-bold text-sage-800 text-lg tracking-tight">FITOAI</span>
          <span className="ml-auto text-xs text-gray-400 font-medium">개인 맞춤 블렌딩 티</span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-lg mx-auto px-4 py-6 pb-10">
        {status === 'loading' && (
          <div className="flex items-center justify-center min-h-[60vh]">
            <svg className="animate-spin w-8 h-8 text-sage-500" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
          </div>
        )}

        {status === 'unauthenticated' && <GoogleLogin />}

        {status === 'authenticated' && (
          <>
            {submitted ? (
              <SuccessScreen email={email} tea={tea} />
            ) : (
              <>
                <ProgressBar currentStep={step} />

                <div key={step} className="animate-[fadeSlide_0.3s_ease_both]">
                  {step === 1 && (
                    <TeaSelector
                      onNext={(t) => { setTea(t); next(); }}
                      onBack={back}
                      showBack={false}
                    />
                  )}
                  {step === 2 && (
                    <RadarSurvey
                      scores={experience}
                      onChange={setExperience}
                      onNext={next}
                      onBack={back}
                      selectedTea={tea}
                    />
                  )}
                  {step === 3 && (
                    <RequirementSurvey
                      desired={desired}
                      onDesiredChange={setDesired}
                      purposes={purposes}
                      onPurposesChange={setPurposes}
                      flavors={flavors}
                      onFlavorsChange={setFlavors}
                      caffeine={caffeine}
                      onCaffeineChange={setCaffeine}
                      onNext={next}
                      onBack={back}
                    />
                  )}
                  {step === 4 && (
                    <ReviewSubmit
                      email={email}
                      tea={tea}
                      experience={experience}
                      desired={desired}
                      purposes={purposes}
                      flavors={flavors}
                      caffeine={caffeine}
                      onBack={back}
                      onSuccess={() => setSubmitted(true)}
                    />
                  )}
                </div>
              </>
            )}
          </>
        )}
      </main>

      <footer className="text-center py-4 text-xs text-gray-400">
        © {new Date().getFullYear()} FITOAI — Personalized Tea Blending
      </footer>

      <style jsx global>{`
        @keyframes fadeSlide {
          from { opacity: 0; transform: translateX(20px); }
          to   { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </div>
  );
}
