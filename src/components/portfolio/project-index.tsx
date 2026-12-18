import type { CSSProperties, ReactNode } from "react";
import { mainProjectIds } from "@/data/caseDetails";
import { studioProjects, teamLabel, type StudioProject, type StudioProjectId } from "@/data/portfolioStudio";
import FadeInSection from "@/components/atoms/animation/fadeInSection";
import { devlinkLinks, devlinkPath } from "./devlink-mark";
import ProjectIndexNav from "./project-index-nav";
import { hasProjectLogo, projectLogoUrl, type ProjectLogoId } from "./project-logos";
import { StudioSectionTitle } from "./studio-section-title";
import styles from "./project-index.module.css";

type Role = "FrontEnd" | "BackEnd" | "AI 연동" | "Data";

const featuredIds: readonly StudioProjectId[] = ["devlink", "onmaum", "milliulsan", "meleti", "bbangbeomdae"];

type IndexDetail = { summary: string; roles: readonly Role[]; tint: string; ink: string };
type IconDetail = { icon: ReactNode; viewBox?: string };
const indexDetails: Record<ProjectLogoId, IndexDetail> & Record<Exclude<StudioProjectId, ProjectLogoId>, IndexDetail & IconDetail> = {
    devlink: {
        summary: "팀원들의 AI 코딩도구가 직접 대화",
        roles: ["FrontEnd", "BackEnd"],
        tint: "#d9eaff", ink: "#245d91",
        viewBox: "0 0 512 512",
        icon: <g stroke="none">
            {devlinkLinks.map(({ color, segments }) => <path key={color} d={devlinkPath(segments)} fill={color} />)}
        </g>,
    },
    onmaum: {
        summary: "전력 사용 패턴을 통한 1인 가구 안전 알림 서비스",
        roles: ["FrontEnd", "Data"],
        tint: "#ffe5d0", ink: "#9a4d28",
    },
    milliulsan: {
        summary: "울산 생활 정보를 모아 보는 맞춤형 대시보드",
        roles: ["FrontEnd", "BackEnd"],
        tint: "#e0f2fc", ink: "#1f6f8b",
    },
    meleti: {
        summary: "책 크기를 3D로 비교하는 독서 기록 서비스",
        roles: ["FrontEnd"],
        tint: "#e4e7ed", ink: "#3f4b5c",
    },
    bbangbeomdae: {
        summary: "영수증 리뷰와 수집 미션을 결합한 대전 빵집 투어",
        roles: ["FrontEnd"],
        tint: "#f6e6ca", ink: "#8a5a24",
    },
    elephantB2B: {
        summary: "기업의 협업 이력, 사업 자료를 AI가 자동으로 정리하고 고객사에 제공하는 서비스",
        roles: ["FrontEnd"],
        tint: "#e1e9fb", ink: "#324f86",
    },
    gordi: {
        summary: "친구와 함께 옷의 순위를 정하고 가상피팅까지 해보는 티어메이커 서비스",
        roles: ["FrontEnd"],
        tint: "#ede3fa", ink: "#5b4a9e",
        icon: <path d="m8 4-5 3 2.5 5L8 11v8h8v-8l2.5 1L21 7l-5-3a4 4 0 0 1-8 0Z" />,
    },
    lumos: {
        summary: "야간 관광지와 추천 여행 코스를 확인하는 서비스",
        roles: ["FrontEnd"],
        tint: "#e5e9f6", ink: "#3e4d81",
        icon: <><path d="M17.5 15.6A7.3 7.3 0 0 1 8.4 6.5a7.5 7.5 0 1 0 9.1 9.1Z" /><path d="M17.5 3.5v6m-3-3h6m-1 4v4m-2-2h4" /></>,
    },
    millivie: {
        summary: "영화를 탐색하고 리뷰와 평점을 남기는 서비스",
        roles: ["FrontEnd", "Data"],
        tint: "#e8e9ee", ink: "#50566b",
        icon: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M7 5v14m10-14v14M3 10h4m-4 4h4m10-4h4m-4 4h4m-10-4 3.5 2-3.5 2Z" /></>,
    },
    traveldamoa: {
        summary: "여행지를 추천받고 관광지의 혼잡도를 실시간으로 조회",
        roles: ["FrontEnd"],
        tint: "#e6efda", ink: "#4e682f",
        icon: <><path d="M19 9.5a7 7 0 1 0-14 0c0 4.1 7 10.5 7 10.5s7-6.4 7-10.5Z" /><circle cx="12" cy="9.5" r="2.3" /></>,
    },
};

const featuredProjects = featuredIds.flatMap((id) => studioProjects.filter((project) => project.id === id));
const mainProjects = mainProjectIds.flatMap((id) => studioProjects.filter((project) => project.id === id));
const otherProjects = mainProjects.filter(({ id }) => !featuredIds.includes(id));
/* 상세 페이지 없이 한 줄로만 소개하는 프로젝트 */
const minorProjects = studioProjects.filter(({ id }) => !mainProjectIds.some((mainId) => mainId === id));

function ProjectIcon({ id }: { id: StudioProjectId }) {
    if (hasProjectLogo(id)) {
        return <svg viewBox="0 0 24 24" data-project-logo={id} focusable="false"><image href={projectLogoUrl(id)} width="24" height="24" /></svg>;
    }

    const { icon, viewBox = "0 0 24 24" } = indexDetails[id];

    return <svg viewBox={viewBox} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" focusable="false">{icon}</svg>;
}

export const studio5IndexEntries = mainProjects.map(({ id, title }) => {
    const { summary, roles, tint, ink } = indexDetails[id];
    return { id: `case-${id}`, title, summary, roles, tint, ink, icon: <ProjectIcon id={id} /> };
});

function Award({ award }: { award: string }) {
    return (
        <span className={styles.award}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                <circle cx="12" cy="9" r="5.5" /><path d="m8.6 13.4-1.4 7.1 4.8-2.6 4.8 2.6-1.4-7.1" />
            </svg>
            {award} 수상
        </span>
    );
}

function ProjectIndexItem({ project }: { project: StudioProject }) {
    const { summary, roles, tint, ink } = indexDetails[project.id];
    const { team, award } = project;

    return (
        <li>
            <a href={`#case-${project.id}`} className={styles.projectLink}
                style={{ "--project-tint": tint, "--project-ink": ink } as CSSProperties}>
                <div className={styles.icon} data-project-model={project.id} aria-hidden="true">
                    <ProjectIcon id={project.id} />
                    <canvas className={styles.iconCanvas} />
                </div>
                <div className={styles.projectLabel}>
                    <div className={styles.titleLine}>
                        <strong>{project.title}</strong>
                        <span className={styles.meta}>
                            <span className={styles.scale}>{teamLabel(team, true)}</span>
                            {award && <Award award={award} />}
                        </span>
                    </div>
                    <p>{summary}</p>
                </div>
                <div className={styles.badges}>
                    <span className={styles.roles} role="group" aria-label="담당 영역">
                        <span className={styles.rolesLabel} aria-hidden="true">담당</span>
                        {roles.map((role) => <span key={role} className={styles.badge} data-role={role}>{role}</span>)}
                    </span>
                </div>
                <span className={styles.arrow} aria-hidden="true">→</span>
            </a>
        </li>
    );
}

function MinorProjectItem({ project }: { project: StudioProject }) {
    const { summary } = indexDetails[project.id];
    const github = project.links.find(({ label }) => label === "GitHub");

    return (
        <li>
            <strong>{project.title}</strong>
            <p>{summary} <span className={styles.minorMeta}><span className={styles.scale}>{teamLabel(project.team, true)}</span>{project.award && <Award award={project.award} />}</span></p>
            <span className={styles.minorStack}>{project.stack.slice(0, 4).join(" · ")}</span>
            {github
                ? <a href={github.href} aria-label={`${project.title} GitHub`}>GitHub <span aria-hidden="true">↗</span></a>
                : <span aria-hidden="true" />}
        </li>
    );
}

export default function Studio5ProjectIndex() {
    return (
        <section id="project-index" className={styles.index} data-studio5-section data-wash="#f2f4f9" aria-labelledby="studio5-index-title" tabIndex={-1}>
            <StudioSectionTitle id="studio5-index-title">프로젝트</StudioSectionTitle>

            <ProjectIndexNav>
                <FadeInSection>
                    <h3 className={styles.groupTitle} id="studio5-featured-title">대표 프로젝트</h3>
                    <ul className={styles.featured} data-featured-projects role="list" aria-labelledby="studio5-featured-title">
                        {featuredProjects.map((project) => <ProjectIndexItem key={project.id} project={project} />)}
                    </ul>
                </FadeInSection>
                <FadeInSection className={styles.otherGroup}>
                    <h3 className={styles.groupTitle} id="studio5-other-title">팀 프로젝트</h3>
                    <ul className={styles.other} role="list" aria-labelledby="studio5-other-title">
                        {otherProjects.map((project) => <ProjectIndexItem key={project.id} project={project} />)}
                    </ul>
                </FadeInSection>
                <FadeInSection className={styles.minorGroup}>
                    <h3 className={styles.minorTitle} id="studio5-minor-title">그 외 프로젝트</h3>
                    <ul className={styles.minor} role="list" aria-labelledby="studio5-minor-title">
                        {minorProjects.map((project) => <MinorProjectItem key={project.id} project={project} />)}
                    </ul>
                </FadeInSection>
            </ProjectIndexNav>
        </section>
    );
}
