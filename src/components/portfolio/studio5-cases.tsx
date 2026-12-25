import Image from "next/image";
import FadeInSection from "@/components/atoms/animation/fadeInSection";
import type { CSSProperties } from "react";
import { caseDetails, mainProjectIds, type CaseDetail, type DutyGroup, type MainProjectId } from "@/data/caseDetails";
import { studioCareer, studioProjects, teamLabel, type CareerKind, type StudioProject } from "@/data/portfolioStudio";
import { prizeData } from "@/data/prizeData";
import skillIconData from "@/data/skillIconData";
import viteIcon from "@/public/icons/skills/vite.svg";
import i18nextIcon from "@/public/icons/skills/i18next.svg";
import springBootIcon from "@/public/icons/skills/spring_boot.svg";
import postgresqlIcon from "@/public/icons/skills/postgresql.svg";
import mcpIcon from "@/public/icons/skills/mcp.svg";
import apacheArrowIcon from "@/public/icons/skills/apache_arrow.svg";
import { CaseVisualFigure, rich } from "./case-visuals";
import type { ComponentType } from "react";
import CaseEmblem from "./case-emblem";
import OffscreenPause from "./offscreen-pause";
import { hasEmblem } from "./case-emblem-kinds";
import MilliulsanEmblem from "./milliulsan-emblem";
import OnmaumEmblem from "./onmaum-emblem";
import BbangbeomdaeEmblem from "./bbangbeomdae-emblem";
import GordiEmblem from "./gordi-emblem";
import { studioScreenSize } from "./studio-media";
import ProjectScreenshotGallery from "./project-screenshot-gallery";
import { StudioSectionTitle } from "./studio-section-title";
import { hasStorySlotScene } from "./story-slot-kinds";
import StorySlotScene from "./story-slot-scene";
import styles from "./studio5-cases.module.css";

type CaseLayout = "split" | "reverse";

/* accent·wash는 PPT 포트폴리오의 프로젝트별 색상과 맞춥니다.
   shots: 보여줄 스크린샷 파일 이름(최대 4장). 첫 번째가 크게 놓이는 대표 이미지 */
const caseDesigns: Record<MainProjectId, { layout: CaseLayout; wash: string; surface: string; accent: string; soft: string; shots?: readonly string[]; darkStage?: boolean }> = {
    devlink: { layout: "split", wash: "#ebf3fa", surface: "#cce6fa", accent: "#245d91", soft: "#ebf3fa", shots: ["04-team-space", "01-dashboard-full", "03-agent-conversation", "05-source-map"] },
    onmaum: { layout: "reverse", wash: "#fef2e5", surface: "#ffca95", accent: "#9a4d28", soft: "#fef2e5", shots: ["onMaeum_main", "onMaeum_1", "onMaeum_2"] },
    meleti: { layout: "split", wash: "#eef0f2", surface: "#d9dce0", accent: "#3f4b5c", soft: "#eef0f2", shots: ["meleti_1", "meleti_2", "meleti_3", "meleti_4"] },
    milliulsan: { layout: "reverse", wash: "#eaf3f7", surface: "#d7edf8", accent: "#1f6f8b", soft: "#eaf3f7", shots: ["milliulsan_1", "milliulsan_2", "milliulsan_3", "milliulsan_4"] },
    bbangbeomdae: { layout: "split", wash: "#f7efe2", surface: "#efdfc7", accent: "#8a5a24", soft: "#f7efe2", shots: ["bbd_2", "bbd_main", "bbd_1", "bbd_3"] },
    gordi: { layout: "reverse", wash: "#f1ecf9", surface: "#e6d6f7", accent: "#5b4a9e", soft: "#f1ecf9", shots: ["gordi_1", "gordi_2", "gordi_main", "gordi_3"] },
    elephantB2B: { layout: "split", wash: "#dee9ff", surface: "#183e82", accent: "#324f86", soft: "#e8eefb", darkStage: true },
};

// 3D가 아닌, HTML로 그린 프로젝트 상징 요소
const flatEmblems: Partial<Record<string, ComponentType>> = {
    onmaum: OnmaumEmblem,
    milliulsan: MilliulsanEmblem,
    bbangbeomdae: BbangbeomdaeEmblem,
    gordi: GordiEmblem,
};

const mainProjects = mainProjectIds.flatMap((id) => studioProjects.filter((project) => project.id === id));

/* 기술 이름 → 아이콘과 대표 색. 색은 배지 테두리에 씀 */
const stackIcons = new Map([
    ...Object.values(skillIconData).map(({ title, icon, color }) => [title, { icon, color }] as const),
    ["AWS EC2", skillIconData.aws],
    ["Express", skillIconData.express],
    ["WebSocket", skillIconData.stomp],
    ["Vite", { icon: viteIcon, color: "#646CFF" }],
    ["i18next", { icon: i18nextIcon, color: "#26A69A" }],
    ["Spring Boot", { icon: springBootIcon, color: "#6DB33F" }],
    ["PostgreSQL", { icon: postgresqlIcon, color: "#4169E1" }],
    ["MCP", { icon: mcpIcon, color: "#1F2937" }],
    ["PyArrow", { icon: apacheArrowIcon, color: "#3A4A6B" }],
]);

const majorAwardTitles = [
    "삼성 청년 SW·AI 아카데미 자율 프로젝트",
    "로컬 AI 메이커스랩",
    "이스트캠프",
    "2022 한국관광공사 관광데이터 활용 공모전",
];

const careerGroups: readonly { kind: CareerKind; label: string }[] = [
    { kind: "education", label: "교육" },
    { kind: "certificate", label: "자격" },
    { kind: "activity", label: "활동" },
];
const majorAwards = majorAwardTitles.flatMap((title) => prizeData.filter((prize) => prize.title === title));
const otherAwards = prizeData.filter(({ title }) => !majorAwardTitles.includes(title));

/* 움직이는 이미지(원본 그대로 내보내야 움직임) */
const animatedShots = ["meleti_3", "meleti_4"];
const shotName = (src: string) => src.split("/").pop()?.split(".")[0] ?? "";


/* 상세 제목 자리에 넣을 로고. 파일을 넣은 뒤 icon·wordmark에 경로를 적으면 빈 칸 대신 이미지가 표시됨.
   높이는 CSS(--logo-height)로 고정하고 가로는 이미지 비율을 따름. */
type TitleLogo = { icon?: string | null; wordmark: string | null };
const titleLogos: Partial<Record<string, TitleLogo>> = {
    devlink: { icon: "/portfolio-studio/logos/devlink-icon.webp", wordmark: "/portfolio-studio/logos/devlink-wordmark.webp" },
    onmaum: { icon: "/portfolio-studio/logos/onmaum.webp", wordmark: "/portfolio-studio/logos/onmaum-wordmark.webp" },
    gordi: { icon: "/portfolio-studio/logos/gordi-icon.webp", wordmark: "/portfolio-studio/logos/gordi-wordmark.webp" },
    meleti: { wordmark: "/portfolio-studio/logos/meleti-wordmark.webp" },
};

function CaseTitle({ id, title }: { id: string; title: string }) {
    const logo = titleLogos[id];
    if (!logo) return <h3 id={`case-title-${id}`}>{title}</h3>;

    const slot = (kind: "icon" | "wordmark", src: string | null) => src
        // eslint-disable-next-line @next/next/no-img-element
        ? <img key={kind} className={styles.titleLogoImage} data-slot={kind} src={src} alt="" />
        : <span key={kind} className={styles.titleLogoSlot} data-slot={kind} />;

    return (
        <h3 id={`case-title-${id}`} className={styles.titleLogo} aria-label={title}>
            {logo.icon !== undefined && slot("icon", logo.icon)}
            {slot("wordmark", logo.wordmark)}
        </h3>
    );
}

function ProjectMedia({ project, shots = [] }: { project: StudioProject; shots?: readonly string[] }) {
    if (project.images.length === 0) {
        return (
            <figure className={styles.workflow}>
                <figcaption>협업 자료 처리 흐름</figcaption>
                <ol role="list">
                    <li><strong>자료 수집</strong><span>기업의 협업 이력과 사업 자료</span></li>
                    <li><strong>정보 분류</strong><span>팀이 Gemini로 필요한 항목 추출</span></li>
                    <li><strong>이력 조회</strong><span>담당자가 검색 화면에서 자료 확인</span></li>
                </ol>
            </figure>
        );
    }

    const chosen = shots.flatMap((name) => project.images.filter(({ src }) => shotName(src) === name));
    const captionPrefix = `${project.title} - `;
    const screenshots = (chosen.length > 0 ? chosen : project.images.slice(0, 4)).map(({ src, alt }) => {
        const [width, height] = studioScreenSize(src);
        const caption = alt.startsWith(captionPrefix) ? alt.slice(captionPrefix.length) : alt;
        return { src, alt, caption, width, height, animated: animatedShots.includes(shotName(src)) };
    });

    return <ProjectScreenshotGallery screenshots={screenshots} />;
}

function ProjectMeta({ project }: { project: StudioProject }) {
    const { role, period, stack } = project;

    return (
        <div className={styles.meta}>
            <dl className={styles.facts}>
                <div><dt>역할</dt><dd>{role}</dd></div>
                {period && <div><dt>기간</dt><dd>{period}</dd></div>}
                <div>
                    <dt>기술 스택</dt>
                    <dd>
                        <ul className={styles.techList} role="list">
                            {stack.map((technology) => {
                                const tech = stackIcons.get(technology);
                                return (
                                    <li key={technology} style={tech && ({ "--tech": tech.color } as CSSProperties)}>
                                        {tech && <Image src={tech.icon} alt="" width={20} height={20} />}
                                        <span>{technology}</span>
                                    </li>
                                );
                            })}
                        </ul>
                    </dd>
                </div>
            </dl>
        </div>
    );
}

function DutyList({ items }: { items: readonly string[] }) {
    return <ul role="list">{items.map((duty) => <li key={duty}>{rich(duty)}</li>)}</ul>;
}

function isGrouped(duties: CaseDetail["duties"]): duties is readonly DutyGroup[] {
    return typeof duties[0] === "object";
}

function ProjectDuties({ duties }: { duties: CaseDetail["duties"] }) {
    if (!isGrouped(duties)) return <DutyList items={duties} />;
    return (
        <div className={styles.dutyGroups}>
            {duties.map(({ role, items }) => (
                <div key={role}>
                    <h5>{role}</h5>
                    <DutyList items={items} />
                </div>
            ))}
        </div>
    );
}

function ProjectCase({ project, detail }: { project: StudioProject; detail?: CaseDetail }) {
    const { title, description, team } = project;
    const githubLinks = project.links.filter(({ label }) => label.includes("GitHub"));
    const id = project.id as MainProjectId;
    // 배포 주소 버튼은 지금은 Meleti에만 표시
    const serviceLink = id === "meleti" ? project.links.find(({ label }) => label === "서비스") : undefined;
    const { layout, wash, surface, accent, soft, shots, darkStage } = caseDesigns[id];
    const { duties, stories, architecture } = detail ?? caseDetails[id];

    const FlatEmblem = flatEmblems[id];
    const showEmblem = hasEmblem(id) || FlatEmblem !== undefined;
    return (
        <article
            id={`case-${id}`}
            className={styles.case}
            data-layout={layout}
            data-studio5-section
            data-wash={wash}
            style={{ "--case-surface": surface, "--case-accent": accent, "--case-soft": soft } as CSSProperties}
            aria-labelledby={`case-title-${id}`}
            tabIndex={-1}
        >
            <header className={styles.caseHeader}>
                <FadeInSection>
                    <div className={styles.headerGrid} data-text-only={!showEmblem || undefined}>
                    <div className={styles.headerText}>
                    <div className={styles.titleRow}>
                        <CaseTitle id={id} title={title} />
                        <span className={styles.teamTag}>{teamLabel(team)}</span>
                        {(serviceLink || githubLinks.length > 0) && (
                            <ul className={styles.sourceLinks} role="list" aria-label={`${title} 바로가기`}>
                                {serviceLink && (
                                    <li><a className={styles.serviceLink} href={serviceLink.href} target="_blank" rel="noopener noreferrer">서비스 바로가기 <span aria-hidden="true">↗</span></a></li>
                                )}
                                {githubLinks.map(({ href, label }) => (
                                    <li key={href}><a href={href}>{label} <span aria-hidden="true">↗</span></a></li>
                                ))}
                            </ul>
                        )}
                    </div>
                    <p className={styles.description}>{description}</p>
                    <ProjectMeta project={project} />
                    </div>
                    {/* 프로젝트를 상징하는 요소 (배경 없음). 상징 요소가 없는 프로젝트는 글만 표시 */}
                    {showEmblem && <div className={styles.emblem} data-case-emblem={id} aria-hidden={id === "bbangbeomdae" || id === "gordi" ? undefined : true}>
                        {hasEmblem(id) ? <CaseEmblem kind={id} /> : FlatEmblem && <><FlatEmblem /><OffscreenPause /></>}
                        {/* Meleti: 실제 책장 사진 액자. 액자(4:3)는 그대로 두고 사진이 비율을 유지한 채 액자를 채움 */}
                        {id === "meleti" && (
                            <div className={styles.emblemPhoto}>
                                <div className={styles.emblemPhotoView}>
                                    <Image src="/portfolio-studio/meleti3d/images/real_shelf.webp" alt="" width={1231} height={1040} sizes="320px" />
                                </div>
                                <span className={styles.emblemPhotoCaption}>실제 책장 사진</span>
                            </div>
                        )}
                    </div>}
                    </div>
                </FadeInSection>
            </header>
            <div className={styles.caseGrid}>
                <section className={styles.duties}>
                    <FadeInSection>
                        <h4>맡은 일</h4>
                        <ProjectDuties duties={duties} />
                    </FadeInSection>
                </section>
                <div className={styles.stage} data-tone={darkStage ? "dark" : undefined}>
                    <FadeInSection><ProjectMedia project={project} shots={shots} /></FadeInSection>
                </div>
            </div>
            {stories.map(({ title: storyTitle, kind, labels = ["문제", "해결"], metrics, problem, solution, visuals, slot }, index) => {
                const solvingCount = stories.filter((item) => !item.kind).length;
                const header = (
                    <header className={styles.storyHeader}>
                        <span>{kind ?? `문제 해결${solvingCount > 1 ? ` ${stories.slice(0, index + 1).filter((item) => !item.kind).length}` : ""}`}</span>
                        <h4>{storyTitle}</h4>
                        {metrics && (
                            <dl className={styles.metrics} aria-label="수치로 본 결과">
                                {metrics.map(({ value, label }) => {
                                    const [before, after] = value.includes(" → ") ? value.split(" → ") : [undefined, value];
                                    return (
                                        <div key={label}>
                                            <dt>{label}</dt>
                                            <dd className={styles.metricValue}>
                                                {before && <><s>기존 {before}</s><i aria-hidden="true">→</i><span className={styles.srOnly}>에서</span></>}
                                                <strong>{after}</strong>
                                            </dd>
                                        </div>
                                    );
                                })}
                            </dl>
                        )}
                    </header>
                );
                const text = (
                    <div className={styles.storyText}>
                        <div data-kind="problem">
                            <h5>{labels[0]}</h5>
                            <ul role="list">{problem.map((line) => <li key={line}>{rich(line)}</li>)}</ul>
                        </div>
                        <div data-kind="solution">
                            <h5>{labels[1]}</h5>
                            <ul role="list">{solution.map((line) => <li key={line}>{rich(line)}</li>)}</ul>
                        </div>
                    </div>
                );
                const figures = visuals.map((visual) => <CaseVisualFigure key={visual.title} visual={visual} />);

                return (
                    <section key={storyTitle} className={styles.story}>
                        <FadeInSection>
                            {slot ? (
                                // 3D 요소 자리가 있는 구성: 위쪽은 제목과 본문 옆에 3D 요소, 아래쪽은 그림을 나란히
                                <div className={styles.storySlotGrid}>
                                    {header}
                                    {text}
                                    <div className={styles.storySlot} data-story-slot={slot} data-filled={hasStorySlotScene(slot) || undefined} aria-hidden="true">
                                        {hasStorySlotScene(slot) ? <StorySlotScene slot={slot} /> : <span>3D</span>}
                                    </div>
                                    {figures.length > 0 && <div className={styles.storyFigures}>{figures}</div>}
                                </div>
                            ) : (
                                <>
                                    {header}
                                    <div className={styles.storyBody} data-visuals={visuals.length > 0}>
                                        {text}
                                        {figures.length > 0 && <div className={styles.storyVisuals}>{figures}</div>}
                                    </div>
                                </>
                            )}
                        </FadeInSection>
                    </section>
                );
            })}
            {architecture && (
                <details className={styles.architecture}>
                    <summary>구현한 서비스 흐름 <span aria-hidden="true">＋</span></summary>
                    <CaseVisualFigure visual={architecture} hideTitle />
                </details>
            )}
        </article>
    );
}

/** overrides: 비교 페이지에서 특정 프로젝트의 내용만 바꿔 볼 때 쓴다 */
export default function Studio5Cases({ overrides }: { overrides?: Partial<Record<MainProjectId, CaseDetail>> } = {}) {
    return (
        <section id="project-cases" aria-labelledby="studio5-case-title" className={styles.cases} tabIndex={-1}>
            <h2 id="studio5-case-title" className={styles.sectionTitle}>프로젝트 상세</h2>
            {mainProjects.map((project) => <ProjectCase project={project} detail={overrides?.[project.id as MainProjectId]} key={project.id} />)}
        </section>
    );
}

export function Studio5Career() {
    return (
        <section id="career" aria-labelledby="studio5-career-title" className={styles.career} data-studio5-section data-wash="#eef0f5" tabIndex={-1}>
            <StudioSectionTitle id="studio5-career-title">이력과 수상</StudioSectionTitle>
            <FadeInSection className={styles.careerGrid}>
                <div className={styles.careerGroups}>
                    {careerGroups.map(({ kind, label }) => (
                        <section key={kind} className={styles.careerGroup} data-kind={kind} aria-labelledby={`career-${kind}`}>
                            <h3 id={`career-${kind}`}>{label}</h3>
                            <ul role="list">
                                {studioCareer.filter((item) => item.kind === kind).map(({ period, title, description }) => (
                                    <li key={title}>
                                        <h4>{title}</h4>
                                        <time>{period}</time>
                                        <p>{description}</p>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ))}
                </div>
                <section>
                    <h3>수상</h3>
                    <ul className={styles.majorAwards} role="list" aria-label="주요 수상">
                        {majorAwards.map(({ title, detail, award }) => (
                            <li key={title}><strong>{award}</strong><h4>{title}</h4><p>{detail}</p></li>
                        ))}
                    </ul>
                    <ul className={styles.otherAwards} role="list" aria-label="그 외 수상">
                        {otherAwards.map(({ title, detail, award }) => (
                            <li key={title}><h4>{title}</h4><p>{detail}</p><span>{award}</span></li>
                        ))}
                    </ul>
                </section>
            </FadeInSection>
        </section>
    );
}
