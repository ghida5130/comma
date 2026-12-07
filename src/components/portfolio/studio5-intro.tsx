"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./studio5-intro.module.css";

const layers = [
    { label: "화면", note: "React · Next.js" },
    { label: "서버", note: "Spring Boot · SSE" },
    { label: "데이터", note: "SQL · Spark" },
] as const;

const highlights = [
    { value: "5.7초 → 62ms", label: "초기 작업 목록 API 완료 시간", project: "DevLink", href: "#case-devlink" },
    { value: "164분 → 111분", label: "전력 데이터 분산 변환 시간", project: "On:마음", href: "#case-onmaum" },
    { value: "159ms → 74ms", label: "3D 뷰어 Scripting 처리 시간", project: "Meleti", href: "#case-meleti" },
] as const;

export default function Studio5Intro() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        let canceled = false;
        let dispose: (() => void) | undefined;

        import("./stack-scene").then(({ mountStackScene }) => {
            if (canceled) return;
            const labels = labelRefs.current.filter((label): label is HTMLSpanElement => label !== null);
            dispose = mountStackScene(canvas, labels, setReady).dispose;
        }).catch(() => {
            if (!canceled) setReady(false);
        });

        return () => {
            canceled = true;
            dispose?.();
        };
    }, []);

    return (
        <section id="studio5-top" className={styles.intro} aria-labelledby="studio5-title" tabIndex={-1} data-studio5-section data-wash="#eef2f8">
            <div className={styles.copy}>
                <p className={styles.eyebrow}>개발자 포트폴리오</p>
                <h1 id="studio5-title">
                    <span><em>화면</em>의 문제를</span>
                    <span><em>서버와 데이터</em>에서도</span>
                    <span>찾는 개발자</span>
                </h1>
                <div className={styles.signature}>
                    <p><strong>박성수</strong><span lang="en">SeongSu Park</span></p>
                    <a href="mailto:ghida5130@gmail.com">ghida5130@gmail.com</a>
                </div>
            </div>

            <div className={styles.stage} data-ready={ready} aria-hidden="true">
                <canvas className={styles.canvas} ref={canvasRef} />
                {layers.map(({ label, note }, index) => (
                    <span className={styles.layerLabel} key={label} ref={(element) => { labelRefs.current[index] = element; }}>
                        <strong>{label}</strong>
                        <small>{note}</small>
                    </span>
                ))}
            </div>

            <ul className={styles.highlights} role="list" aria-label="대표 프로젝트의 핵심 수치">
                {highlights.map(({ value, label, project, href }) => (
                    <li key={project}>
                        <a href={href}>
                            <strong>{value}</strong>
                            <span>{label}</span>
                            <small>{project} <span aria-hidden="true">↘</span></small>
                        </a>
                    </li>
                ))}
            </ul>
        </section>
    );
}
