"use client";

import { useState, type CSSProperties, type PointerEvent } from "react";
import { inside, narrow, screen, share, slotAt, wide, type Box, type Layout, type Point } from "./cursor-share-layout";
import { ClothingArtwork, clothes } from "./gordi-emblem";
import styles from "./cursor-share-visual.module.css";

const { shirt, pants, knit, jacket, cardigan } = clothes;
const tiers = [
    { id: "red", items: [shirt, knit, cardigan, jacket] },
    { id: "orange", items: [pants, { ...shirt, id: "shirt-pink", name: "핑크 셔츠", color: "text-rose-300", surface: "bg-rose-50" }] },
];

/** 오른쪽 화면의 양옆에서 나온 UI. 바깥쪽은 화면 밖으로 이어짐 */
const fitting: Box = { x: -24, y: 34, w: 172, h: 352 };
const drawer: Box = { x: 572, y: 34, w: 172, h: 352 };

const clamp = (value: number, max: number) => Math.min(max, Math.max(0, value));
const percent = (value: number) => `${Math.round(value * 100)}%`;
const place = ({ x, y, w, h }: Box): CSSProperties => ({
    left: `${(x / screen.w) * 100}%`,
    top: `${(y / screen.h) * 100}%`,
    width: `${(w / screen.w) * 100}%`,
    height: `${(h / screen.h) * 100}%`,
});

/** 커서를 올리기 전 위치: 첫 줄 세 번째 옷 위. 화면 좌표로 공유하면 네 번째 옷을 가리킨다 */
const start: Point = (({ x, y, w, h }) => ({ x: x + w * 0.75, y: y + h * 0.6 }))(wide.slot(0, 2));

function itemAt(data: Layout, point: Point) {
    const slot = slotAt(data, point);
    return slot ? tiers[slot.row].items[slot.column] : undefined;
}

/** 화면 좌표를 그대로 썼을 때 받는 화면에서 가리키는 것 */
function targetOnReceiver(point: Point) {
    const item = itemAt(narrow, point);
    if (item) return item.name;
    if (inside(point, narrow.board)) return "옷이 없는 곳";
    if (inside(point, fitting)) return "가상 피팅";
    if (inside(point, drawer)) return "옷서랍";
    return "티어메이커 밖";
}

/** Gordi 티어메이커에서 쓰던 커서 모양 (SharedCursorLayer) */
function Cursor({ point, label, tone, hidden }: { point: Point; label: string; tone: "own" | "wrong"; hidden?: boolean }) {
    return (
        <div
            className={styles.cursor}
            data-tone={tone}
            data-hidden={hidden || undefined}
            data-side={tone === "wrong" ? (point.x > screen.w * 0.25 ? "left" : "right") : (point.x > screen.w * 0.7 ? "left" : "right")}
            style={{ left: `${(point.x / screen.w) * 100}%`, top: `${(point.y / screen.h) * 100}%` }}
        >
            <svg viewBox="0 0 24 24">
                <path
                    d="M2.35 2.72c-.32-1.04.77-1.88 1.7-1.3l15.5 9.55c.95.58.67 2.02-.43 2.2l-5.6.9a2 2 0 0 0-1.5 1.12l-2.4 5.1c-.47 1-1.93.9-2.26-.15L2.35 2.72Z"
                    fill="currentColor"
                    stroke="white"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
            <span>{label}</span>
        </div>
    );
}

function Board({ data, own, wrong }: { data: Layout; own?: string; wrong?: string }) {
    return (
        <>
            <div className={styles.board} style={place(data.board)} />
            {tiers.map(({ id }, row) => (
                <div key={id} className={styles.row} data-tier={id} style={{ ...place(data.rows[row]), "--label": `${(data.label / data.rows[row].w) * 100}%` } as CSSProperties} />
            ))}
            {tiers.flatMap(({ items }, row) => items.map((item, column) => (
                <div key={item.id} className={styles.item} data-mark={item.id === own ? "own" : item.id === wrong ? "wrong" : undefined} style={place(data.slot(row, column))}>
                    <ClothingArtwork item={item} className="h-full w-full" />
                </div>
            )))}
        </>
    );
}

/** 티어메이커를 크게 본 화면에서 커서를 움직이면, 배치가 다른 화면에 두 방식의 결과를 함께 보여주는 그림 */
export function CursorShareVisual() {
    const [point, setPoint] = useState(start);

    const follow = (event: PointerEvent<HTMLDivElement>) => {
        const area = event.currentTarget.getBoundingClientRect();
        setPoint({
            x: clamp(((event.clientX - area.left) / area.width) * screen.w, screen.w),
            y: clamp(((event.clientY - area.top) / area.height) * screen.h, screen.h),
        });
    };
    // 마우스가 나가면 바로 처음 위치로 돌아감. 터치는 손을 뗀 자리에 그대로 둠
    const leave = (event: PointerEvent<HTMLDivElement>) => {
        if (event.pointerType === "mouse") setPoint(start);
    };

    const shared = share(point);
    const item = itemAt(wide, point);
    const wrongItem = itemAt(narrow, point);

    return (
        <div className={styles.root}>
            <div className={styles.screens} aria-hidden="true">
                <div>
                    <p>보내는 화면 <span>커서를 움직여 보세요</span></p>
                    <div
                        className={styles.screen}
                        data-pad
                        onPointerDown={follow}
                        onPointerMove={follow}
                        onPointerLeave={leave}
                    >
                        <Board data={wide} own={item?.id} />
                        <Cursor point={point} label="나" tone="own" />
                    </div>
                </div>
                <div>
                    <p>받는 화면</p>
                    <div className={styles.screen}>
                        <Board data={narrow} own={item?.id} wrong={wrongItem?.id} />
                        <div className={styles.fitting} style={place(fitting)}>
                            <ClothingArtwork item={shirt} />
                            <ClothingArtwork item={pants} />
                            <i />
                        </div>
                        <div className={styles.drawer} style={place(drawer)}><i /><i /><i /></div>
                        <Cursor point={point} label="화면 좌표" tone="wrong" />
                        <Cursor point={shared?.point ?? narrow.board} label="상대 좌표" tone="own" hidden={!shared} />
                    </div>
                </div>
            </div>
            <dl className={styles.values}>
                <div data-tone="wrong">
                    <dt>화면 좌표로 공유</dt>
                    <dd>x: {Math.round(point.x)}px · y: {Math.round(point.y)}px</dd>
                    <dd>받는 화면: <strong>{targetOnReceiver(point)}</strong></dd>
                </div>
                <div data-tone="own">
                    <dt>상대 좌표로 공유</dt>
                    <dd>{shared ? `${item?.name ?? "옷이 없는 곳"} · 가로 ${percent(shared.ratio.x)} · 세로 ${percent(shared.ratio.y)}` : "보내는 값 없음"}</dd>
                    <dd>받는 화면: <strong>{shared ? item?.name ?? "옷이 없는 곳" : "커서 없음"}</strong></dd>
                </div>
            </dl>
        </div>
    );
}
