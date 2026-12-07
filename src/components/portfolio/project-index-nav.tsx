"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./project-index.module.css";

export default function ProjectIndexNav({ children }: { children: ReactNode }) {
    const navRef = useRef<HTMLElement>(null);

    useEffect(() => {
        const nav = navRef.current;
        if (!nav) return;

        let canceled = false;
        let dispose: (() => void) | undefined;

        const loadScene = () => {
            import("./project-icon-scene").then(({ mountProjectIcons }) => {
                if (!canceled) dispose = mountProjectIcons(nav);
            }).catch(() => {});
        };

        const observer = typeof IntersectionObserver === "undefined" ? undefined : new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                observer?.disconnect();
                loadScene();
            }
        }, { rootMargin: "160px" });

        if (observer) observer.observe(nav);
        else loadScene();

        return () => {
            canceled = true;
            observer?.disconnect();
            dispose?.();
        };
    }, []);

    return <nav ref={navRef} id="studio5-all-projects" className={styles.catalog} aria-label="프로젝트 상세 목차" tabIndex={-1}>{children}</nav>;
}
