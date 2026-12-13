"use client";

import { useEffect, useRef, useState } from "react";
import type { StorySlotKind } from "./story-slot-kinds";
import styles from "./studio5-cases.module.css";

type Mount = (canvas: HTMLCanvasElement, onReady: (ready: boolean) => void) => { dispose: () => void };

// 문제 해결 영역의 3D 자리에 넣을 장면 (CaseStory.slot 값으로 고름)
const scenes = {
    "meleti-shelf": () => import("./meleti-shelf-scene").then(({ mountMeletiShelf }) => mountMeletiShelf),
} satisfies Record<StorySlotKind, () => Promise<Mount>>;

/** 문제 해결 영역 오른쪽의 3D 장면. 화면 가까이 왔을 때 불러오고, 언제 연출을 시작할지는 장면이 정한다. */
export default function StorySlotScene({ slot }: { slot: StorySlotKind }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        const canvas = canvasRef.current;
        const load = scenes[slot];
        if (!canvas) return;
        let canceled = false;
        let dispose: (() => void) | undefined;

        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            observer.disconnect();
            load().then((mount) => {
                if (canceled) return;
                dispose = mount(canvas, setReady).dispose;
            }).catch(() => {
                if (!canceled) setReady(false);
            });
        }, { rootMargin: "800px" });
        observer.observe(canvas);

        return () => {
            canceled = true;
            observer.disconnect();
            dispose?.();
        };
    }, [slot]);

    return <canvas ref={canvasRef} className={styles.emblemCanvas} data-ready={ready || undefined} />;
}
