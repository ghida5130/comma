import Image from "next/image";
import FadeInSection from "@/components/atoms/animation/fadeInSection";
import type { CSSProperties } from "react";
import { caseDetails, mainProjectIds, type CaseDetail, type MainProjectId } from "@/data/caseDetails";
import { studioCareer, studioProjects, type CareerKind, type StudioProject } from "@/data/portfolioStudio";
import { prizeData } from "@/data/prizeData";
import skillIconData from "@/data/skillIconData";
import { CaseVisualFigure, rich } from "./case-visuals";
import type { ComponentType } from "react";
import CaseEmblem from "./case-emblem";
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

/* accent·wash는 PPT 포트폴리오의 프로젝트별 색상과 맞춥니다. */
const caseDesigns: Record<MainProjectId, { layout: CaseLayout; wash: string; surface: string; accent: string; soft: string; focus?: number; darkStage?: boolean }> = {
    devlink: { layout: "split", wash: "#ebf3fa", surface: "#cce6fa", accent: "#245d91", soft: "#ebf3fa", focus: 1 },
    onmaum: { layout: "reverse", wash: "#fef2e5", surface: "#ffca95", accent: "#9a4d28", soft: "#fef2e5" },
    milliulsan: { layout: "split", wash: "#eaf3f7", surface: "#d7edf8", accent: "#1f6f8b", soft: "#eaf3f7" },
    meleti: { layout: "reverse", wash: "#eef0f2", surface: "#d9dce0", accent: "#3f4b5c", soft: "#eef0f2", focus: 1 },
    bbangbeomdae: { layout: "split", wash: "#f7efe2", surface: "#efdfc7", accent: "#8a5a24", soft: "#f7efe2" },
    gordi: { layout: "reverse", wash: "#f1ecf9", surface: "#e6d6f7", accent: "#5b4a9e", soft: "#f1ecf9", focus: 2 },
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

const stackIcons = new Map([
    ...Object.values(skillIconData).map(({ title, icon }) => [title, icon] as const),
    ["AWS EC2", skillIconData.aws.icon],
    ["Express", skillIconData.express.icon],
    ["WebSocket", skillIconData.stomp.icon],
]);

const majorAwardTitles = [
    "삼성 청년 SW·AI 아카데미 자율 프로젝트",
    "로컬 AI 메이커스랩",
    "이스트캠프",
    "2022 한국관광공사 관광데이터 활용 공모전",
];

const careerKinds: Record<CareerKind, string> = {
    education: "교육",
    certificate: "자격",
    activity: "대외활동",
    university: "대학",
};
const majorAwards = majorAwardTitles.flatMap((title) => prizeData.filter((prize) => prize.title === title));
const otherAwards = prizeData.filter(({ title }) => !majorAwardTitles.includes(title));

function ProjectMedia({ project, focus = 0 }: { project: StudioProject; focus?: number }) {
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

    const featuredImage = project.images[focus] ?? project.images[0];
    const rest = project.images.filter(({ src }) => src !== featuredImage.src);
    const captionPrefix = `${project.title} - `;
    const screenshots = [featuredImage, ...rest].map(({ src, alt }) => {
        const [width, height] = studioScreenSize(src);
        const caption = alt.startsWith(captionPrefix) ? alt.slice(captionPrefix.length) : alt;
        return { src, alt, caption, width, height };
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
                                const icon = stackIcons.get(technology);
                                return (
                                    <li key={technology}>
                                        {icon && <Image src={icon} alt="" width={20} height={20} />}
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

function ProjectCase({ project, detail }: { project: StudioProject; detail?: CaseDetail }) {
    const { title, description } = project;
    const githubLinks = project.links.filter(({ label }) => label.includes("GitHub"));
    const id = project.id as MainProjectId;
    const { layout, wash, surface, accent, soft, focus, darkStage } = caseDesigns[id];
    const { highlights, duties, stories, architecture } = detail ?? caseDetails[id];

    const FlatEmblem = flatEmblems[id];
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
                    <div className={styles.headerGrid}>
                    <div className={styles.headerText}>
                    <div className={styles.titleRow}>
                        <h3 id={`case-title-${id}`}>{title}</h3>
                        {githubLinks.length > 0 && (
                            <ul className={styles.sourceLinks} role="list" aria-label={`${title} GitHub`}>
                                {githubLinks.map(({ href, label }) => (
                                    <li key={href}><a href={href}>{label} <span aria-hidden="true">↗</span></a></li>
                                ))}
                            </ul>
                        )}
                    </div>
                    <p className={styles.description}>{description}</p>
                    <ProjectMeta project={project} />
                    </div>
                    {/* 프로젝트를 상징하는 3D 요소가 들어갈 자리 (배경 없음) */}
                    <div className={styles.emblem} data-case-emblem={id} data-filled={hasEmblem(id) || id in flatEmblems || undefined} aria-hidden={id === "bbangbeomdae" || id === "gordi" ? undefined : true}>
                        {hasEmblem(id) ? <CaseEmblem kind={id} /> : FlatEmblem ? <FlatEmblem /> : <span>3D</span>}
                    </div>
                    </div>
                </FadeInSection>
            </header>
            <FadeInSection>
                <dl className={styles.highlights} aria-label="핵심 성과">
                    {highlights.map(({ value, label, note }) => (
                        <div key={label}>
                            <dt>{label}</dt>
                            <dd><strong>{value}</strong>{note && <span>{note}</span>}</dd>
                        </div>
                    ))}
                </dl>
            </FadeInSection>
            <div className={styles.caseGrid}>
                <section className={styles.duties}>
                    <FadeInSection>
                        <h4>맡은 일</h4>
                        <ul role="list">{duties.map((duty) => <li key={duty}>{rich(duty)}</li>)}</ul>
                    </FadeInSection>
                </section>
                <div className={styles.stage} data-tone={darkStage ? "dark" : undefined}>
                    <FadeInSection><ProjectMedia project={project} focus={focus} /></FadeInSection>
                </div>
            </div>
            {stories.map(({ title: storyTitle, kind, problem, solution, visuals, slot }, index) => {
                const solvingCount = stories.filter((item) => !item.kind).length;
                const header = (
                    <header className={styles.storyHeader}>
                        <span>{kind ?? `문제 해결${solvingCount > 1 ? ` ${stories.slice(0, index + 1).filter((item) => !item.kind).length}` : ""}`}</span>
                        <h4>{storyTitle}</h4>
                    </header>
                );
                const text = (
                    <div className={styles.storyText}>
                        <div data-kind="problem">
                            <h5>문제</h5>
                            <ul role="list">{problem.map((line) => <li key={line}>{rich(line)}</li>)}</ul>
                        </div>
                        <div data-kind="solution">
                            <h5>해결</h5>
                            <ul role="list">{solution.map((line) => <li key={line}>{rich(line)}</li>)}</ul>
                        </div>
                    </div>
                );
                const [firstVisual, ...restVisuals] = visuals;

                return (
                    <section key={storyTitle} className={styles.story}>
                        <FadeInSection>
                            {slot && firstVisual ? (
                                // 3D 요소 자리가 있는 구성: 자리는 제목 오른쪽부터 첫 그림 오른쪽까지 차지
                                <div className={styles.storySlotGrid}>
                                    {header}
                                    {text}
                                    <div className={styles.storyFirst}><CaseVisualFigure visual={firstVisual} /></div>
                                    <div className={styles.storySlot} data-story-slot={slot} data-filled={hasStorySlotScene(slot) || undefined} aria-hidden="true">
                                        {hasStorySlotScene(slot) ? <StorySlotScene slot={slot} /> : <span>3D</span>}
                                    </div>
                                    {restVisuals.length > 0 && (
                                        <div className={styles.storyRest}>
                                            {restVisuals.map((visual) => <CaseVisualFigure key={visual.title} visual={visual} />)}
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <>
                                    {header}
                                    <div className={styles.storyBody} data-visuals={visuals.length > 0}>
                                        {text}
                                        {visuals.length > 0 && (
                                            <div className={styles.storyVisuals}>
                                                {visuals.map((visual) => <CaseVisualFigure key={visual.title} visual={visual} />)}
                                            </div>
                                        )}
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
                <section>
                    <h3>교육·활동·자격</h3>
                    <ol role="list">
                        {studioCareer.map(({ kind, period, title, description }) => (
                            <li key={title} data-kind={kind}>
                                <h4>{title}</h4>
                                <b>{careerKinds[kind]}</b>
                                <time>{period}</time>
                                <p>{description}</p>
                            </li>
                        ))}
                    </ol>
                </section>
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
