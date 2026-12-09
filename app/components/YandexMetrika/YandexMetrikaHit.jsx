'use client'

import { useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

const COUNTER_ID = 114969122;

export default function YandexMetrikaHit() {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const isFirstRender = useRef(true);

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        if (typeof window.ym === 'function') {
            window.ym(COUNTER_ID, 'hit', window.location.href);
        }
    }, [pathname, searchParams]);

    return null;
}
