"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./bbangbeomdae-emblem.module.css";

type Rank = "NORMAL" | "RARE" | "EPIC" | "LEGENDARY";

const ASSETS = "/portfolio-studio/bbd";
// 서비스의 수집품 이미지를 내려받아 둔 폴더
const ITEM_IMAGES = `${ASSETS}/items`;
const rankLabels: Record<Rank, string> = { NORMAL: "일반", RARE: "희귀", EPIC: "영웅", LEGENDARY: "전설" };

// 서비스 모의 데이터(src/mocks/msw/data/collectibles.ts)의 수집품 번호·이름·등급
const items: { id: number; name: string; rank: Rank; weight: number }[] = [
    { id: 8, name: "꿈돌이 크루아상", rank: "RARE", weight: 20 },
    { id: 11, name: "꿈돌이 프레첼", rank: "EPIC", weight: 8 },
    { id: 22, name: "꿈순이 바게트", rank: "EPIC", weight: 7 },
    { id: 88, name: "꿈돌이 빵다발", rank: "LEGENDARY", weight: 5 },
];

// 서비스 DrawResult의 반짝임 배치와 같은 규칙
const sparkles = Array.from({ length: 20 }, (_, index) => ({
    left: 6 + ((index * 29) % 88),
    top: 5 + ((index * 43) % 90),
    delay: (index % 8) * 0.18,
    size: 0.5 + (index % 4) * 0.3,
}));

function pick(previous: number | null) {
    for (;;) {
        let roll = Math.random() * items.reduce((sum, item) => sum + item.weight, 0);
        const index = items.findIndex((item) => (roll -= item.weight) < 0);
        if (index !== previous) return index;
    }
}

/** 빵범대: 서비스의 "수집품 뽑기" 화면과 결과 카드 연출을 옮긴 뽑기 */
export default function BbangbeomdaeEmblem() {
    const [phase, setPhase] = useState<"idle" | "drawing" | "result">("idle");
    const [result, setResult] = useState<number | null>(null);
    const [imageFailed, setImageFailed] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

    useEffect(() => () => clearTimeout(timer.current), []);

    function draw() {
        if (phase !== "idle") return;
        const next = pick(result);
        setPhase("drawing");
        setImageFailed(false);
        // 결과 이미지를 미리 받아 두고, 서비스처럼 잠깐 "뽑는 중..."을 보여 준 뒤 결과를 연다
        new Image().src = `${ITEM_IMAGES}/${items[next].id}.png`;
        timer.current = setTimeout(() => {
            setResult(next);
            setPhase("result");
        }, 900);
    }

    const item = result === null ? null : items[result];

    return (
        <div className={styles.wrap}>
            <div className={styles.stage} data-phase={phase}>
                <div className={styles.title}>
                    <b>수집품 뽑기</b>
                </div>

                <div className={styles.mystery} aria-hidden="true">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className={styles.starYellow} src={`${ASSETS}/yellow-star.svg`} alt="" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className={styles.starPink} src={`${ASSETS}/pink-star.svg`} alt="" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className={styles.starOrange} src={`${ASSETS}/orange-star.svg`} alt="" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className={styles.gift} src={`${ASSETS}/gift.svg`} alt="" />
                    <span>MYSTERY</span>
                </div>

                <button type="button" className={styles.drawButton} onClick={draw} disabled={phase !== "idle"}>
                    {phase === "drawing" ? "뽑는 중..." : "100P로 뽑기"}
                </button>
                {phase === "drawing" && <span className={styles.spinner} role="status" aria-label="뽑는 중" />}

                {phase === "result" && item && (
                    <div className={styles.overlay} data-rank={item.rank} key={result}>
                        <div className={styles.card}>
                            <div className={styles.shine} aria-hidden="true" />
                            <div className={styles.sparkles} aria-hidden="true">
                                {sparkles.map(({ left, top, delay, size }, index) => (
                                    <i key={index} style={{ left: `${left}%`, top: `${top}%`, width: `${size}em`, height: `${size}em`, animationDelay: `${delay}s` }} />
                                ))}
                            </div>
                            <div className={styles.imageStage}>
                                <div className={styles.halo} aria-hidden="true" />
                                {imageFailed ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img className={styles.item} src={`${ASSETS}/gift.svg`} alt="" />
                                ) : (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img className={styles.item} src={`${ITEM_IMAGES}/${item.id}.png`} alt={item.name} onError={() => setImageFailed(true)} />
                                )}
                            </div>
                            <div className={styles.details} aria-live="polite">
                                <span className={styles.rank}>희귀도: {rankLabels[item.rank]}</span>
                                <b className={styles.name}><em>{item.name}</em> 획득!</b>
                            </div>
                            <button type="button" className={styles.close} onClick={() => setPhase("idle")}>닫기</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
