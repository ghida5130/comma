"use client";

import { useEffect, useRef } from "react";

/** 부모 요소가 화면 밖에 있는 동안 data-offscreen을 붙여 그 안의 CSS 애니메이션을 멈추게 한다. */
export default function OffscreenPause() {
    const ref = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        const parent = ref.current?.parentElement;
        if (!parent || typeof IntersectionObserver === "undefined") return;
        const observer = new IntersectionObserver(([entry]) => {
            parent.toggleAttribute("data-offscreen", !entry.isIntersecting);
        }, { rootMargin: "120px" });
        observer.observe(parent);
        return () => {
            observer.disconnect();
            parent.removeAttribute("data-offscreen");
        };
    }, []);

    return <span ref={ref} hidden />;
}
