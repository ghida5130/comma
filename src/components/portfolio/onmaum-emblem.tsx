"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./onmaum-emblem.module.css";

const appliances = [
    { name: "냉장고", level: 0.82, state: "평소와 같음" },
    { name: "TV", level: 0.56, state: "평소와 같음" },
    { name: "전기밥솥", level: 0.06, state: "사용 없음", flagged: true },
];

/** On마음: 가구 전체 전력 → 가전별 추정 → 이상 징후 → 대상자 알림 */
export default function OnmaumEmblem() {
    const ref = useRef<HTMLDivElement>(null);
    const [play, setPlay] = useState(false);

    // 화면에 처음 들어올 때 한 번만 재생한다
    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            setPlay(true);
            observer.disconnect();
        }, { threshold: 0.45 });
        observer.observe(ref.current!);
        return () => observer.disconnect();
    }, []);

    return (
        <div className={styles.wrap}>
            <div ref={ref} className={styles.stage} data-play={play || undefined}>
                <section className={`${styles.card} ${styles.chart}`}>
                    <header>
                        <b>가구 전체 전력 사용량</b>
                        <span className={styles.flag}>평소와 다른 패턴</span>
                    </header>
                    <svg viewBox="0 0 320 64" preserveAspectRatio="none" aria-hidden="true">
                        <rect className={styles.zone} x="186" y="2" width="134" height="60" rx="5" />
                        <path className={styles.gridLine} d="M0 18H320M0 36H320M0 54H320" />
                        <path
                            className={styles.line}
                            d="M0 52 L18 50 L30 26 L40 30 L52 48 L74 50 L88 16 L98 21 L110 46 L130 50 L144 24 L154 29 L166 48 L186 50 L210 52 L240 51 L270 52 L300 51 L320 52"
                        />
                    </svg>
                </section>

                <section className={`${styles.card} ${styles.nilm}`}>
                    <header><b>가전별 사용 추정</b><i>NILM</i></header>
                    <ul>
                        {appliances.map(({ name, level, state, flagged }) => (
                            <li key={name} data-flagged={flagged || undefined}>
                                <span>{name}</span>
                                <span className={styles.track}><i style={{ width: `${level * 100}%` }} /></span>
                                <em>{state}</em>
                            </li>
                        ))}
                    </ul>
                </section>

                <section className={`${styles.card} ${styles.push}`}>
                    <span className={styles.bell} />
                    <div>
                        <header><b>안부 확인 요청</b><i>Web Push</i></header>
                        <p>평소와 다른 패턴이 보여요. 괜찮으신가요?</p>
                    </div>
                    <span className={styles.reply}>괜찮아요</span>
                </section>
            </div>
        </div>
    );
}
