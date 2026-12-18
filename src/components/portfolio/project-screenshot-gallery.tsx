"use client";

import Image from "next/image";
import { useId, useLayoutEffect, useRef, useState } from "react";
import styles from "./studio5-cases.module.css";

interface Screenshot {
    src: string;
    alt: string;
    caption: string;
    width: number;
    height: number;
    /** 움직이는 이미지는 원본 그대로 내보냄 */
    animated?: boolean;
}

export default function ProjectScreenshotGallery({ screenshots }: { screenshots: readonly Screenshot[] }) {
    const titleId = useId();
    const dialogRef = useRef<HTMLDialogElement>(null);
    const closeRef = useRef<HTMLButtonElement>(null);
    const openerRef = useRef<HTMLButtonElement>(null);
    const viewportRef = useRef<HTMLDivElement>(null);
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
    const [originalSize, setOriginalSize] = useState(false);
    const selected = selectedIndex === null ? null : screenshots[selectedIndex];

    useLayoutEffect(() => {
        const dialog = dialogRef.current;
        if (!selected || !dialog || dialog.open) return;

        dialog.showModal();
        closeRef.current?.focus({ preventScroll: true });
    }, [selected]);

    function closePreview() {
        setSelectedIndex(null);
        openerRef.current?.focus({ preventScroll: true });
        openerRef.current = null;
    }

    function toggleSize() {
        viewportRef.current?.scrollTo({ top: 0, left: 0, behavior: "instant" });
        setOriginalSize((current) => !current);
    }

    function move(step: number) {
        viewportRef.current?.scrollTo({ top: 0, left: 0, behavior: "instant" });
        setOriginalSize(false);
        setSelectedIndex((current) => (current === null ? current : (current + step + screenshots.length) % screenshots.length));
    }

    /* 대표 이미지 한 장을 크게 두고, 나머지는 오른쪽 아래에 겹쳐 쌓음 */
    function shot(image: Screenshot, index: number) {
        const { src, alt, caption, width, height, animated } = image;
        const main = index === 0;
        const portrait = width < height;

        return (
            <figure key={src} className={main ? styles.shotMain : styles.shot} data-orientation={portrait ? "portrait" : "landscape"}>
                <button type="button" className={styles.captureTrigger} aria-label={`${alt} 확대 보기`} aria-haspopup="dialog"
                    onClick={(event) => {
                        openerRef.current = event.currentTarget;
                        setOriginalSize(false);
                        setSelectedIndex(index);
                    }}>
                    <Image src={src} alt={alt} width={width} height={height} unoptimized={animated}
                        sizes={main ? "(max-width: 800px) 85vw, 760px" : portrait ? "150px" : "(max-width: 800px) 30vw, 260px"} />
                </button>
                <figcaption>{caption}</figcaption>
            </figure>
        );
    }

    return (
        <>
            <div className={styles.media}>
                {shot(screenshots[0], 0)}
                {screenshots.length > 1 && (
                    <div className={styles.shotStack}>{screenshots.slice(1, 4).map((image, index) => shot(image, index + 1))}</div>
                )}
            </div>
            <dialog ref={dialogRef} className={styles.imageDialog} aria-labelledby={titleId} onClose={closePreview}
                onClick={(event) => {
                    if (event.target === event.currentTarget) event.currentTarget.close();
                }}
                onKeyDown={(event) => {
                    if (screenshots.length < 2 || originalSize) return;
                    if (event.key === "ArrowRight") move(1);
                    if (event.key === "ArrowLeft") move(-1);
                }}>
                {selected && (
                    <div className={styles.imageViewer}>
                        <div className={styles.imageToolbar}>
                            <h4 id={titleId}>{selected.alt}</h4>
                            <span className={styles.imageCount} aria-live="polite">
                                {screenshots.length > 1 && `${(selectedIndex ?? 0) + 1} / ${screenshots.length}`}
                            </span>
                            <div className={styles.imageActions}>
                                <button type="button" onClick={toggleSize}>{originalSize ? "화면에 맞춤" : "원본 크기"}</button>
                                <button type="button" className={styles.imageClose} ref={closeRef}
                                    aria-label="이미지 닫기" onClick={() => dialogRef.current?.close()}>×</button>
                            </div>
                        </div>
                        <div className={styles.imageBody}>
                            <div ref={viewportRef} className={styles.imageViewport} data-original={originalSize}
                                tabIndex={originalSize ? 0 : undefined} role="region" aria-label="확대 이미지">
                                {/* 이미지를 누르면 원본 크기와 화면 맞춤을 오감 */}
                                <Image key={selected.src} src={selected.src} alt={selected.alt} width={selected.width} height={selected.height}
                                    unoptimized loading="eager" onClick={toggleSize}
                                    title={originalSize ? "눌러서 화면에 맞추기" : "눌러서 원본 크기로 보기"} />
                            </div>
                            {screenshots.length > 1 && (
                                <>
                                    <button type="button" className={styles.imageNav} data-side="prev" aria-label="이전 이미지" onClick={() => move(-1)}>
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
                                    </button>
                                    <button type="button" className={styles.imageNav} data-side="next" aria-label="다음 이미지" onClick={() => move(1)}>
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </dialog>
        </>
    );
}
