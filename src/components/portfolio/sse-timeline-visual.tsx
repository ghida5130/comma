import styles from "./sse-timeline-visual.module.css";

const renewals = ["15분", "30분", "45분"];

/** SSE 연결 시간과 세션 만료 시점을 60분짜리 시간 띠로 비교하는 그림 (PPT v14 8쪽과 같은 구성) */
export function SseTimelineVisual() {
    return (
        <div className={styles.timeline}>
            <section data-tone="before">
                <h6>수정 전</h6>
                <ol className={styles.track} role="list">
                    <li>SSE 연결 30분</li>
                    <li data-expired>세션 만료 · 재연결 401 · 로그아웃</li>
                </ol>
                <ol className={styles.ticks} role="list">
                    <li>30분</li>
                </ol>
            </section>
            <section data-tone="after">
                <h6>수정 후</h6>
                <ol className={styles.track} role="list">
                    {[0, 1, 2, 3].map((index) => <li key={index}>SSE 연결 15분</li>)}
                </ol>
                <ol className={styles.ticks} role="list">
                    {renewals.map((time) => <li key={time}>{time}<span>재연결 · 세션 갱신</span></li>)}
                </ol>
            </section>
        </div>
    );
}
