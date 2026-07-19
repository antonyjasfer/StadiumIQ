'use client';

interface Props {
  value: string;
  onChange: (lang: string) => void;
}

const LANGUAGES = [
  { code: 'EN', flag: '🇬🇧' },
  { code: 'ES', flag: '🇪🇸' },
  { code: 'FR', flag: '🇫🇷' },
  { code: 'AR', flag: '🇸🇦' },
  { code: 'PT', flag: '🇧🇷' },
];

export default function LanguageSelector({ value, onChange }: Props) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Select language"
        className="appearance-none bg-[#003F72] border border-[#C8A951]/30 rounded-lg pl-3 pr-8 py-1 text-white text-sm focus:outline-none focus:border-[#C8A951]"
      >
        {LANGUAGES.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.flag} {lang.code}
          </option>
        ))}
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-white/70">
        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
          <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
        </svg>
      </div>
    </div>
  );
}
