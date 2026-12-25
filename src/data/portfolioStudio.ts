import projectDetailData from "./projectDetailData";
import { myProjectData } from "./projectData";

type ExistingProject = "bbangbeomdae" | "onmaum" | "meleti" | "elephantB2B" | "gordi" | "milliulsan" | "lumos" | "millivie" | "traveldamoa";

export type StudioProjectId = "devlink" | ExistingProject;

export interface StudioProject {
    id: StudioProjectId;
    title: string;
    description: string;
    headline: string;
    category: string;
    /** 팀 인원(숫자), 인원을 확인하지 못한 팀("team"), 개인("solo") */
    team: number | "team" | "solo";
    award?: string;
    /** "메인 역할 (보조 설명) • 메인 역할 (보조 설명)". 메인 역할은 프로젝트 목차의 담당 뱃지와 맞춤 */
    role: string;
    period?: string;
    stack: string[];
    contributions: string[];
    caseStudy: {
        problem: string;
        action: string;
        result: string;
        lesson: string;
    };
    metrics: { value: string; label: string; note: string }[];
    images: { src: string; alt: string }[];
    links: { href: string; label: string }[];
}

const screenshotFolder = "/portfolio-studio";

function existingProject(id: ExistingProject, copy: Omit<StudioProject, "id" | "title" | "description" | "images">): StudioProject {
    const { title, description, link, github, serverGithub } = myProjectData[id];

    return {
        ...copy,
        id,
        title,
        description,
        images: projectDetailData[id].images.map(({ title: alt, content }) => ({
            src: `${screenshotFolder}/${content.split("/").pop()}`,
            alt,
        })),
        links: [
            ...(link ? [{ href: link, label: "서비스" }] : []),
            ...(github ? [{ href: github, label: "GitHub" }] : []),
            ...(serverGithub ? [{ href: serverGithub, label: "서버 GitHub" }] : []),
            ...copy.links,
        ],
    };
}

export const studioProjects: readonly StudioProject[] = [
    {
        id: "devlink",
        title: "DevLink",
        description: "팀원들의 AI 코딩 도구가 MCP로 직접 대화를 주고받으며 작업을 요청하고 진행 상황을 공유하는 오픈소스 서비스",
        headline: "인증 분리와 SSE 전환, 전환 후 생긴 로그아웃 문제 해결",
        category: "오픈소스 협업 도구",
        team: 6,
        award: "우수상",
        role: "프론트엔드 (3D 팀 스페이스 및 협업 대시보드) • 백엔드 (인증과 인가, 팀 관리 API, 실시간 동기화)",
        period: "2026.10.06–11.23",
        stack: ["React", "TypeScript", "Vite", "TanStack Query", "Three.js", "i18next", "Spring Boot", "PostgreSQL", "SSE", "MCP"],
        contributions: [
            "팀·Agent 관리 화면과 작업 대화를 구현했습니다. 이전 대화를 읽을 때는 스크롤 위치를 유지하고 새 메시지를 읽는 중에는 하단을 따라가도록 했습니다.",
            "대시보드 사용자는 서버 세션으로, Agent는 토큰으로 인증하도록 분리하고 폴링을 SSE로 전환했습니다. 서버는 이벤트를 보내기 전에 팀 소속을 확인합니다.",
            "한영 UI 전환과 GitHub Issue·PR 양식을 구현했습니다. 3D 팀 스페이스에는 실제 Agent 접속·작업 상태를 연결했습니다.",
            "작업 생성과 Agent 삭제가 겹칠 때 잘못된 참조가 남는 문제를 외래키 두 개로 막았습니다. 두 실행 순서에서 API 응답과 DB 상태를 확인하는 회귀 케이스를 작성했습니다.",
        ],
        caseStudy: {
            problem: "폴링을 SSE로 전환한 뒤 대시보드를 켜 두기만 하면 30분 뒤 로그아웃되었습니다. 폴링 요청이 세션 만료 시간도 연장하고 있었는데 그 역할이 사라졌기 때문입니다.",
            action: "네 가지 방법을 비교하고 SSE 연결 시간을 세션 만료 시간의 절반으로 줄였습니다. 만료 전에 재연결하면서 세션이 갱신됩니다.",
            result: "세션 30분 조건에서 가상 사용자 100명 중 로그아웃된 사용자가 98명에서 0명으로 줄었습니다.",
            lesson: "기능을 바꿀 때는 기존 기능이 함께 하던 역할까지 확인해야 했습니다.",
        },
        metrics: [
            { value: "4개", label: "Agent 삭제 경합 회귀 케이스", note: "요청·수신 Agent별 두 실행 순서 검증. 생성 우선 케이스는 오래된 조회 결과를 주입" },
        ],
        images: [
            { src: `${screenshotFolder}/01-dashboard-full.jpg`, alt: "DevLink 팀 대시보드 · 데모 데이터" },
            { src: `${screenshotFolder}/02-task-request.jpg`, alt: "DevLink 작업 요청 화면" },
            { src: `${screenshotFolder}/03-agent-conversation.jpg`, alt: "DevLink 작업 대화와 진행 상태" },
            { src: `${screenshotFolder}/04-team-space.jpg`, alt: "DevLink Agent 연결을 표시하는 3D 팀 스페이스" },
            { src: `${screenshotFolder}/05-source-map.jpg`, alt: "DevLink 소스 코드 의존 관계 화면" },
        ],
        links: [
            { href: "https://about.devlink.ai.kr/", label: "서비스 소개" },
            { href: "https://github.com/DevLink-labs/DevLink_frontend", label: "프론트엔드 GitHub" },
            { href: "https://github.com/DevLink-labs/DevLink_server/pull/93", label: "SSE 서버 구현" },
            { href: "https://github.com/DevLink-labs/DevLink_frontend/pull/33", label: "SSE 화면 동기화" },
            { href: "https://github.com/DevLink-labs/DevLink_server/pull/80", label: "DB 경합 수정" },
        ],
    },
    existingProject("bbangbeomdae", {
        headline: "API 응답별 상세 화면 표시",
        category: "모바일 웹 성능",
        team: 5,
        role: "프론트엔드 (상세 페이지 로딩 개선, MSW 모킹 환경)",
        period: "2026.05.25–09.25",
        stack: ["React", "TypeScript", "TanStack Query", "Redux", "Tailwind CSS", "MSW", "카카오맵 SDK"],
        contributions: [
            "빵집 상세 화면이 API 응답을 받은 영역부터 콘텐츠를 표시하도록 만들었습니다.",
            "한글 폰트를 유니코드 범위별로 나누고 리뷰·추천 이미지는 필요한 시점에 불러오도록 수정했습니다.",
            "MSW를 켜고 끌 수 있게 구성했습니다. 같은 요청을 실제 서버와 비교하고 인증·서버 오류에 따른 화면도 확인했습니다.",
        ],
        caseStudy: {
            problem: "빵집 상세 정보와 리뷰 그리고 추천을 병렬로 불러왔지만 세 응답이 모두 도착해야 콘텐츠가 보였습니다. 네트워크 기록에서는 폰트가 전체 전송량의 절반 이상을 차지했습니다.",
            action: "각 영역에 스켈레톤을 두고 응답이 도착하는 대로 교체했습니다. 한글 폰트는 화면에 쓰인 글자가 속한 파일을 불러오게 나눴습니다. 대표 이미지 아래에 있는 리뷰·추천 이미지에는 지연 로딩을 적용했습니다.",
            result: "동일한 상세 페이지의 Lighthouse 비교에서 LCP가 0.7초 개선됐습니다. 폰트 전송량은 약 68% 감소했고 전체 전송량은 약 37% 줄었습니다.",
            lesson: "첫 화면에서 읽을 수 있는 정보와 먼저 받아야 하는 리소스를 함께 정하면 어디부터 손댈지 분명해졌습니다.",
        },
        metrics: [
            { value: "2.8초 → 2.1초", label: "상세 페이지 LCP", note: "동일 페이지 Lighthouse 전후 측정" },
            { value: "약 37% 감소", label: "전체 네트워크 전송량", note: "폰트와 리뷰·추천 이미지 조정 후 비교" },
        ],
        links: [],
    }),
    existingProject("onmaum", {
        headline: "돌봄 상태 갱신과 학습 데이터 처리",
        category: "돌봄 서비스와 데이터 처리",
        team: 6,
        role: "팀장 • 프론트엔드 (대상자 PWA 웹, 담당자 대시보드) • 데이터 (학습 데이터 전처리, 분산 처리)",
        period: "2026.08.18–10.02",
        stack: ["React", "TypeScript", "TanStack Query", "SSE", "Web Push", "Python", "PyArrow", "Spark", "HDFS"],
        contributions: [
            "외출 시간을 고르면 바로 요청하도록 별도 시작 단계를 없앴습니다. 처리 중 추가 입력을 막고 서버 상태를 다시 읽은 뒤 완료를 안내했습니다.",
            "담당자 화면은 SSE로 최신 상태를 받고 연결이 복구되면 다시 조회합니다. 대상자는 Web Push에서 안부 요청을 확인하고 응답합니다.",
            "Jira의 계획과 실제 진행을 매주 비교했습니다. 지연 원인을 팀원과 확인해 일정과 남은 일을 조정했습니다.",
            "모델 담당자가 확인한 1Hz 기준에 맞춰 원본 전력 데이터를 집계하고 결측·품질 정보를 함께 보존했습니다.",
        ],
        caseStudy: {
            problem: "학습용 전력 CSV를 노트북 여러 대에 나누어 저장하려 했습니다. 전체 데이터를 한꺼번에 풀 공간이 부족했고 장비 사이의 전송도 오래 걸렸습니다.",
            action: "ChatGPT와 처리 구조를 검토한 뒤 네트워크 속도와 형식별 크기를 직접 쟀습니다. 한 채널씩 압축을 풀어 로컬에서 Parquet으로 바꾼 뒤 HDFS로 보내도록 순서를 바꿨습니다. 같은 SSD를 쓰는 압축 해제와 변환은 차례로 처리하고 업로드를 병행했습니다.",
            result: "전처리 결과를 36.60GB의 Parquet으로 정리했습니다. 기록된 동일 파일의 Silver → Gold 변환은 단일 장치 164분에서 최초 분산 169분으로 늘었습니다. 실행 구조와 노트북별 자원 사용을 조정해 111분으로 줄였습니다.",
            lesson: "작업을 더 나누기 전에 어디서 읽고 쓰는지부터 기록해야 자원을 늘릴 지점을 찾을 수 있었습니다.",
        },
        metrics: [
            { value: "164분 → 111분", label: "Silver → Gold 변환 시간", note: "동일 파일의 단일 장치와 최종 분산 실행 기록" },
            { value: "36.60GB", label: "최종 전처리 데이터", note: "1Hz 집계 후 Parquet 결과" },
        ],
        links: [],
    }),
    existingProject("meleti", {
        headline: "60권 책장 진입 시의 화면 멈춤 현상 개선",
        category: "3D 도서 뷰어",
        team: "solo",
        role: "프론트엔드 (3D 도서 뷰어와 책장, 페이지별 렌더링, 서버 세션 인증)",
        stack: ["Next.js", "TypeScript", "Three.js", "Firebase", "TanStack Query", "Redux", "Recharts"],
        contributions: [
            "책의 판형과 두께를 3D로 둘러보고 서재의 책을 책장에 꽂아 비교하는 화면을 만들었습니다.",
            "검색으로 들어오는 도서 상세는 서버에서 렌더링했습니다. 주기적으로 바뀌는 신간·베스트셀러 화면은 하루 단위로 재생성하도록 설정했습니다.",
            "3D 책장에서 가려진 면의 이미지 로드와 렌더링을 생략하고 이미지 업로드를 프레임별로 나눴습니다.",
        ],
        caseStudy: {
            problem: "60권 책장으로 전환하면 화면이 약 0.7초 멈췄습니다. 프레임 단위로 측정해 보니 이미지 240장을 한 프레임에 GPU로 올리는 작업이 멈춤 현상의 대부분이었습니다.",
            action: "이웃한 책과 크기를 비교해 가려진 면을 판정하고 그 면의 이미지 로드와 렌더링을 생략했습니다. 남은 업로드에는 프레임당 상한을 두고 책이 한 권씩 꽂히는 연출로 풀었습니다.",
            result: "60권 책장 진입 시 가장 긴 프레임이 723ms에서 27ms로 줄었고 이미지 업로드는 240장에서 131장으로 줄었습니다.",
            lesson: "추측보다 측정이 먼저였고, 작업의 총량을 줄이는 것과 한 프레임에 몰린 작업을 나누는 것은 서로 다른 문제였습니다.",
        },
        metrics: [
            { value: "723ms → 27ms", label: "책장 진입 시 가장 긴 프레임", note: "60권 책장 기준 · PC 개발 모드에서 측정" },
        ],
        links: [],
    }),
    existingProject("elephantB2B", {
        headline: "협업 이력과 사업 자료 검색",
        category: "기업 협업 대시보드",
        team: 4,
        award: "최우수상",
        role: "팀장 • 프론트엔드 (요구사항 분석, 자료 조회 화면, UI 개선)",
        period: "2025.08–09",
        stack: ["Google Apps Script", "Google Sheets", "Gemini API", "RAG"],
        contributions: [
            "기업 실무자 면담에 참여해 사회공헌 협업을 검토할 때 자주 찾는 자료와 조건을 정리했습니다.",
            "팀이 AI로 정리한 협업 이력과 사업 자료를 검색하고 확인하는 화면을 개발했습니다.",
            "MVP를 기업 담당자에게 보여주고 피드백을 받아 조회 화면의 정보 배치와 흐름을 손봤습니다.",
        ],
        caseStudy: {
            problem: "기업 담당자가 협업 제안을 준비할 때 이력과 사업 자료를 여러 곳에서 모아야 했습니다. 팀은 먼저 실제 문의 사례를 살피고 어떤 자료를 반복해서 찾는지 확인했습니다.",
            action: "팀은 문서에서 협업 관련 정보를 추출하고 분류했습니다. 담당한 검색 화면에는 정리된 이력과 프로그램을 제안 준비 작업에서 다시 찾을 수 있게 배치했습니다. 시안 검토 때 받은 의견을 조회 화면에 반영했습니다.",
            result: "자료 정리 시간이 약 90% 줄었다는 기업 담당자 피드백을 받았습니다. 팀은 로컬 AI 메이커스랩에서 최우수상을 받았고 서비스는 이후 기업 내부 업무에 쓰였습니다.",
            lesson: "검색 화면에 쓸 분류 항목을 정할 때 실무자가 제안서를 쓰기 전에 어떤 질문부터 하는지 확인하는 편이 기준을 잡기 쉬웠습니다.",
        },
        metrics: [
            { value: "약 90% 단축", label: "팀 서비스의 자료 정리 시간", note: "기업 담당자 피드백 기준" },
        ],
        links: [],
    }),
    existingProject("gordi", {
        headline: "요소를 기준으로 협업 커서 동기화",
        category: "실시간 협업 UI",
        team: 7,
        role: "프론트엔드 (협업 커서, AI 기능 화면 연동)",
        period: "2026.07.06–08.14",
        stack: ["React", "JavaScript", "TanStack Query", "Zustand", "Tailwind CSS", "WebSocket", "STOMP", "LiveKit"],
        contributions: [
            "의상 순위를 함께 정하는 티어메이커에서 참여자의 커서를 공유하는 기능을 구현했습니다.",
            "커서가 놓인 요소와 요소 안의 상대 위치를 메시지에 넣고 수신 쪽에서 화면 좌표를 다시 계산했습니다.",
        ],
        caseStudy: {
            problem: "같은 티어메이커 방에 들어와도 기기마다 화면 폭과 의상 배치가 달랐습니다. 화면 전체를 기준으로 위치를 보내면 상대방 화면에서 엉뚱한 의상을 가리켰습니다.",
            action: "티어와 의상 카드 등 각 요소에 찾을 수 있는 기준을 두었습니다. 요소의 식별값과 내부 좌표의 비율을 전송하고 받는 쪽에서 해당 요소의 실제 크기와 위치를 기준으로 커서를 그렸습니다.",
            result: "레이아웃이 다른 화면에서도 누가 어느 의상이나 순위를 가리키는지 볼 수 있게 됐습니다.",
            lesson: "협업에서 공유할 값은 화면의 위치보다 사용자가 선택한 대상에 가까워야 했습니다.",
        },
        metrics: [],
        links: [],
    }),
    existingProject("milliulsan", {
        headline: "지연 렌더링 이후 시계 초기화",
        category: "지역 정보 대시보드",
        team: "solo",
        role: "프론트엔드 (모듈형 대시보드) • 백엔드 (BFF 서버, 날씨 데이터 캐싱)",
        stack: ["React", "TypeScript", "styled-components", "Recoil", "TanStack Query", "Express", "AWS EC2"],
        contributions: [
            "공통 카드와 그리드를 여러 기능에 재사용해 사용자가 필요한 정보 모듈을 고르도록 했습니다.",
            "지역과 검색어를 기준으로 병원을 탐색하는 화면을 만들었습니다.",
            "Express 서버에서 예보 갱신 주기에 맞춰 3시간마다 날씨 자료를 받아 JSON으로 저장했습니다. 사용자 요청에는 저장한 자료를 반환했습니다.",
        ],
        caseStudy: {
            problem: "화면 밖의 모듈 내용을 나중에 그리도록 바꾸자 스크롤로 다시 나타난 시계가 12시에서 시작했습니다. 초기화가 먼저 실행될 때 바늘을 조정할 DOM이 없었습니다.",
            action: "시계 DOM과 초기화 로직을 같은 하위 컴포넌트에 넣었습니다. 화면에 들어와 컴포넌트가 마운트되는 시점에 ref와 useLayoutEffect로 현재 시각을 적용했습니다.",
            result: "화면 밖의 시계 내용은 계속 늦게 렌더링하면서 다시 화면에 나타난 시계는 현재 시각을 표시했습니다.",
            lesson: "지연 렌더링을 적용할 때는 화면에 다시 들어오는 흐름까지 확인해야 했습니다.",
        },
        metrics: [],
        links: [
            { href: "https://cstelladev.tistory.com/79", label: "시계 렌더링 기록" },
            { href: "https://cstelladev.tistory.com/60", label: "날씨 캐싱 기록" },
        ],
    }),
    existingProject("lumos", {
        headline: "MSW로 여행 화면의 API 흐름 확인",
        category: "야간 관광 서비스",
        team: "team",
        role: "프론트엔드 (Vue 화면 개발, API 요청 코드)",
        stack: ["Vue.js", "Pinia", "TanStack Query", "MSW", "Google Maps API"],
        contributions: [
            "야간 관광지 조회와 여행 코스 추천 화면을 Vue.js로 개발했습니다.",
            "Pinia와 TanStack Query로 화면에서 관리하는 값과 API에서 받아오는 데이터를 나눴습니다.",
        ],
        caseStudy: {
            problem: "여행지와 추천 코스 화면에 API 연결 코드가 필요했습니다. 서버 응답이 준비될 때까지 기다리면 화면 흐름을 늦게 확인하게 됐습니다.",
            action: "MSW로 예상 응답을 제공하고 실제 연결과 같은 요청 코드를 작성했습니다. 화면에서는 모의 응답을 받아 조회와 추천 흐름을 먼저 만들었습니다.",
            result: "서버 구현을 기다리는 동안에도 화면과 요청 코드 작업을 진행했습니다.",
            lesson: "같은 API 계약을 기준으로 응답을 대신할 수 있으면 화면 검토와 서버 개발을 함께 진행할 수 있었습니다.",
        },
        metrics: [],
        links: [],
    }),
    existingProject("millivie", {
        headline: "최근 본 영화와 목록 이어보기",
        category: "영화 탐색과 리뷰",
        team: "solo",
        role: "프론트엔드 (영화 탐색, 로그인과 리뷰 화면) • 데이터 (리뷰 저장, 평균 평점 계산)",
        stack: ["Next.js", "JavaScript", "MongoDB"],
        contributions: [
            "영화 탐색과 검색 그리고 즐겨찾기 화면을 만들었습니다.",
            "리뷰를 MongoDB에 영화별로 저장하고 저장이 끝난 뒤 해당 영화의 평균 점수를 다시 계산했습니다.",
            "이미지·폰트와 문서 구조를 조정하고 이미지 대체 텍스트와 접근성 이름을 정리했습니다.",
        ],
        caseStudy: {
            problem: "영화 상세를 오가며 여러 작품을 비교할 때 방금 본 영화를 다시 찾아야 했습니다. 긴 목록을 살펴볼 때는 다음 페이지를 이어서 불러올 방법도 필요했습니다.",
            action: "sessionStorage에 최근 본 영화를 기록하고 목록 끝에 도달하면 IntersectionObserver로 다음 데이터를 불러왔습니다.",
            result: "같은 브라우저 탭에서 최근 본 영화로 돌아갈 수 있고 목록도 스크롤을 이어가며 살펴볼 수 있게 됐습니다.",
            lesson: "탐색 화면은 새 항목을 발견하는 흐름과 이전 항목으로 돌아오는 흐름을 함께 만들 때 쓰기 편했습니다.",
        },
        metrics: [],
        links: [
            { href: "https://cstelladev.tistory.com/20", label: "목록 무한스크롤 기록" },
            { href: "https://cstelladev.tistory.com/41", label: "평균 평점 계산 기록" },
        ],
    }),
    existingProject("traveldamoa", {
        headline: "지도 핀으로 관광지 혼잡도 비교",
        category: "모바일 관광 지도",
        team: 4,
        award: "장려상",
        role: "프론트엔드 (데이터 형식, 진행 조율)",
        period: "2022",
        stack: ["JavaScript", "HTML", "CSS", "Django 템플릿", "카카오맵 API", "Tour API"],
        contributions: [
            "관광지 데이터와 카카오맵을 연결하고 혼잡도에 따라 지도 핀의 색을 구분했습니다.",
            "Django 템플릿에서 데이터를 서버 렌더링했습니다. 초기 화면에 쓰이는 이미지 크기와 포맷을 조정했습니다.",
            "스탠드업에서 작업 순서를 공유하고 백엔드 팀과 변수명과 응답 구조를 맞췄습니다.",
        ],
        caseStudy: {
            problem: "여행 계획을 세울 때 지도에서 위치를 찾은 뒤 각 관광지의 혼잡도를 따로 확인해야 했습니다.",
            action: "지도 핀이 장소의 위치와 혼잡도를 함께 표시하도록 구성했습니다. 관광지 정보와 혼잡도가 올바른 장소에 붙도록 서버 응답 형식을 팀과 맞췄습니다.",
            result: "지도에서 관광지별 혼잡도를 비교할 수 있는 모바일 웹을 완성했습니다. 팀은 한국관광공사 관광데이터 활용 공모전에서 장려상을 받았습니다.",
            lesson: "여행자가 장소를 고르는 화면에 선택 기준을 바로 두니 정보 탐색 흐름이 단순해졌습니다.",
        },
        metrics: [],
        links: [],
    }),
];

export type CareerKind = "education" | "certificate" | "activity";

/* 시작 날짜가 최근인 순서 */
export const studioCareer: readonly { kind: CareerKind; period: string; title: string; description: string }[] = [
    {
        kind: "certificate",
        period: "2026.10",
        title: "TOEIC Speaking",
        description: "Advanced Low · 160점",
    },
    {
        kind: "certificate",
        period: "2026.03",
        title: "SQLD",
        description: "SQL 개발자",
    },
    {
        kind: "education",
        period: "2026.01–06 · 1학기",
        title: "삼성 청년 SW·AI 아카데미",
        description: "15기 Java 과정 1학기 925시간 동안 Java·Spring Boot·Vue.js를 배우고 팀 프로젝트의 프론트엔드와 서버를 개발했습니다.",
    },
    {
        kind: "education",
        period: "2025.07–08",
        title: "코멘토 웹 표준·접근성 멘토링",
        description: "스크린리더로 웹페이지를 탐색하며 HTML 문서 구조와 읽기 순서를 점검했습니다.",
    },
    {
        kind: "certificate",
        period: "2025.06",
        title: "정보처리기사",
        description: "국가기술자격",
    },
    {
        kind: "activity",
        period: "2020.11–2023.12",
        title: "AIS 소프트웨어 동아리",
        description: "정기 기술 세미나를 운영하고 프로젝트의 시작·중간·종료 시점마다 진행 내용을 공유하는 자리를 마련했습니다.",
    },
    {
        kind: "activity",
        period: "2023.02",
        title: "1784 스쿨혁명 교육봉사",
        description: "초등학생이 블록코딩으로 로봇의 움직임을 제어하는 실습을 지도했습니다.",
    },
    {
        kind: "education",
        period: "2020.03–2024.02",
        title: "대구대학교",
        description: "전기공학 전공 · AI응용 복수전공",
    },
];

/** 프로젝트 규모 표시. short는 목차처럼 좁은 자리용 */
export function teamLabel(team: StudioProject["team"], short = false): string {
    if (team === "solo") return short ? "개인" : "개인 프로젝트";
    if (team === "team") return short ? "팀" : "팀 프로젝트";
    return short ? `${team}인 팀` : `${team}인 팀 프로젝트`;
}
