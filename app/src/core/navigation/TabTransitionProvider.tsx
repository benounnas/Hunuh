import { createContext, useCallback, useContext, useMemo, useState, type PropsWithChildren } from 'react';

export type SlideAnimation = 'slide_from_left' | 'slide_from_right';

type TabTransitionValue = {
    animationFor: (routeName: string) => SlideAnimation;
    setTabAnimation: (routeName: string, animation: SlideAnimation) => void;
};

const DEFAULT_ANIMATION: SlideAnimation = 'slide_from_right';

const TabTransitionContext = createContext<TabTransitionValue | null>(null);

/**
 * Keeps the slide direction of each tab route in step with the visual position of the tab bar.
 * Moving to a tab on the right enters from the right; moving to a tab on the left enters from the left.
 */
export function TabTransitionProvider({ children }: PropsWithChildren) {
    const [animations, setAnimations] = useState<Record<string, SlideAnimation>>({});

    const animationFor = useCallback(
        (routeName: string): SlideAnimation => animations[routeName] ?? DEFAULT_ANIMATION,
        [animations],
    );

    const setTabAnimation = useCallback((routeName: string, animation: SlideAnimation) => {
        setAnimations((current) => (current[routeName] === animation ? current : { ...current, [routeName]: animation }));
    }, []);

    const value = useMemo<TabTransitionValue>(() => ({ animationFor, setTabAnimation }), [animationFor, setTabAnimation]);
    return <TabTransitionContext.Provider value={value}>{children}</TabTransitionContext.Provider>;
}

export function useTabTransition(): TabTransitionValue {
    const value = useContext(TabTransitionContext);
    if (!value) throw new Error('TabTransitionProvider missing');
    return value;
}
