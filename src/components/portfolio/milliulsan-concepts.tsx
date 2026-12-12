import type { CSSProperties, ReactNode } from "react";
import s from "./milliulsan-concepts.module.css";

/** MilliUlsan 요소의 전면 개편안(비교용). 고른 뒤에는 하나만 남긴다 */
export type MilliulsanConcept = "assemble" | "layers" | "stairs" | "reuse" | "swap" | "graph";

// 실제 코드의 단계별 컴포넌트 수(src/components)
const levels = [
    { label: "Atoms", count: 16 },
    { label: "Molecules", count: 8 },
    { label: "Organisms", count: 24 },
    { label: "Pages", count: 6 },
];

type Spread = [number, number];
const off = ([dx, dy]: Spread, more?: CSSProperties) => ({ "--dx": `${dx}em`, "--dy": `${dy}em`, ...more }) as CSSProperties;
const delay = (seconds: number) => ({ "--d": `${seconds}s` }) as CSSProperties;

// ── 화면 조각: 서비스 메인 화면의 날씨 모듈을 단순하게 그린 것
type CellProps = { spread?: Spread; motion?: string; className?: string };
// spread가 있으면 그만큼 떨어진 자리에서 나타나 제자리로 모인다(motion은 그 움직임의 종류)
const part = (spread?: Spread, motion = "") => (spread ? { className: motion, style: off(spread) } : { className: "", style: undefined });

function WeatherCell({ spread, motion, className = "" }: CellProps) {
    const { className: partClass, style } = part(spread, motion);
    return (
        <div className={`${s.g} ${partClass} ${className}`} style={style}>
            <span className={s.sun} />
            <em>맑음</em>
            <strong>23°</strong>
        </div>
    );
}

function WindCell({ spread, motion, className = "" }: CellProps) {
    const { className: partClass, style } = part(spread, motion);
    return (
        <div className={`${s.g} ${partClass} ${className}`} style={style}>
            <span className={s.compass} />
            <em>북서풍</em>
        </div>
    );
}

function DustCell({ spread, motion, className = "" }: CellProps) {
    const { className: partClass, style } = part(spread, motion);
    return (
        <div className={`${s.g} ${partClass} ${className}`} style={style}>
            <em>미세먼지</em>
            <span className={s.dots}><i /><i /><i /><i /></span>
        </div>
    );
}

function WeatherBox() {
    return (
        <div className={s.wbox}>
            <WeatherCell />
            <WindCell />
            <DustCell className={s.wide} />
        </div>
    );
}

function Tile({ kind, spread, motion }: { kind: "grid" | "clock" | "count" | "bars"; spread?: Spread; motion?: string }) {
    const { className: partClass, style } = part(spread, motion);
    return (
        <div className={`${s.g} ${s.tile} ${partClass}`} style={style}>
            {kind === "grid" && <span className={s.glyphGrid}><i /><i /><i /><i /></span>}
            {kind === "clock" && <span className={s.glyphClock} />}
            {kind === "count" && <><em>축제</em><strong>12</strong></>}
            {kind === "bars" && <span className={s.glyphBars}><i /><i /><i /><i /></span>}
        </div>
    );
}

function Page({ slot, swap = false }: { slot?: ReactNode; swap?: boolean }) {
    return (
        <div className={s.page}>
            <div className={`${s.slot} ${swap ? s.swapSlot : ""}`}>{slot ?? <WeatherBox />}</div>
            <Tile kind="grid" />
            <Tile kind="clock" />
            <Tile kind="count" />
            <Tile kind="grid" />
            <Tile kind="bars" />
        </div>
    );
}

const scale = (size: number) => ({ fontSize: `${size}em` });

// ── A. 조립되는 장면: 하나의 화면 안에서 끊기지 않고 이어진다.
// 조각이 모여 카드가 되고, 시야가 넓어지며 그 카드에 다른 카드가 붙어 모듈이 되고, 다시 넓어지며 모듈들이 붙어 화면이 된다
function Assemble() {
    return (
        <>
            <ol className={s.pills}>
                {levels.map(({ label, count }, index) => (
                    <li key={label} data-on={index + 1}>{label}<b>{count}</b></li>
                ))}
            </ol>
            <div className={s.scene}>
                <div className={`${s.page} ${s.cam}`}>
                    <span className={s.camBg} />
                    <div className={s.slot}>
                        <div className={`${s.wbox} ${s.wboxA}`}>
                            <div className={s.cellA}>
                                <span className={`${s.g} ${s.fill} ${s.m1}`} style={off([-4.6, 0])} />
                                <div className={s.inner}>
                                    <span className={`${s.sun} ${s.m1}`} style={off([0, 0.9])} />
                                    <span className={`${s.text} ${s.m1}`} style={off([4.6, -1.2])}><em>맑음</em><strong>23°</strong></span>
                                </div>
                            </div>
                            <WindCell spread={[2.4, -1]} motion={s.m2} />
                            <DustCell spread={[0, 2.2]} motion={s.m2} className={s.wide} />
                        </div>
                    </div>
                    <Tile kind="grid" spread={[2, -1.4]} motion={s.m3} />
                    <Tile kind="clock" spread={[2.4, 0.4]} motion={s.m3} />
                    <Tile kind="count" spread={[-2, 2]} motion={s.m3} />
                    <Tile kind="grid" spread={[0, 2.4]} motion={s.m3} />
                    <Tile kind="bars" spread={[2, 2]} motion={s.m3} />
                </div>
            </div>
        </>
    );
}

// ── B. 층층이 띄운 분해도: 한 화면을 네 겹으로 띄워 보여 준다
function Layers() {
    const planes = ["atoms", "molecules", "organisms", "page"];
    return (
        <>
            <div className={s.iso}>
                {planes.map((show, index) => (
                    <div key={show} className={s.plane} data-show={show} style={{ "--k": index } as CSSProperties}>
                        <div style={scale(0.75)}><Page /></div>
                    </div>
                ))}
            </div>
            <ol className={s.planeLabels}>
                {[...levels].reverse().map(({ label, count }) => (
                    <li key={label}><b>{label}</b>{count}개</li>
                ))}
            </ol>
        </>
    );
}

// ── C. 4칸 계단: 조각 하나에서 화면까지 점점 커지는 네 칸
function Stairs() {
    const figures = [
        <div key="a" style={scale(0.56)}><div className={`${s.solo5} ${s.sky}`}><span className={`${s.g} ${s.fill}`} /></div></div>,
        <div key="m" style={scale(1)}><div className={`${s.solo5} ${s.sky}`}><WeatherCell /></div></div>,
        <div key="o" style={scale(0.72)}><div className={s.solo11}><WeatherBox /></div></div>,
        <div key="p" style={scale(0.6)}><Page /></div>,
    ];
    return (
        <>
            <p className={s.heading}><b>Atomic Design</b>54개 컴포넌트를 4단계로 조립</p>
            <div className={s.stairs}>
                {levels.map(({ label, count }, index) => (
                    <div key={label} className={s.step} style={delay(index === 0 ? 0 : -(12 - index * 3))}>
                        {figures[index]}
                        <span><b>{label}</b>{count}개</span>
                    </div>
                ))}
            </div>
        </>
    );
}

// ── D. 같은 조각, 다른 조합: 조각 하나가 여러 카드에 쓰이는 모습
function Reuse() {
    const atoms = [
        { name: "Glass", y: 70, to: [60, 150, 240] },
        { name: "Image", y: 150, to: [60, 150] },
        { name: "Text", y: 230, to: [60, 150, 240] },
    ];
    const group = (index: number) => delay(index === 0 ? 0 : -(9 - index * 3));
    return (
        <>
            <p className={s.colHead} style={{ left: "1em" }}>Atoms</p>
            <p className={s.colHead} style={{ left: "25em" }}>Molecules</p>
            <svg className={s.wires} viewBox="0 0 360 300" preserveAspectRatio="none" aria-hidden="true">
                {atoms.map(({ name, y, to }, index) => to.map((ty) => (
                    <path key={`${name}-${ty}`} style={group(index)} d={`M64 ${y} C 150 ${y}, 160 ${ty}, 246 ${ty}`} />
                )))}
            </svg>
            {atoms.map(({ name, y, to }, index) => (
                <div key={name} className={s.atom} style={{ top: `${y / 10 - 2.5}em`, ...group(index) }}>
                    <span className={name === "Glass" ? s.sky : undefined}>
                        {name === "Glass" && <i className={`${s.g} ${s.fill}`} />}
                        {name === "Image" && <i className={s.sun} />}
                        {name === "Text" && <i className={s.aa}>Aa</i>}
                    </span>
                    <b>{name}</b>
                    <em>×{to.length}</em>
                </div>
            ))}
            {[<WeatherCell key="w" />, <WindCell key="n" />, <DustCell key="d" />].map((cell, index) => (
                <div key={index} className={s.molecule} style={{ top: `${[60, 150, 240][index] / 10 - 3.9}em` }}>
                    <div className={s.sky}>{cell}</div>
                    <b>{["WeatherGlass", "WindGlass", "DustGlass"][index]}</b>
                </div>
            ))}
        </>
    );
}

// ── E. 모듈 갈아 끼우기: 같은 자리에 다른 모듈이 끼워진다
function Swap() {
    const modules = ["날씨", "축제", "영화"];
    const turn = (index: number) => delay(index === 0 ? 0 : -(9 - index * 3));
    return (
        <>
            <p className={s.heading}><b>모듈 갈아 끼우기</b>같은 자리에 다른 모듈을 조립</p>
            <div className={s.swapPage} style={scale(1.02)}>
                <Page
                    swap
                    slot={
                        <>
                            <div className={s.mod} style={turn(0)}><WeatherBox /></div>
                            <div className={`${s.mod} ${s.festival}`} style={turn(1)}>
                                <em>축제</em>
                                <strong>12건</strong>
                                <span className={s.rows}><i /><i /><i /></span>
                            </div>
                            <div className={`${s.mod} ${s.cinema}`} style={turn(2)}>
                                <em>영화</em>
                                <span className={s.posters}><i /><i /><i /></span>
                            </div>
                        </>
                    }
                />
            </div>
            <ul className={s.tray}>
                {modules.map((name, index) => (
                    <li key={name} style={turn(index)}>{name} 모듈</li>
                ))}
            </ul>
        </>
    );
}

// ── F. 컴포넌트 지도: 아래 조각에서 위 화면으로 이어지는 가지
function Graph() {
    const row = (count: number, y: number) => Array.from({ length: count }, (_, index) => ({ x: 104 + (236 / Math.max(1, count - 1)) * index, y }));
    const pages = [{ x: 222, y: 40 }];
    const organisms = row(5, 112);
    const molecules = row(6, 184);
    const atoms = row(8, 256);
    const edges: { from: { x: number; y: number }; to: { x: number; y: number }; level: number }[] = [];
    atoms.forEach((atom, index) => {
        const target = Math.floor(index * 6 / 8);
        edges.push({ from: atom, to: molecules[target], level: 0 });
        if (index % 2 === 0) edges.push({ from: atom, to: molecules[(target + 1) % 6], level: 0 });   // 여러 곳에서 다시 쓰이는 조각
    });
    molecules.forEach((molecule, index) => edges.push({ from: molecule, to: organisms[Math.floor(index * 5 / 6)], level: 1 }));
    organisms.forEach((organism) => edges.push({ from: organism, to: pages[0], level: 2 }));
    const rows = [pages, organisms, molecules, atoms];
    return (
        <svg className={s.graph} viewBox="0 0 360 300" aria-hidden="true">
            {edges.map(({ from, to, level }, index) => (
                <path key={index} data-level={level} d={`M${from.x} ${from.y} C ${from.x} ${(from.y + to.y) / 2}, ${to.x} ${(from.y + to.y) / 2}, ${to.x} ${to.y}`} />
            ))}
            {rows.map((nodes, rowIndex) => nodes.map(({ x, y }, index) => (
                <circle key={`${rowIndex}-${index}`} data-row={rowIndex} cx={x} cy={y} r={[12, 7.5, 5.5, 4][rowIndex]} />
            )))}
            {[...levels].reverse().map(({ label, count }, index) => (
                <text key={label} x="4" y={[40, 112, 184, 256][index] + 4}>
                    <tspan className={s.graphName}>{label}</tspan>
                    <tspan dx="5">{count}</tspan>
                </text>
            ))}
        </svg>
    );
}

const concepts: Record<MilliulsanConcept, () => ReactNode> = { assemble: Assemble, layers: Layers, stairs: Stairs, reuse: Reuse, swap: Swap, graph: Graph };

export default function MilliulsanConceptView({ concept }: { concept: MilliulsanConcept }) {
    const View = concepts[concept];
    return (
        <div className={s.wrap}>
            <div className={s.stage}><View /></div>
        </div>
    );
}
