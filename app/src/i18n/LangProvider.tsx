import { createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';

import { secure } from '@/core/secure';
import { syncSystemLocale } from '@/core/systemLocale';
import { translate, translateApiError, type Lang, type TranslationKey } from '@/i18n';

type LangContextValue = {
    lang: Lang;
    isRtl: boolean;
    ready: boolean;
    setLang: (next: Lang) => void;
    t: (key: TranslationKey, params?: Record<string, string | number>) => string;
    errorText: (error: unknown) => string;
};

const LangContext = createContext<LangContextValue | null>(null);

export function LangProvider({ children }: PropsWithChildren) {
    const [lang, setLangState] = useState<Lang>('ar');
    const [ready, setReady] = useState(false);

    useEffect(() => {
        let active = true;
        void (async () => {
            const stored = await secure.getLang();
            if (active) {
                if (stored === 'fr' || stored === 'ar') setLangState(stored);
                setReady(true);
            }
        })();
        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        if (!ready) return;
        syncSystemLocale(lang);
    }, [lang, ready]);

    const setLang = useCallback((next: Lang) => {
        setLangState(next);
        void secure.setLang(next);
    }, []);

    const value = useMemo<LangContextValue>(
        () => ({
            lang,
            isRtl: lang === 'ar',
            ready,
            setLang,
            t: (key, params) => translate(lang, key, params),
            errorText: (error) => translateApiError(lang, error),
        }),
        [lang, ready, setLang],
    );

    return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): LangContextValue {
    const value = useContext(LangContext);
    if (!value) throw new Error('LangProvider missing');
    return value;
}
