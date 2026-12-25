import type { CSSProperties, ReactNode } from "react";
import type { CaseVisual, FlowLane } from "@/data/caseDetails";
import styles from "./case-visuals.module.css";
import { CursorShareVisual } from "./cursor-share-visual";
import { MeletiFramesVisual, MeletiOcclusionVisual } from "./meleti-visuals";
import { SseTimelineVisual } from "./sse-timeline-visual";

const figures = {
    meletiFrames: MeletiFramesVisual,
    meletiOcclusion: MeletiOcclusionVisual,
    sseTimeline: SseTimelineVisual,
    cursorShare: CursorShareVisual,
};

/** "**강조**" 표기를 굵은 글씨로 바꿉니다. */
export function rich(text: string): ReactNode {
    return text.split("**").map((part, index) => (index % 2 ? <strong key={index}>{part}</strong> : part));
}

function Lane({ label, tone, steps, outcome }: FlowLane) {
    return (
        <div className={styles.lane} data-tone={tone}>
            <span className={styles.laneLabel}>{label}</span>
            <ol role="list">
                {steps.map(({ title, note }) => (
                    <li key={title}>
                        <strong>{title}</strong>
                        {note && <span>{note}</span>}
                    </li>
                ))}
            </ol>
            {outcome && <p className={styles.outcome}>{outcome}</p>}
        </div>
    );
}

function VisualBody({ visual }: { visual: CaseVisual }) {
    switch (visual.type) {
        case "table":
            return (
                <table className={styles.table} data-columns={visual.head.length}>
                    <thead>
                        <tr>{visual.head.map((cell) => <th key={cell} scope="col">{cell}</th>)}</tr>
                    </thead>
                    <tbody>
                        {visual.rows.map(([label, ...cells], rowIndex) => (
                            <tr key={label} data-selected={rowIndex === visual.selected || undefined}>
                                <th scope="row">
                                    {rowIndex === visual.selected && <span className={styles.check} role="img" aria-label="선택">✓</span>}
                                    {label}
                                </th>
                                {cells.map((cell, index) => <td key={index}>{cell}</td>)}
                            </tr>
                        ))}
                    </tbody>
                </table>
            );
        case "flow":
            return <div className={styles.flow} data-look={visual.look}>{visual.lanes.map((lane) => <Lane key={lane.label} {...lane} />)}</div>;
        case "bars": {
            const max = Math.max(...visual.items.map(({ value }) => value));
            return (
                <ol className={styles.bars} role="list">
                    {visual.items.map(({ label, value, highlight }) => (
                        <li key={label} data-highlight={highlight || undefined}>
                            <strong>{value}{visual.unit}</strong>
                            <span className={styles.bar} style={{ height: `${(value / max) * 100}%` }} />
                            <span className={styles.barLabel}>{label}</span>
                        </li>
                    ))}
                </ol>
            );
        }
        case "pairs": {
            const max = Math.max(...visual.items.map(({ before }) => before));
            return (
                <div className={styles.pairs}>
                    <p className={styles.legend}><span data-kind="before">개선 전</span><span data-kind="after">개선 후</span></p>
                    <ul role="list">
                        {visual.items.map(({ label, before, after, delta }) => (
                            <li key={label}>
                                <div className={styles.pairHead}><strong>{label}</strong><em>{delta}</em></div>
                                <div className={styles.pairBar} data-kind="before" style={{ "--size": `${(before / max) * 100}%` } as CSSProperties}>
                                    <span /><b>{before}{visual.unit}</b>
                                </div>
                                <div className={styles.pairBar} data-kind="after" style={{ "--size": `${(after / max) * 100}%` } as CSSProperties}>
                                    <span /><b>{after}{visual.unit}</b>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            );
        }
        case "share":
            return (
                <ul className={styles.share} role="list">
                    {visual.rows.map(({ label, parts }) => (
                        <li key={label}>
                            <strong>{label}</strong>
                            <div className={styles.shareBar}>
                                {parts.map(({ name, value }, index) => (
                                    <span key={name} data-primary={index === 0 || undefined} style={{ width: `${value}%` }}>
                                        {name} {value}%
                                    </span>
                                ))}
                            </div>
                        </li>
                    ))}
                </ul>
            );
        case "figure": {
            const Figure = figures[visual.name];
            return <Figure />;
        }
        case "cards":
            return (
                <ul className={styles.cards} role="list">
                    {visual.items.map(({ tag, title, note }) => (
                        <li key={title}>
                            {tag && <em>{tag}</em>}
                            <strong>{title}</strong>
                            <span>{note}</span>
                        </li>
                    ))}
                </ul>
            );
    }
}

export function CaseVisualFigure({ visual, hideTitle = false }: { visual: CaseVisual; hideTitle?: boolean }) {
    return (
        <figure className={styles.visual}>
            {!hideTitle && <figcaption>{visual.title}</figcaption>}
            <VisualBody visual={visual} />
            {visual.caption && <p className={styles.caption}>{visual.caption}</p>}
        </figure>
    );
}
