import type { CSSProperties, ReactNode } from "react";
import { mainProjectIds } from "@/data/caseDetails";
import { studioProjects, type StudioProject, type StudioProjectId } from "@/data/portfolioStudio";
import FadeInSection from "@/components/atoms/animation/fadeInSection";
import { devlinkLinks, devlinkPath } from "./devlink-mark";
import ProjectIndexNav from "./project-index-nav";
import { hasProjectLogo, projectLogoUrl, type ProjectLogoId } from "./project-logos";
import { StudioSectionTitle } from "./studio-section-title";
import styles from "./project-index.module.css";

type Role = "FrontEnd" | "BackEnd" | "AI 연동" | "Data";

const featuredIds: readonly StudioProjectId[] = ["devlink", "onmaum", "milliulsan", "meleti", "bbangbeomdae"];

/* team: 팀 인원(숫자), 인원을 확인하지 못한 팀("team"), 개인("solo") */
type IndexDetail = { summary: string; roles: readonly Role[]; tint: string; ink: string; team: number | "team" | "solo"; award?: string };
type IconDetail = { icon: ReactNode; viewBox?: string };
const indexDetails: Record<ProjectLogoId, IndexDetail> & Record<Exclude<StudioProjectId, ProjectLogoId>, IndexDetail & IconDetail> = {
    devlink: {
        summary: "팀원의 AI 코딩 도구를 연결하는 협업 서비스",
        roles: ["FrontEnd", "BackEnd", "AI 연동"],
        team: 6, award: "우수상",
        tint: "#d9eaff", ink: "#245d91",
        viewBox: "0 0 512 512",
        icon: <g stroke="none">
            {devlinkLinks.map(({ color, segments }) => <path key={color} d={devlinkPath(segments)} fill={color} />)}
        </g>,
    },
    onmaum: {
        summary: "전력 사용 패턴으로 1인 가구의 상태를 살피는 서비스",
        roles: ["FrontEnd", "Data"],
        team: 6,
        tint: "#ffe5d0", ink: "#9a4d28",
    },
    milliulsan: {
        summary: "울산 생활 정보를 모아 보는 맞춤형 대시보드",
        roles: ["FrontEnd", "BackEnd"],
        team: "solo",
        tint: "#e0f2fc", ink: "#1f6f8b",
    },
    meleti: {
        summary: "책 크기를 3D로 비교하는 독서 기록 서비스",
        roles: ["FrontEnd"],
        team: "solo",
        tint: "#e4e7ed", ink: "#3f4b5c",
    },
    bbangbeomdae: {
        summary: "영수증 리뷰와 수집 미션을 결합한 대전 빵집 투어",
        roles: ["FrontEnd"],
        team: 5,
        tint: "#f6e6ca", ink: "#8a5a24",
    },
    elephantB2B: {
        summary: "기업의 협업 이력과 사업 자료를 조회하는 대시보드",
        roles: ["FrontEnd"],
        team: "team", award: "최우수상",
        tint: "#e1e9fb", ink: "#324f86",
    },
    gordi: {
        summary: "아바타로 의상을 비교하고 순위를 함께 정하는 서비스",
        roles: ["FrontEnd"],
        team: 7,
        tint: "#ede3fa", ink: "#5b4a9e",
        icon: <path d="m8 4-5 3 2.5 5L8 11v8h8v-8l2.5 1L21 7l-5-3a4 4 0 0 1-8 0Z" />,
    },
    lumos: {
        summary: "야간 관광지와 추천 여행 코스를 확인하는 서비스",
        roles: ["FrontEnd"],
        team: "team",
        tint: "#e5e9f6", ink: "#3e4d81",
        icon: <><path d="M17.5 15.6A7.3 7.3 0 0 1 8.4 6.5a7.5 7.5 0 1 0 9.1 9.1Z" /><path d="M17.5 3.5v6m-3-3h6m-1 4v4m-2-2h4" /></>,
    },
    millivie: {
        summary: "영화를 탐색하고 리뷰와 평점을 남기는 서비스",
        roles: ["FrontEnd", "Data"],
        team: "solo",
        tint: "#e8e9ee", ink: "#50566b",
        icon: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M7 5v14m10-14v14M3 10h4m-4 4h4m10-4h4m-4 4h4m-10-4 3.5 2-3.5 2Z" /></>,
    },
    traveldamoa: {
        summary: "관광지별 혼잡도를 지도에서 비교하는 서비스",
        roles: ["FrontEnd"],
        team: 4, award: "장려상",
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

function ProjectMeta({ id }: { id: StudioProjectId }) {
    const { team, award } = indexDetails[id];
    const kind = team === "solo" ? "개인 프로젝트" : team === "team" ? "팀 프로젝트" : `${team}인 팀 프로젝트`;

    return (
        <>
            <span className={styles.badge} data-meta={team === "solo" ? "solo" : "team"}>{kind}</span>
            {award && <span className={styles.badge} data-meta="award">{award} 수상</span>}
        </>
    );
}

function ProjectIndexItem({ project }: { project: StudioProject }) {
    const { summary, roles, tint, ink } = indexDetails[project.id];

    return (
        <li>
            <a href={`#case-${project.id}`} className={styles.projectLink}
                style={{ "--project-tint": tint, "--project-ink": ink } as CSSProperties}>
                <div className={styles.icon} data-project-model={project.id} aria-hidden="true">
                    <ProjectIcon id={project.id} />
                    <canvas className={styles.iconCanvas} />
                </div>
                <div className={styles.projectLabel}>
                    <strong>{project.title}</strong>
                    <p>{summary}</p>
                </div>
                <div className={styles.badges} role="group" aria-label="프로젝트 형태와 담당 분야">
                    <ProjectMeta id={project.id} />
                    {roles.map((role) => <span key={role} className={styles.badge} data-role={role}>{role}</span>)}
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
            <p>{summary} <span className={styles.minorMeta}><ProjectMeta id={project.id} /></span></p>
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
