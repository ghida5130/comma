import styles from "./milliulsan-emblem.module.css";

type Level = "page" | "organism" | "molecule" | "atom";

// 실제 코드의 컴포넌트 구성(src/components 아래 atoms · molecules · organisms · pages)
const layers: { name: string; level: Level; depth: number; step?: 1 | 2 | 3 | 4 }[] = [
    { name: "MainPage", level: "page", depth: 0, step: 4 },
    { name: "WeatherBox", level: "organism", depth: 1, step: 3 },
    { name: "WeatherGlass", level: "molecule", depth: 2, step: 2 },
    { name: "Glass", level: "atom", depth: 3 },
    { name: "Image", level: "atom", depth: 3, step: 1 },
    { name: "WindGlass", level: "molecule", depth: 2 },
    { name: "DustGlass", level: "molecule", depth: 2 },
    { name: "LinkGlass", level: "organism", depth: 1 },
    { name: "GridGlass", level: "atom", depth: 2 },
    { name: "LinkIconBox", level: "atom", depth: 2 },
];

const levels: { label: string; count: number; level: Level; step: 1 | 2 | 3 | 4 }[] = [
    { label: "Atoms", count: 16, level: "atom", step: 1 },
    { label: "Molecules", count: 8, level: "molecule", step: 2 },
    { label: "Organisms", count: 24, level: "organism", step: 3 },
    { label: "Pages", count: 6, level: "page", step: 4 },
];

const tags: { level: Level; name: string }[] = [
    { level: "atom", name: "Image" },
    { level: "molecule", name: "WeatherGlass" },
    { level: "organism", name: "WeatherBox" },
    { level: "page", name: "MainPage" },
];

/** 왼쪽 패널 표현 방식. 포트폴리오 본문은 JSX 코드(code)를 쓰고, 나머지는 비교 페이지에서만 쓴다 */
export type MilliulsanPanel = "layers" | "folders" | "code";
type Step = 1 | 2 | 3 | 4;

// 폴더 구조: 실제 src/components 아래의 폴더와 파일. 단계마다 해당 폴더와 선택된 파일이 켜진다
const folders: { name: string; step: Step; files: { name: string; picked?: boolean }[] }[] = [
    { name: "atoms", step: 1, files: [{ name: "Image.tsx", picked: true }, { name: "glass.tsx" }, { name: "gridGlass.tsx" }] },
    { name: "molecules", step: 2, files: [{ name: "weatherGlass.tsx", picked: true }, { name: "windGlass.tsx" }, { name: "dustGlass.tsx" }] },
    { name: "organisms", step: 3, files: [{ name: "weatherBox.tsx", picked: true }, { name: "LinkGlass.tsx" }] },
    { name: "pages", step: 4, files: [{ name: "mainpage.tsx", picked: true }] },
];

// JSX 코드: 실제 중첩 순서를 줄여 쓴 것
const code: { text: string; step?: Step }[] = [
    { text: "<MainPage>", step: 4 },
    { text: "  <WeatherBox>", step: 3 },
    { text: "    <WeatherGlass>", step: 2 },
    { text: "      <Glass>" },
    { text: "        <Image />", step: 1 },
    { text: "      </Glass>" },
    { text: "    </WeatherGlass>" },
    { text: "    <WindGlass />" },
    { text: "    <DustGlass />" },
    { text: "  </WeatherBox>" },
    { text: "  <LinkGlass />" },
    { text: "  <ClockGlass />" },
    { text: "  <CalendarGlass />" },
    { text: "</MainPage>" },
];

function Panel({ kind }: { kind: MilliulsanPanel }) {
    if (kind === "folders") {
        return (
            <div className={`${styles.panel} ${styles.tree}`}>
                <p>components</p>
                <ul>
                    {folders.map(({ name, step, files }) => (
                        <li key={name}>
                            <b data-step={step}>{name}/</b>
                            <ul>
                                {files.map((file) => (
                                    <li key={file.name} data-step={file.picked ? step : undefined}>{file.name}</li>
                                ))}
                            </ul>
                        </li>
                    ))}
                </ul>
            </div>
        );
    }
    if (kind === "code") {
        return (
            <div className={`${styles.panel} ${styles.code}`}>
                <p>mainpage.tsx</p>
                <ul>
                    {code.map(({ text, step }, index) => (
                        <li key={index} data-step={step}>{text}</li>
                    ))}
                </ul>
            </div>
        );
    }
    return (
        <div className={styles.panel}>
            <p>Layers</p>
            <ul>
                {layers.map(({ name, level, depth, step }) => (
                    <li key={name} data-level={level} data-step={step} style={{ paddingLeft: `${0.7 + depth * 1.05}em` }}>
                        <i />
                        {name}
                    </li>
                ))}
            </ul>
        </div>
    );
}

/** MilliUlsan: Atomic Design으로 나눈 컴포넌트를 레이어·선택 테두리로 보여 준다 */
export default function MilliulsanEmblem({ panel = "code" }: { panel?: MilliulsanPanel }) {
    return (
        <div className={styles.wrap}>
            <div className={styles.stage}>
                <ol className={styles.levels}>
                    {levels.map(({ label, count, level, step }) => (
                        <li key={label} data-level={level} data-step={step}>
                            <i />
                            {label}
                            <b>{count}</b>
                        </li>
                    ))}
                </ol>

                <Panel kind={panel} />

                <div className={styles.canvas}>
                    <span className={styles.frameName}>MainPage</span>
                    <div className={styles.frame}>
                        <div className={styles.weatherBox}>
                            <div className={`${styles.glass} ${styles.weather}`}>
                                <span className={styles.sun} />
                                <em>맑음</em>
                                <strong>23°</strong>
                            </div>
                            <div className={`${styles.glass} ${styles.wind}`}>
                                <span className={styles.compass} />
                                <em>북서풍</em>
                            </div>
                            <div className={`${styles.glass} ${styles.dust}`}>
                                <em>미세먼지</em>
                                <span className={styles.dustLine}><i /><i /><i /><i /></span>
                            </div>
                        </div>
                        <div className={`${styles.glass} ${styles.link}`}><i /><i /><i /><i /></div>
                        <div className={`${styles.glass} ${styles.clock}`}><span /></div>
                        <div className={`${styles.glass} ${styles.count}`}><em>축제</em><strong>12</strong></div>
                        <div className={`${styles.glass} ${styles.calendar}`}>
                            {Array.from({ length: 15 }, (_, index) => <i key={index} />)}
                        </div>
                        <div className={`${styles.glass} ${styles.forecast}`}><i /><i /><i /><i /></div>

                        <div className={styles.pick}>
                            <span className={styles.handles} />
                            {tags.map(({ level, name }, index) => (
                                <span key={name} className={styles.tag} data-level={level} data-step={index + 1}>
                                    {name}
                                    <b>{level}</b>
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
