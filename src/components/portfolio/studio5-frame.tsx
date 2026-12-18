"use client";

import { animate } from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import ProjectSidebar, { type SidebarProject } from "./project-sidebar";
import styles from "./studio5.module.css";

export default function Studio5Frame({ projects, overview, cases, children }: {
    projects: readonly SidebarProject[];
    overview: ReactNode;
    cases: ReactNode;
    children: ReactNode;
}) {
    const frameRef = useRef<HTMLDivElement>(null);
    const progressRef = useRef<HTMLDivElement>(null);
    const stopJumpRef = useRef<(() => void) | null>(null);
    const [active, setActive] = useState("studio5-top");
    const [nearCases, setNearCases] = useState(false);
    const [showSidebar, setShowSidebar] = useState(false);
    const [jumping, setJumping] = useState(false);

    useEffect(() => {
        const page = frameRef.current;
        const progress = progressRef.current;
        const caseSection = page?.querySelector<HTMLElement>("#project-cases");
        if (!page || !progress || !caseSection) return;

        const sections = Array.from(page.querySelectorAll<HTMLElement>("[data-studio5-section]"));
        if (sections.length === 0) return;
        if (!window.location.hash.startsWith("#case-")) page.setAttribute("data-case-scroll-ready", "");
        const header = page.querySelector("header");
        const catalog = page.querySelector("#studio5-all-projects");
        const desktop = window.matchMedia("(min-width: 1040px)");

        let frame = 0;
        let current = "";
        let near = false;
        let sidebar = false;

        const update = () => {
            frame = 0;
            const marker = Math.min(window.innerHeight * 0.32, 250);
            const caseBounds = caseSection.getBoundingClientRect();
            const nextNear = desktop.matches && header && catalog
                ? catalog.getBoundingClientRect().bottom <= header.getBoundingClientRect().bottom - (near ? 0 : 10)
                : caseBounds.top <= Math.min(window.innerHeight * 0.62, 465) + (near ? 24 : 0);
            const exit = desktop.matches ? window.innerHeight - 24 : marker;
            const nextSidebar = nextNear && caseBounds.bottom > exit;
            if (near !== nextNear) {
                near = nextNear;
                setNearCases(near);
            }
            if (sidebar !== nextSidebar) {
                sidebar = nextSidebar;
                setShowSidebar(sidebar);
            }
            let visible = sections[0];
            for (const section of sections) {
                if (section.getBoundingClientRect().top > marker) break;
                visible = section;
            }

            if (visible.id !== current) {
                current = visible.id;
                page.style.setProperty("--s5-wash", visible.dataset.wash ?? "#eef2f8");
                setActive(current);
            }

            const y = Math.max(0, window.scrollY);
            const distance = Math.max(1, page.offsetHeight - window.innerHeight);
            progress.style.transform = `scaleX(${Math.min(1, y / distance)})`;
        };

        const schedule = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };

        const interruptJump = () => {
            if (!stopJumpRef.current) return;
            stopJumpRef.current();
            stopJumpRef.current = null;
            setJumping(false);
        };
        const interruptWithKey = (event: KeyboardEvent) => {
            if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) interruptJump();
        };
        const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(schedule);
        observer?.observe(page);
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        window.addEventListener("wheel", interruptJump, { passive: true });
        window.addEventListener("touchstart", interruptJump, { passive: true });
        window.addEventListener("keydown", interruptWithKey);
        window.addEventListener("popstate", interruptJump);
        update();

        return () => {
            cancelAnimationFrame(frame);
            stopJumpRef.current?.();
            observer?.disconnect();
            window.removeEventListener("scroll", schedule);
            window.removeEventListener("resize", schedule);
            window.removeEventListener("wheel", interruptJump);
            window.removeEventListener("touchstart", interruptJump);
            window.removeEventListener("keydown", interruptWithKey);
            window.removeEventListener("popstate", interruptJump);
        };
    }, []);

    useLayoutEffect(() => {
        if (nearCases) frameRef.current?.setAttribute("data-case-scroll-ready", "");
    }, [nearCases]);

    function navigateToProject(event: MouseEvent<HTMLDivElement>) {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
        const href = (event.target as Element).closest("a")?.getAttribute("href");
        if (!href?.startsWith("#")) return;
        const id = href.slice(1);
        if (!projects.some((project) => project.id === id)) {
            if (stopJumpRef.current) {
                stopJumpRef.current();
                stopJumpRef.current = null;
                setJumping(false);
            }
            return;
        }
        const target = document.getElementById(id);
        if (!target) return;

        event.preventDefault();
        stopJumpRef.current?.();
        if (window.location.hash !== href) window.history.pushState(null, "", href);
        setJumping(true);

        const start = window.scrollY;
        const scrollPadding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
        const scrollMargin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
        const move = (progress: number) => {
            const end = window.scrollY + target.getBoundingClientRect().top - scrollPadding - scrollMargin;
            window.scrollTo({ top: start + (end - start) * progress, behavior: "instant" });
        };
        const finish = () => {
            move(1);
            target.focus({ preventScroll: true });
            stopJumpRef.current = null;
            setNearCases(true);
            setJumping(false);
        };
        const frame = requestAnimationFrame(() => {
            if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                finish();
                return;
            }

            const animation = animate(0, 1, {
                duration: 0.67,
                ease: [0.38, 0, 0.22, 1],
                onUpdate: move,
                onComplete: finish,
            });
            stopJumpRef.current = () => animation.stop();
        });
        stopJumpRef.current = () => cancelAnimationFrame(frame);
    }

    const currentCase = projects.find(({ id }) => id === active);

    return (
        <div className={styles.scene} ref={frameRef} onClick={navigateToProject} data-project-jump={jumping}>
            <div className={styles.backdrop} aria-hidden="true" />
            <header className={styles.header}>
                <div className={`${styles.wrap} ${styles.headerInner}`}>
                    <a className={styles.signature} href="#studio5-top">박성수</a>
                    <nav aria-label="포트폴리오 탐색">
                        <a href="#project-index" aria-current={active === "project-index" || currentCase ? "location" : undefined}>프로젝트</a>
                        <a href="#career" aria-current={active === "career" ? "location" : undefined}>이력과 수상</a>
                        <a href="https://github.com/ghida5130">GitHub <span aria-hidden="true">↗</span></a>
                    </nav>
                    {currentCase && <a className={styles.currentCase} href={`#${currentCase.id}`}>{currentCase.title}</a>}
                </div>
                <div className={styles.progress} ref={progressRef} aria-hidden="true" />
            </header>
            <div className={styles.wrap}>{overview}</div>
            <div className={styles.caseLayout} data-compact={nearCases || jumping}>
                <ProjectSidebar projects={projects} active={currentCase?.id} visible={showSidebar} />
                <div className={`${styles.wrap} ${styles.caseContent}`}>{cases}</div>
            </div>
            <div className={styles.wrap}>{children}</div>
            <a className={styles.backToTop} href="#studio5-top" aria-label="페이지 맨 위로" data-visible={active !== "studio5-top"}>
                <span aria-hidden="true">↑</span>
            </a>
        </div>
    );
}
