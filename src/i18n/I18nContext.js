import { createContext, useContext } from 'react';

// Shares the current language and the translate helpers with every component,
// so they do not have to be passed down as props through each level.
export const I18nContext = createContext(null);

export function useI18n() {
  return useContext(I18nContext);
}