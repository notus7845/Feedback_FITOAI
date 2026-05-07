import { useState, useRef } from 'react';

interface PhoneInputProps {
  onNext: (phone: string) => void;
}

function formatPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 7) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
}

function isValidPhone(phone: string): boolean {
  return /^010-\d{4}-\d{4}$/.test(phone);
}

export default function PhoneInput({ onNext }: PhoneInputProps) {
  const [phone, setPhone] = useState('');
  const [touched, setTouched] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const isValid = isValidPhone(phone);
  const showError = touched && !isValid;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhone(formatPhone(e.target.value));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (isValid) onNext(phone);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-sage-100 mb-4">
          <span className="text-3xl">🌿</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">FITOAI</h1>
        <p className="text-gray-500 mt-1 text-sm">나만의 티 성향을 분석해 드립니다</p>
      </div>

      {/* Card */}
      <div className="step-card">
        <h2 className="text-lg font-semibold text-gray-800 mb-1">전화번호를 입력해 주세요</h2>
        <p className="text-sm text-gray-500 mb-5">결과 안내 및 중복 참여 방지에 사용됩니다.</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
              전화번호
            </label>
            <input
              ref={inputRef}
              id="phone"
              type="tel"
              inputMode="numeric"
              value={phone}
              onChange={handleChange}
              onBlur={() => setTouched(true)}
              placeholder="010-0000-0000"
              autoComplete="tel"
              className={`w-full px-4 py-4 text-lg rounded-xl border-2 outline-none
                transition-colors duration-200 tracking-widest font-mono
                ${showError
                  ? 'border-red-400 bg-red-50 focus:border-red-500'
                  : isValid
                    ? 'border-sage-400 bg-sage-50 focus:border-sage-500'
                    : 'border-gray-200 bg-gray-50 focus:border-sage-400 focus:bg-white'
                }
              `}
            />
            {showError && (
              <p className="mt-2 text-sm text-red-500 flex items-center gap-1">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                010-XXXX-XXXX 형식으로 입력해 주세요
              </p>
            )}
            {isValid && (
              <p className="mt-2 text-sm text-sage-600 flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                확인되었습니다
              </p>
            )}
          </div>

          <button type="submit" className="btn-primary mt-2">
            다음 →
          </button>
        </form>
      </div>

      <p className="text-center text-xs text-gray-400">
        개인정보는 설문 목적으로만 사용됩니다
      </p>
    </div>
  );
}
