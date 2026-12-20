import { LANGUAGES } from '../i18n/index.js';
import { useI18n } from '../i18n/I18nContext.js';

// EN / ΕΛ toggle for the interface language.
export default function LanguageSwitch({ onChange }) {
  const { language, t } = useI18n();

  return (
    <div className="segmented" role="group" aria-label={t('app.language')}>
      {LANGUAGES.map((option) => (
        <button
          key={option.id}
          type="button"
          lang={option.id}
          title={option.name}
          aria-pressed={language === option.id}
          className={language === option.id ? 'active' : undefined}
          onClick={() => onChange(option.id)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}