import styles from "./meleti-visuals.module.css";

// 책장에 꽂힌 책의 높이 (그림용 값)
const BOOK_HEIGHTS = [120, 120, 94, 138, 138, 138, 104, 128, 128, 88];
const BOOK_WIDTH = 34;
const DEPTH_X = 13;
const DEPTH_Y = 9;
const SHELF_LEFT = 14;
const SHELF_BASE = 160;

// 옆 책이 더 낮으면 그 면은 드러난 것으로 봄 (side: -1 뒷면, 1 표지)
function isExposed(index: number, side: -1 | 1): boolean {
    const neighbor = BOOK_HEIGHTS[index + side] ?? 0;
    return neighbor < BOOK_HEIGHTS[index];
}

/** 이웃한 책과 크기를 비교해 가려진 면을 판정하는 그림 (비스듬히 본 책장) */
export function MeletiOcclusionVisual() {
    const shelfWidth = BOOK_WIDTH * BOOK_HEIGHTS.length;

    return (
        <div className={styles.occlusion}>
            <svg className={styles.shelf} viewBox={`0 0 ${SHELF_LEFT * 2 + shelfWidth + DEPTH_X} 196`} role="img" aria-label="키가 다른 책 열 권이 꽂힌 책장. 옆 책보다 솟은 책의 표지만 드러나 있다.">
                {/* 드러난 표지: 옆 책 위로 솟은 부분 */}
                {BOOK_HEIGHTS.map((height, index) => {
                    const neighbor = BOOK_HEIGHTS[index + 1] ?? 0;
                    if (neighbor >= height) return null;
                    const x = SHELF_LEFT + (index + 1) * BOOK_WIDTH;
                    const top = SHELF_BASE - height;
                    const from = SHELF_BASE - neighbor;
                    return (
                        <polygon
                            key={`cover-${index}`}
                            className={styles.exposedFace}
                            points={`${x},${from} ${x + DEPTH_X},${from - DEPTH_Y} ${x + DEPTH_X},${top - DEPTH_Y} ${x},${top}`}
                        />
                    );
                })}
                {/* 윗면 */}
                {BOOK_HEIGHTS.map((height, index) => {
                    const x = SHELF_LEFT + index * BOOK_WIDTH;
                    const top = SHELF_BASE - height;
                    return (
                        <polygon
                            key={`top-${index}`}
                            className={styles.topFace}
                            points={`${x},${top} ${x + BOOK_WIDTH},${top} ${x + BOOK_WIDTH + DEPTH_X},${top - DEPTH_Y} ${x + DEPTH_X},${top - DEPTH_Y}`}
                        />
                    );
                })}
                {/* 책등 */}
                {BOOK_HEIGHTS.map((height, index) => (
                    <rect
                        key={`spine-${index}`}
                        className={styles.spine}
                        x={SHELF_LEFT + index * BOOK_WIDTH}
                        y={SHELF_BASE - height}
                        width={BOOK_WIDTH}
                        height={height}
                    />
                ))}
                <rect className={styles.board} x={2} y={SHELF_BASE} width={SHELF_LEFT * 2 + shelfWidth + DEPTH_X - 4} height={3} />
                {/* 책마다 뒷면, 표지의 판정 결과 */}
                {BOOK_HEIGHTS.map((_, index) => {
                    const x = SHELF_LEFT + index * BOOK_WIDTH;
                    return (
                        <g key={`verdict-${index}`}>
                            <rect className={isExposed(index, -1) ? styles.exposedFace : styles.hiddenFace} x={x + 5} y={SHELF_BASE + 14} width={10} height={10} rx={2} />
                            <rect className={isExposed(index, 1) ? styles.exposedFace : styles.hiddenFace} x={x + 19} y={SHELF_BASE + 14} width={10} height={10} rx={2} />
                        </g>
                    );
                })}
            </svg>
            <div className={styles.occlusionSide}>
                <dl className={styles.legend}>
                    <div data-kind="exposed">
                        <dt>드러난 면</dt>
                        <dd>조금이라도 보이면 면 전체를 로드 · 렌더</dd>
                    </div>
                    <div data-kind="hidden">
                        <dt>가려진 면</dt>
                        <dd>로드와 렌더 모두 생략</dd>
                    </div>
                </dl>
                <p className={styles.count}>
                    <span>이미지 업로드 (임의 60권 기준)</span>
                    <strong>240장 → 131장</strong>
                </p>
            </div>
            <p className={styles.verdictNote}>
                <span data-kind="exposed">드러난 면 (이미지 표시)</span>
                <span data-kind="hidden">가려진 면 (생략)</span>
            </p>
        </div>
    );
}

// 작은 책장 그림에 꽂히는 책의 높이 (단위: %)
const MINI_BOOKS = [62, 80, 68, 88, 88, 56, 74, 80, 62, 88, 68, 74, 56, 80];

function MiniShelf({ count, label }: { count: number; label: string }) {
    return (
        <li>
            <span className={styles.miniShelf} aria-hidden="true">
                {MINI_BOOKS.slice(0, count).map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}
            </span>
            <span className={styles.miniLabel}>{label}</span>
        </li>
    );
}

const SHORT_FRAMES_BEFORE = [0, 1];
const SHORT_FRAMES_AFTER_LONG = [0, 1, 2, 3];
const SHORT_FRAMES = Array.from({ length: 22 }, (_, index) => index);

/** 프레임 띠(칸 하나 = 프레임 하나)와 그 시점의 책장 모습 */
export function MeletiFramesVisual() {
    return (
        <div className={styles.frames}>
            <section className={styles.frameRow} data-tone="before">
                <h6>개선 전</h6>
                <div className={styles.frameBody}>
                    <p className={styles.frameLead}><strong>723ms 동안 화면 멈춤</strong></p>
                    <div className={styles.strip} aria-hidden="true">
                        {SHORT_FRAMES_BEFORE.map((frame) => <i key={`a${frame}`} />)}
                        <b>240장을 한 프레임에 업로드</b>
                        {SHORT_FRAMES_AFTER_LONG.map((frame) => <i key={`b${frame}`} />)}
                    </div>
                    <ol className={styles.shelves} role="list">
                        <MiniShelf count={0} label="빈 책장" />
                        <MiniShelf count={0} label="멈춘 채 그대로" />
                        <MiniShelf count={14} label="한꺼번에 표시" />
                    </ol>
                </div>
            </section>
            <section className={styles.frameRow} data-tone="after">
                <h6>개선 후</h6>
                <div className={styles.frameBody}>
                    <p className={styles.frameLead}><strong>프레임마다 최대 3장</strong><em>가장 긴 프레임 27ms</em></p>
                    <div className={styles.strip} aria-hidden="true">
                        {SHORT_FRAMES.map((frame) => <i key={frame} />)}
                    </div>
                    <ol className={styles.shelves} role="list">
                        <MiniShelf count={4} label="한 권씩 꽂힘" />
                        <MiniShelf count={9} label="멈춤 없이 계속" />
                        <MiniShelf count={14} label="모두 꽂힘" />
                    </ol>
                </div>
            </section>
        </div>
    );
}
