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
}

export default function ProjectScreenshotGallery({ screenshots }: { screenshots: readonly Screenshot[] }) {
    const titleId = useId();
    const dialogRef = useRef<HTMLDialogElement>(null);
    const closeRef = useRef<HTMLButtonElement>(null);
    const openerRef = useRef<HTMLButtonElement>(null);
    const viewportRef = useRef<HTMLDivElement>(null);
    const [selected, setSelected] = useState<Screenshot | null>(null);
    const [originalSize, setOriginalSize] = useState(false);
    const allPortraits = screenshots.every(({ width, height }) => width < height);

    useLayoutEffect(() => {
        const dialog = dialogRef.current;
        if (!selected || !dialog || dialog.open) return;

        dialog.showModal();
        closeRef.current?.focus({ preventScroll: true });
    }, [selected]);

    function closePreview() {
        setSelected(null);
        openerRef.current?.focus({ preventScroll: true });
        openerRef.current = null;
    }

    return (
        <>
            <div className={styles.media} data-portrait-set={allPortraits}>
                {screenshots.map((image, index) => {
                    const { src, alt, caption, width, height } = image;
                    const primary = index === 0 && !allPortraits;

                    return (
                        <figure key={src} className={styles.capture} data-orientation={width < height ? "portrait" : "landscape"} data-primary={primary}>
                            <button type="button" className={styles.captureTrigger} aria-label={`${alt} 확대 보기`} aria-haspopup="dialog"
                                onClick={(event) => {
                                    openerRef.current = event.currentTarget;
                                    setOriginalSize(false);
                                    setSelected(image);
                                }}>
                                <Image src={src} alt={alt} width={width} height={height}
                                    sizes={primary ? "(max-width: 800px) 90vw, (max-width: 1420px) 70vw, 1050px" : "(max-width: 550px) 43vw, (max-width: 800px) 30vw, 300px"} />
                                <span className={styles.captureZoom} aria-hidden="true">⤢</span>
                            </button>
                            <figcaption>{caption}</figcaption>
                        </figure>
                    );
                })}
            </div>
            <dialog ref={dialogRef} className={styles.imageDialog} aria-labelledby={titleId} onClose={closePreview}
                onClick={(event) => {
                    if (event.target === event.currentTarget) event.currentTarget.close();
                }}>
                {selected && (
                    <div className={styles.imageViewer}>
                        <div className={styles.imageToolbar}>
                            <h4 id={titleId}>{selected.alt}</h4>
                            <div className={styles.imageActions}>
                                <button type="button" onClick={() => {
                                    viewportRef.current?.scrollTo({ top: 0, left: 0, behavior: "instant" });
                                    setOriginalSize((current) => !current);
                                }}>{originalSize ? "화면에 맞춤" : "원본 크기"}</button>
                                <button type="button" className={styles.imageClose} ref={closeRef}
                                    aria-label="이미지 닫기" onClick={() => dialogRef.current?.close()}>×</button>
                            </div>
                        </div>
                        <div ref={viewportRef} className={styles.imageViewport} data-original={originalSize}
                            tabIndex={originalSize ? 0 : undefined} role="region" aria-label="확대 이미지">
                            <Image src={selected.src} alt={selected.alt} width={selected.width} height={selected.height}
                                unoptimized loading="eager" />
                        </div>
                    </div>
                )}
            </dialog>
        </>
    );
}
