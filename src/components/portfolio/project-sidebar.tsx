"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import styles from "./project-sidebar.module.css";

export interface SidebarProject {
    id: string;
    title: string;
    summary: string;
    roles: readonly string[];
    tint: string;
    ink: string;
    icon: ReactNode;
}

export default function ProjectSidebar({ projects, active, visible }: {
    projects: readonly SidebarProject[];
    active: string | undefined;
    visible: boolean;
}) {
    const [expanded, setExpanded] = useState(false);
    const toggleRef = useRef<HTMLButtonElement>(null);
    const listRef = useRef<HTMLOListElement>(null);
    const isExpanded = visible && expanded;

    useEffect(() => {
        if (visible) return;
        setExpanded(false);
        listRef.current?.scrollTo({ top: 0, behavior: "instant" });
    }, [visible]);

    useEffect(() => {
        if (!visible || !active) return;
        const list = listRef.current;
        const current = list?.querySelector<HTMLElement>("[data-active='true']");
        if (!list || !current) return;

        const timer = window.setTimeout(() => {
            const bounds = list.getBoundingClientRect();
            const item = current.getBoundingClientRect();
            const offset = item.top < bounds.top ? item.top - bounds.top : Math.max(0, item.bottom - bounds.bottom);
            if (offset) list.scrollBy({ top: offset, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
        }, 280);
        return () => window.clearTimeout(timer);
    }, [active, isExpanded, visible]);

    return (
        <aside className={styles.shell} data-visible={visible} data-expanded={isExpanded} inert={!visible}
            onKeyDown={(event) => {
                if (event.key === "Escape" && isExpanded) {
                    setExpanded(false);
                    toggleRef.current?.focus();
                }
            }}
        >
            <button className={styles.toggle} type="button" aria-expanded={isExpanded} aria-controls="studio5-case-navigation"
                ref={toggleRef} onClick={() => setExpanded(!isExpanded)}>
                프로젝트 목차 <span aria-hidden="true">{isExpanded ? "−" : "+"}</span>
            </button>
            <nav id="studio5-case-navigation" className={styles.panel} aria-labelledby="studio5-case-navigation-title">
                <div className={styles.heading}>
                    <a href="#project-index" onClick={() => setExpanded(false)} id="studio5-case-navigation-title">프로젝트 목차 <span aria-hidden="true">↑</span></a>
                </div>
                <ol className={styles.list} ref={listRef} role="list">
                    {projects.map(({ id, title, roles, tint, ink, icon }) => (
                        <li key={id} className={styles.item} data-active={active === id}
                            style={{ "--project-tint": tint, "--project-ink": ink } as CSSProperties}>
                            <a href={`#${id}`} className={styles.link}
                                aria-current={active === id ? "location" : undefined}
                                onClick={(event) => {
                                    if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) setExpanded(false);
                                }}>
                                <span className={styles.icon} aria-hidden="true">{icon}</span>
                                <span className={styles.label}>{title}</span>
                            </a>
                            <div className={styles.summary} aria-hidden={active !== id}>
                                <div>
                                    <ul className={styles.roles} aria-label="담당 분야" role="list">
                                        {roles.map((role) => <li key={role}>{role}</li>)}
                                    </ul>
                                </div>
                            </div>
                        </li>
                    ))}
                </ol>
            </nav>
        </aside>
    );
}
