"use client";

import { useEffect, useRef, useState } from "react";
import type { EmblemKind } from "./case-emblem-kinds";
import styles from "./studio5-cases.module.css";

type Mount = (canvas: HTMLCanvasElement, onReady: (ready: boolean) => void) => { dispose: () => void };

const scenes = {
    devlink: () => import("./devlink-emblem-scene").then(({ mountDevlinkEmblem }) => mountDevlinkEmblem),
    meleti: () => import("./meleti-emblem-scene").then(({ mountMeletiEmblem }) => mountMeletiEmblem),
} satisfies Record<EmblemKind, () => Promise<Mount>>;

/** 프로젝트 머리 영역 오른쪽의 3D 장면. 화면 가까이 왔을 때만 불러온다. */
export default function CaseEmblem({ kind }: { kind: EmblemKind }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        let canceled = false;
        let dispose: (() => void) | undefined;

        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            observer.disconnect();
            scenes[kind]().then((mount) => {
                if (canceled) return;
                dispose = mount(canvas, setReady).dispose;
            }).catch(() => {
                if (!canceled) setReady(false);
            });
        }, { rootMargin: "600px" });
        observer.observe(canvas);

        return () => {
            canceled = true;
            observer.disconnect();
            dispose?.();
        };
    }, [kind]);

    return <canvas ref={canvasRef} className={styles.emblemCanvas} data-ready={ready || undefined} />;
}
