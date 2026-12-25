import type { StudioProjectId } from "./portfolioStudio";

/** 문장 안의 **강조** 표기는 화면에서 굵은 글씨로 바뀝니다. */
type Rich = string;

export interface FlowLane {
    label: string;
    tone?: "before" | "after";
    steps: readonly { title: string; note?: string }[];
    outcome?: string;
}

export type CaseVisual =
    /** selected: 여러 방법 중 고른 행의 번호(0부터). 체크 표시와 강조색으로 보여줌 */
    | { type: "table"; title: string; head: readonly string[]; rows: readonly (readonly string[])[]; selected?: number; caption?: string }
    /** look: "line"(선과 점)은 아키텍처에 씀. 없으면 얇은 테두리 박스 */
    | { type: "flow"; title: string; look?: "line"; lanes: readonly FlowLane[]; caption?: string }
    | { type: "bars"; title: string; unit: string; items: readonly { label: string; value: number; highlight?: boolean }[]; caption?: string }
    | { type: "pairs"; title: string; unit: string; items: readonly { label: string; before: number; after: number; delta: string }[]; caption?: string }
    | { type: "share"; title: string; rows: readonly { label: string; parts: readonly { name: string; value: number }[] }[]; caption?: string }
    | { type: "cards"; title: string; items: readonly { tag?: string; title: string; note: string }[]; caption?: string }
    /** 프로젝트 전용 그림 (case-visuals.tsx에서 name으로 고름) */
    | { type: "figure"; title: string; name: "meletiFrames" | "meletiOcclusion" | "sseTimeline" | "cursorShare"; caption?: string };

export interface CaseStory {
    title: string;
    /** 제목 위 구분 이름. 없으면 "문제 해결" */
    kind?: string;
    /** 본문 두 묶음의 이름. 없으면 "문제", "해결" */
    labels?: readonly [string, string];
    /** 값이 있으면 제목과 본문 오른쪽에 3D 요소 자리를 확보하고 그림은 그 아래에 나란히 둠 (값은 자리 이름) */
    slot?: string;
    /** 이 과정에서 나온 수치. "A → B" 꼴이면 B를 크게 보여줌.
        label은 처음 보는 사람도 무엇을 어떻게 개선했는지 알 수 있게 쓰고, 같은 수치와 근거를 problem이나 solution에 반드시 다시 적음 */
    metrics?: readonly { value: string; label: string }[];
    problem: readonly Rich[];
    solution: readonly Rich[];
    visuals: readonly CaseVisual[];
}

/** 메인 역할이 여러 개인 프로젝트에서 맡은 일을 역할별로 나눈 묶음 */
export interface DutyGroup {
    role: string;
    items: readonly Rich[];
}

export interface CaseDetail {
    /** 맡은 파트와 쓴 기술, 구현한 기능만 적음. 성과와 의사결정은 stories에 적음.
        메인 역할이 하나면 문장 목록, 여러 개면 역할별 묶음 */
    duties: readonly Rich[] | readonly DutyGroup[];
    stories: readonly CaseStory[];
    lesson: string;
    architecture?: CaseVisual;
}

export type MainProjectId = Exclude<StudioProjectId, "lumos" | "millivie" | "traveldamoa">;

export const mainProjectIds: readonly MainProjectId[] = ["devlink", "onmaum", "meleti", "milliulsan", "bbangbeomdae", "gordi", "elephantB2B"];

export const caseDetails: Record<MainProjectId, CaseDetail> = {
    devlink: {
        duties: [
            {
                role: "프론트엔드",
                items: [
                    "**3D 팀 스페이스** 팀 현황을 한눈에 파악할 수 있도록 Agent의 접속과 작업 상태를 보여주는 3D 공간을 Three.js로 구현했습니다.",
                    "**실시간 협업 대시보드** 작업 진행 상황, Agent Chat, 팀과 Agent 관리 기능을 React와 TanStack Query로 구현했습니다.",
                ],
            },
            {
                role: "백엔드",
                items: [
                    "**인증과 인가** Spring Boot로 사용자 로그인과 Agent 토큰 인증, 팀 소속에 따른 권한 확인을 구현했습니다.",
                    "**팀 관리 API** 팀 생성, 초대, 참여와 Agent 등록 API를 구현했습니다.",
                    "**실시간 동기화** 작업과 대화의 변경을 대시보드에 전달하는 SSE 기능을 서버와 클라이언트 모두 구현했습니다.",
                ],
            },
        ],
        stories: [
            {
                kind: "의사결정 1",
                title: "대시보드 사용자와 AI Agent의 인증을 분리",
                labels: ["이유", "구현과 감수한 점"],
                problem: [
                    "사용자가 웹 대시보드에서 로그아웃해도 **Agent의 작업은 유지**되어야 함",
                    "한 가지 인증으로 관리하면 **사용자 세션 만료가 Agent 작업 중단**으로 이어짐",
                ],
                solution: [
                    "대시보드 사용자는 **서버 Session**으로 Agent는 **Bearer Token**으로 인증",
                    "토큰은 **원문 대신 해시로 저장**하고 재발급하면 기존 토큰과 연결을 함께 정리",
                    "인증 경로가 둘로 늘어 권한 검사도 각각 관리해야 함",
                ],
                visuals: [
                    {
                        type: "flow",
                        title: "사용자와 Agent의 인증 비교",
                        lanes: [
                            {
                                label: "대시보드 사용자",
                                steps: [
                                    { title: "브라우저", note: "웹 대시보드에 로그인" },
                                    { title: "서버 Session", note: "로그인한 동안 유지" },
                                    { title: "권한 확인", note: "팀 소속" },
                                ],
                            },
                            {
                                label: "Agent",
                                tone: "after",
                                steps: [
                                    { title: "AI 코딩 도구", note: "각 개발자의 로컬 환경" },
                                    { title: "Bearer Token", note: "사용자 로그인 여부와 무관" },
                                    { title: "권한 확인", note: "팀 소속과 Agent 소유권" },
                                ],
                            },
                        ],
                    },
                ],
            },
            {
                kind: "의사결정 2",
                title: "폴링 대신 SSE로 실시간 갱신",
                labels: ["이유", "구현과 감수한 점"],
                problem: [
                    "폴링은 **변경된 내용이 없어도 요청이 계속 발생**",
                    "서버에서 브라우저로만 전달하면 되는 데이터라 **SSE로 충분**",
                ],
                solution: [
                    "**DB에 저장이 완료된 변경만** 팀 소속을 확인한 뒤 전송",
                    "이미 받은 이벤트는 번호로 구분해 무시하고 놓친 변경은 재연결 후 다시 조회",
                    "로그아웃하거나 권한이 바뀌면 해당 사용자의 연결을 정리",
                    "**폴링이 하던 세션 유지 역할이 사라져** 30분 뒤 로그아웃되는 문제 발생",
                ],
                visuals: [
                    {
                        type: "table",
                        title: "폴링과 SSE 비교",
                        head: ["비교 항목", "폴링 방식", "SSE 방식"],
                        rows: [
                            ["갱신 시점", "5~30초마다", "변경이 저장된 직후"],
                            ["변경이 없을 때", "목록 요청 계속 발생", "목록 요청 없음"],
                            ["연결이 끊기면", "다음 주기에 다시 조회", "재연결 후 REST로 다시 조회"],
                            ["연결에 실패하면", "해당 없음", "폴링 방식으로 전환"],
                        ],
                    },
                ],
            },
            {
                title: "SSE 전환 후 대시보드를 켜 두면 30분 뒤 로그아웃되는 문제 해결",
                metrics: [
                    { value: "98명 → 0명", label: "SSE 재연결 간격을 줄여 해결한 비정상 로그아웃 (가상 사용자 100명 테스트)" },
                ],
                problem: [
                    "자동 로그인을 선택하지 않은 사용자가 **대시보드를 켜 두기만 하면 30분 뒤 로그아웃**",
                    "기존 폴링 요청이 데이터 갱신과 함께 **세션 만료 시간도 연장하고 있었음**",
                    "SSE는 처음 연결할 때만 세션이 연장되고 이후 데이터 전송은 영향을 주지 않음",
                    "SSE 연결과 세션이 같은 30분에 끝나 **재연결 요청이 401로 실패**",
                ],
                solution: [
                    "**SSE 연결 시간을 세션 만료 시간의 절반으로 줄여** 만료 전에 재연결",
                    "프론트엔드 수정 없이 SSE 재연결에 사용하는 REST 요청을 그대로 활용",
                    "사용자당 재연결이 시간당 2회에서 4회로 늘어나는 비용을 감수",
                    "가상 사용자 100명이 30분 넘게 대시보드를 켜 둔 상황을 재현해 **로그아웃 98명 → 0명** 확인",
                ],
                visuals: [
                    {
                        type: "figure",
                        name: "sseTimeline",
                        title: "SSE 연결 시간과 세션 만료 시점 비교",
                    },
                    {
                        type: "table",
                        title: "해결 방법 비교",
                        head: ["방법", "판단"],
                        selected: 3,
                        rows: [
                            ["세션 유지 요청 추가", "별도 요청이 계속 필요하고 비활성 탭에서는 늦어질 수 있음"],
                            ["Spring Session 도입", "라이브러리와 세션 저장소까지 바꿔야 해 변경 범위가 큼"],
                            ["세션 만료 시간 연장", "브라우저를 닫은 사용자도 로그인 상태가 오래 유지됨"],
                            ["SSE 연결 시간 단축", "서버 코드만 수정하고 기존 재연결 기능을 그대로 활용"],
                        ],
                    },
                ],
            },
        ],
        lesson: "폴링이 세션 유지 역할도 하고 있었듯 기능을 바꿀 때는 기존 기능이 함께 하던 역할까지 확인해야 했습니다.",
        architecture: {
            type: "flow",
            title: "DevLink 아키텍처",
            look: "line",
            lanes: [
                {
                    label: "사용자 화면",
                    steps: [
                        { title: "웹 화면", note: "React · TanStack Query" },
                        { title: "서버", note: "Spring Boot · REST + SSE" },
                        { title: "데이터", note: "PostgreSQL" },
                    ],
                },
                {
                    label: "Agent 연결",
                    steps: [
                        { title: "팀원의 AI 코딩 도구", note: "작업 요청·응답" },
                        { title: "MCP", note: "Agent 토큰으로 인증" },
                        { title: "서버", note: "작업·대화 상태 저장" },
                    ],
                },
            ],
        },
    },
    onmaum: {
        duties: [
            {
                role: "팀장",
                items: [
                    "**프로젝트 관리와 발표** 기획에 참여하고 Jira로 일정과 업무를 관리했으며 최종 발표를 맡았습니다.",
                ],
            },
            {
                role: "프론트엔드",
                items: [
                    "**대상자용 외출·귀가 화면** 외출 시간을 설정하고 귀가를 알리는 기능을 React와 TanStack Query로 구현했습니다.",
                    "**담당자 대시보드** 대상자의 상태 변화를 SSE로 받아 실시간으로 보여줍니다.",
                    "**안부 확인 알림** Web Push로 안부를 묻고 대상자가 응답하는 기능을 구현했습니다.",
                ],
            },
            {
                role: "데이터",
                items: [
                    "**전력 데이터 전처리** AI 모델 학습에 쓸 전력 데이터를 Python과 PyArrow로 정제하고 집계했습니다.",
                    "**분산 처리 환경** 노트북 5대를 연결해 HDFS 저장소와 Spark 처리 환경을 구성했습니다.",
                ],
            },
        ],
        stories: [
            {
                title: "6.22TB 전력 데이터를 저장공간 500GB 이하 노트북에서 처리",
                metrics: [
                    { value: "6.22TB → 36.60GB", label: "노트북에 다 담을 수 없던 전력 데이터를 AI 학습에 필요한 만큼만 추려 줄인 용량" },
                ],
                problem: [
                    "분할 압축 원본 약 559GB가 압축을 풀면 **약 6.22TB**까지 증가",
                    "노트북 한 대의 가용 저장공간은 **500GB 이하**이고 네트워크는 약 80~100Mbps",
                    "원본을 모두 압축 해제하거나 HDFS에 그대로 올리는 방식은 저장공간과 전송 시간 모두 감당 불가",
                    "압축 해제와 변환을 동시에 병렬로 늘리자 **디스크 입출력 경합**으로 오히려 속도 저하",
                ],
                solution: [
                    "원본을 먼저 분산 저장하지 않고 **로컬에서 정제 및 집계한 결과만 HDFS에 전달**하도록 구조 변경",
                    "압축 파일 전체를 풀지 않고 필요한 파일을 순차적으로 읽는 **스트리밍 처리** 적용",
                    "PyArrow 배치 처리와 16개 프로세스 병렬화 및 내부 스레드 수 제한으로 자원 경합 완화",
                    "학습에 필요한 해상도에 맞춰 **30Hz를 1Hz로 집계**하고 결측은 채우지 않고 NULL로 유지",
                    "날짜별 소규모 파일을 채널별 Parquet으로 병합해 **6.22TB → 36.60GB**로 축소",
                    "줄인 데이터 약 28억 행을 Spark로 모두 검사해 남은 오류가 없음을 확인",
                ],
                visuals: [
                    {
                        type: "flow",
                        title: "전처리 흐름",
                        lanes: [
                            {
                                label: "노트북에서 전처리",
                                steps: [
                                    { title: "분할 압축 원본", note: "약 559GB" },
                                    { title: "스트리밍 읽기", note: "전체 압축 해제 없이 순차 처리" },
                                    { title: "정제·집계", note: "30Hz → 1Hz · 결측은 NULL 유지" },
                                ],
                            },
                            {
                                label: "분산 저장·검증",
                                tone: "after",
                                steps: [
                                    { title: "채널별 병합", note: "Parquet 36.60GB" },
                                    { title: "HDFS 분산 저장", note: "DataNode 4대" },
                                    { title: "Spark 검증", note: "약 28억 행 전수 검증" },
                                ],
                            },
                        ],
                    },
                    {
                        type: "table",
                        title: "처리 전후",
                        head: ["항목", "처리 전", "처리 후"],
                        rows: [
                            ["데이터 용량", "약 6.22TB", "36.60GB (약 99.4% 감소)"],
                            ["파일 수", "32,395개 CSV", "약 96.8% 감소"],
                            ["시간 해상도", "30Hz", "1Hz"],
                            ["정제된 행 수", "—", "약 27.99억 행"],
                            ["미해결 오류", "—", "0건"],
                            ["최초 전체 변환", "—", "약 2시간 20분"],
                        ],
                    },
                ],
            },
            {
                title: "분산 처리 도입 후 느려진 변환 작업을 단일 장치 대비 32.3% 단축",
                metrics: [
                    { value: "164분 → 111분", label: "노트북 5대가 작업을 고르게 나눠 처리하도록 바꿔 단축한 학습 데이터 변환 시간" },
                ],
                problem: [
                    "단일 장치에서 164분 걸리던 변환이 분산 환경에서 **169분으로 증가**",
                    "노드 수를 늘린 것만으로는 **작업이 여러 노드에 고르게 나뉘지 않음**",
                    "네트워크가 바뀔 때마다 노드의 IP 주소와 연결 상태가 달라짐",
                ],
                solution: [
                    "**Tailscale 고정 가상 IP**로 노드 주소를 관리해 네트워크가 바뀌어도 같은 주소 사용",
                    "지연이 발생한 노드의 CPU와 디스크 및 네트워크 지표를 비교해 주소 설정과 통신 문제 수정",
                    "작업이 여러 노드에서 처리되도록 실행 구조를 조정해 **169분 → 130분**",
                    "각 노트북의 자원 사용량을 높이도록 처리 조건을 조정해 **130분 → 111분**",
                    "결과적으로 단일 장치에서 걸리던 시간을 **164분 → 111분**으로 약 32.3% 단축",
                ],
                visuals: [
                    {
                        type: "bars",
                        title: "Silver → Gold 변환 처리 시간",
                        unit: "분",
                        items: [
                            { label: "단일 장치", value: 164 },
                            { label: "최초 분산 처리", value: 169 },
                            { label: "처리 방식 변경", value: 130 },
                            { label: "자원 활용 조정", value: 111, highlight: true },
                        ],
                        caption: "같은 데이터, 같은 작업 기준 실측",
                    },
                    {
                        type: "table",
                        title: "분산 환경 구성과 검증 결과",
                        head: ["분산 환경", "구성과 검증 결과"],
                        rows: [
                            ["클러스터", "Master 1대 · Worker 4대 (노트북 5대)"],
                            ["노드 주소", "Tailscale 고정 가상 IP"],
                            ["HDFS 저장", "Parquet 1,045개"],
                            ["블록 상태", "손상, 유실, 복제 부족 0건"],
                            ["Spark 전수 검증", "약 28억 행, 4분 25초"],
                            ["단일 장치 대비", "53분 단축 (약 32.3%)"],
                        ],
                    },
                ],
            },
            {
                title: "고령층 사용자의 외출 설정 단계를 줄이고 처리 결과를 명확히 안내",
                problem: [
                    "외출 시간을 고른 뒤 **시작 버튼을 한 번 더** 눌러야 설정이 시작됨",
                    "서버 요청이 진행되는 동안 처리 여부가 화면에 드러나지 않음",
                    "진행 상태 표시가 없어 반복 입력이나 완료로 오해할 가능성",
                ],
                solution: [
                    "시간을 선택하면 별도 시작 버튼 없이 **바로 외출 설정 요청 실행**",
                    "현재 상태에 따라 '외출하기' 또는 '집에 돌아왔어요' 버튼만 표시",
                    "처리 중에는 안내 문구를 표시하고 버튼 비활성화",
                    "요청 성공 후 **서버 상태를 다시 조회한 뒤** 완료 안내",
                    "고령층 사용자가 누르기 쉽도록 버튼 크기를 충분히 확보",
                ],
                visuals: [
                    {
                        type: "flow",
                        title: "외출 설정 흐름",
                        lanes: [
                            {
                                label: "개선 전",
                                tone: "before",
                                steps: [
                                    { title: "외출하기" },
                                    { title: "시간 선택" },
                                    { title: "시작 버튼", note: "별도로 한 번 더 누름" },
                                    { title: "결과 확인", note: "처리 여부를 알기 어려움" },
                                ],
                            },
                            {
                                label: "개선 후",
                                tone: "after",
                                steps: [
                                    { title: "외출하기" },
                                    { title: "시간 선택", note: "선택 즉시 요청 실행" },
                                    { title: "처리 중 안내", note: "버튼 비활성화" },
                                    { title: "완료 안내", note: "서버 상태 재조회 후 표시" },
                                ],
                            },
                        ],
                    },
                ],
            },
        ],
        lesson: "측정된 결과와 예상 결과를 구분해 판단하는 습관이 중요했고 진행이 느릴 때는 지적보다 지연 원인을 함께 찾는 것이 먼저였습니다.",
        architecture: {
            type: "flow",
            title: "On:마음 아키텍처",
            look: "line",
            lanes: [
                {
                    label: "서비스",
                    steps: [
                        { title: "대상자 화면", note: "React · Web Push" },
                        { title: "서버", note: "돌봄 상태 저장 · SSE 발행" },
                        { title: "담당자 화면", note: "SSE 수신 · 복구 시 재조회" },
                    ],
                },
                {
                    label: "학습 데이터",
                    steps: [
                        { title: "원본 전력 CSV", note: "분할 압축 약 559GB" },
                        { title: "PyArrow 전처리", note: "1Hz 집계 · Parquet" },
                        { title: "HDFS · Spark", note: "분산 저장과 검증·변환" },
                        { title: "모델 학습", note: "팀원 담당" },
                    ],
                },
            ],
        },
    },
    milliulsan: {
        duties: [
            {
                role: "프론트엔드",
                items: [
                    "**모듈형 홈 화면** 날씨, 병원, 축제 등 원하는 정보 모듈을 골라 배치하는 대시보드를 React와 Recoil로 구현했습니다.",
                    "**병원 탐색** 지역과 검색어로 울산의 병원을 찾는 기능을 구현했습니다.",
                ],
            },
            {
                role: "백엔드",
                items: [
                    "**BFF 서버** 외부 API 데이터를 화면에 필요한 형태로 가공하는 Express 서버를 만들고 AWS EC2에 배포했습니다.",
                    "**날씨 데이터 수집** cron으로 날씨 예보를 주기적으로 받아 저장하고 제공하는 기능을 구현했습니다.",
                ],
            },
        ],
        stories: [
            {
                title: "화면 밖 모듈의 렌더링을 미루자 시계 바늘이 12시에서 시작하던 문제",
                problem: [
                    "useInView로 화면 밖 모듈의 내부 콘텐츠를 생성하지 않도록 최적화한 상태",
                    "스크롤로 시계 모듈에 처음 들어오거나 다시 들어올 때 **시침과 분침이 12시 방향에서 시작**",
                    "초기화 로직이 실행되는 시점에는 **시계의 DOM이 없고** DOM이 생성되어도 초기화가 다시 실행되지 않음",
                ],
                solution: [
                    "**시계 DOM과 초기화 로직을 하위 컴포넌트로 분리**",
                    "하위 컴포넌트가 마운트될 때 **useLayoutEffect와 ref**로 현재 시각을 바늘에 적용",
                    "화면에 들어와 DOM이 만들어지는 시점과 초기화 시점을 일치",
                    "화면 밖 콘텐츠를 생성하지 않는 기존 렌더링 최적화는 그대로 유지",
                ],
                visuals: [
                    {
                        type: "flow",
                        title: "시계 초기화 시점",
                        lanes: [
                            {
                                label: "개선 전",
                                tone: "before",
                                steps: [
                                    { title: "초기화 로직 실행", note: "화면 밖이라 시계 DOM 없음" },
                                    { title: "화면 진입", note: "시계 DOM 생성" },
                                    { title: "초기화 재실행 없음", note: "바늘이 12시 방향에서 시작" },
                                ],
                            },
                            {
                                label: "개선 후",
                                tone: "after",
                                steps: [
                                    { title: "화면 진입", note: "시계 하위 컴포넌트 마운트" },
                                    { title: "useLayoutEffect 실행", note: "ref로 DOM에 직접 접근" },
                                    { title: "현재 시각 적용", note: "화면에 그려지기 전에 반영" },
                                ],
                            },
                        ],
                    },
                ],
            },
            {
                title: "요청마다 호출하던 날씨 예보 API를 주기 수집과 파일 캐싱으로 전환",
                metrics: [
                    { value: "요청마다 → 3시간마다 1회", label: "날씨 예보를 서버에 미리 저장해 두고 줄인 외부 API 호출" },
                ],
                problem: [
                    "날씨 예보를 **사용자 요청마다 외부 API에서 다시** 가져옴",
                    "외부 API 응답을 기다린 뒤에야 화면에 데이터 제공",
                    "갱신 주기가 정해진 데이터인데 **호출 횟수가 요청 수에 묶인 구조**",
                ],
                solution: [
                    "사용자 요청마다 부르던 외부 API를 BFF 서버의 cron으로 **3시간마다 1회**만 호출",
                    "화면에 필요한 항목만 가공해 **JSON 파일로 저장**",
                    "프론트엔드 요청에는 저장된 데이터 제공",
                    "외부 API 호출을 사용자 요청 수와 분리해 반복 호출 부담 감소",
                ],
                visuals: [
                    {
                        type: "flow",
                        title: "날씨 데이터 제공 흐름",
                        lanes: [
                            {
                                label: "개선 전",
                                tone: "before",
                                steps: [
                                    { title: "사용자 요청", note: "요청마다 발생" },
                                    { title: "BFF 서버", note: "요청을 그대로 전달" },
                                    { title: "외부 날씨 API", note: "매번 호출하고 응답 대기" },
                                ],
                            },
                            {
                                label: "개선 후",
                                tone: "after",
                                steps: [
                                    { title: "cron 수집", note: "3시간마다 외부 API 호출" },
                                    { title: "가공 후 저장", note: "필요한 항목만 JSON 파일로" },
                                    { title: "사용자 요청", note: "저장된 데이터로 바로 응답" },
                                ],
                            },
                        ],
                    },
                    {
                        type: "table",
                        title: "개선 전후 비교",
                        head: ["비교 항목", "개선 전", "개선 후"],
                        rows: [
                            ["외부 API 호출 시점", "사용자 요청마다", "3시간마다 1회"],
                            ["호출 횟수", "요청 수에 비례", "요청 수와 무관"],
                            ["응답 방식", "외부 응답 대기 후 전달", "저장된 JSON 제공"],
                            ["데이터 가공", "요청 시점", "수집 시점에 미리 가공"],
                        ],
                    },
                ],
            },
        ],
        lesson: "한 가지 최적화가 다른 기능의 전제를 깨뜨릴 수 있어 적용한 뒤 주변 기능을 다시 확인해야 했습니다.",
        architecture: {
            type: "flow",
            title: "MilliUlsan 아키텍처",
            look: "line",
            lanes: [
                {
                    label: "요청 흐름",
                    steps: [
                        { title: "클라이언트", note: "React · Vercel" },
                        { title: "BFF 서버", note: "Express · AWS EC2" },
                        { title: "외부 API", note: "공공데이터포털 · 기상청" },
                    ],
                },
                {
                    label: "날씨 캐싱",
                    steps: [
                        { title: "cron", note: "3시간마다 수집" },
                        { title: "JSON 파일", note: "필요한 항목만 가공해 저장" },
                        { title: "응답", note: "저장된 데이터 제공" },
                    ],
                },
            ],
        },
    },
    meleti: {
        duties: [
            "**3D 도서 뷰어와 책장** 책의 크기와 두께를 3D로 살펴보고 서재의 책을 책장에 꽂아 비교하는 기능을 Three.js로 구현했습니다.",
            "**도서 탐색과 독서 기록** 도서 검색, 상세 페이지, 독서 현황 기록을 Next.js와 TanStack Query로 구현했습니다.",
            "**로그인과 글귀 커뮤니티** 서버 세션 로그인과 인상 깊은 글귀를 공유하는 기능을 Firebase Firestore와 연동해 구현했습니다.",
        ],
        stories: [
            {
                title: "60권 책장 진입 시 화면이 멈추는 문제를 이미지 업로드 분산으로 개선",
                metrics: [
                    { value: "723ms → 27ms", label: "책 60권이 꽂힌 책장을 열 때 화면이 멈추던 시간" },
                    { value: "240장 → 131장", label: "옆 책에 가려 보이지 않는 면을 빼고 줄인 책 이미지" },
                ],
                slot: "meleti-shelf",
                problem: [
                    "60권 책장으로 전환할 때 **723ms(약 0.7초) 동안 화면 멈춤 현상** 발생",
                    "8권 책장에서는 드러나지 않던 문제",
                    "프레임 단위로 측정해 보니 **이미지 240장을 한 프레임에 GPU로 올리는 작업**이 멈춤 현상의 주 원인",
                    "책 사이에 끼어 보이지 않는 면까지 모두 불러와 그리고 있었음",
                ],
                solution: [
                    "이웃한 책과 높이 및 폭을 비교해 **가려진 면을 빠르게 판정**",
                    "가려진 면은 이미지 로드와 렌더링을 모두 생략해 **올릴 이미지를 240장 → 131장**으로 축소",
                    "남은 이미지는 **한 프레임에 최대 3장**씩 나눠 올려 멈춤 현상을 **723ms → 27ms**로 단축",
                    "업로드 순서에 맞춰 책이 **한 권씩 꽂히는 연출**을 넣어 체감 로딩 시간 감소",
                ],
                visuals: [
                    {
                        type: "figure",
                        name: "meletiOcclusion",
                        title: "① 이웃한 책과 크기를 비교해 가려진 면 판정",
                    },
                    {
                        type: "figure",
                        name: "meletiFrames",
                        title: "② 이미지 업로드를 프레임별로 나눠 멈춤 현상 제거",
                    },
                ],
            },
            {
                kind: "의사결정 1",
                title: "JWT 대신 서버 세션으로 전환",
                labels: ["이유", "구현과 감수한 점"],
                problem: [
                    "Access Token과 Refresh Token을 함께 관리하는 비용이 **서비스 규모에 비해 큼**",
                    "토큰 재발급과 재시도 로직이 **API 요청 코드마다 반복**됨",
                    "메모리에 둔 토큰은 새로고침하면 사라지고 서버 컴포넌트에서 읽을 수 없음",
                    "로그아웃해도 이미 발급한 토큰을 **서버에서 무효화할 수 없음**",
                ],
                solution: [
                    "로그인할 때 서버가 만든 무작위 문자열을 **httpOnly 쿠키**에 담고 7일 뒤 만료",
                    "DB에는 **원문 대신 해시를 저장**해 유출되어도 바로 사용할 수 없도록 처리",
                    "요청마다 세션을 조회하는 비용을 감수하고 **인증 흐름을 단순하게 유지**",
                ],
                visuals: [
                    {
                        type: "table",
                        title: "JWT와 서버 세션 비교",
                        head: ["비교 항목", "JWT", "서버 세션"],
                        rows: [
                            ["브라우저 보관", "Redux와 쿠키에 토큰 2개", "httpOnly 쿠키 1개"],
                            ["만료 처리", "재발급 API와 재시도 로직", "401이면 로그인으로 이동"],
                            ["로그아웃", "쿠키만 삭제", "서버의 세션도 삭제"],
                        ],
                    },
                ],
            },
            {
                kind: "의사결정 2",
                title: "페이지마다 다른 렌더링 방식을 쓰기 위해 Next.js 선택",
                labels: ["이유", "구현과 감수한 점"],
                problem: [
                    "같은 목록을 보여주는 메인, 검색에 노출할 도서 상세, 조작이 많은 3D 뷰어에 **서로 다른 렌더링 방식이 필요**",
                    "React만으로도 가능하지만 **서버 렌더링과 페이지 재생성을 직접 구성**해야 함",
                    "Next.js는 **한 프로젝트 안에서 페이지마다 방식을 골라** 적용할 수 있음",
                ],
                solution: [
                    "도서 상세는 책마다 다른 제목과 소개를 **메타데이터까지 서버에서 완성**해 전달",
                    "도서 정보도 하루 동안 저장해 **같은 책의 외부 API 요청을 줄임**",
                    "베스트셀러와 신간의 변경은 최대 하루 늦게 반영될 수 있음",
                ],
                visuals: [
                    {
                        type: "cards",
                        title: "페이지별 렌더링 방식",
                        items: [
                            { tag: "ISR (하루 주기)", title: "메인", note: "베스트셀러와 신간이 자주 바뀌지 않음" },
                            { tag: "서버 렌더링", title: "도서 상세", note: "검색엔진이 도서 내용을 바로 읽어야 함" },
                            { tag: "Client Component", title: "3D 뷰어", note: "회전과 렌더링을 브라우저에서 처리" },
                        ],
                    },
                ],
            },
        ],
        lesson: "추측보다 측정이 먼저였고 작업의 총량을 줄이는 것과 한 프레임에 몰린 작업을 나누는 것은 서로 다른 문제였습니다.",
    },
    bbangbeomdae: {
        duties: [
            "**빵집 상세 페이지** 빵집 정보, 리뷰, 추천 여행지를 보여주는 페이지를 React와 TanStack Query로 개발하고 로딩 성능 개선을 맡았습니다.",
            "**MSW 모킹 환경** 서버 없이 정상 응답과 오류 응답을 확인할 수 있는 개발 환경을 구성했습니다.",
        ],
        stories: [
            {
                title: "세 API가 모두 끝나야 보이던 상세 페이지의 로딩 개선",
                metrics: [
                    { value: "2.8초 → 2.1초", label: "로딩 방식을 바꿔 앞당긴 상세 페이지의 주요 콘텐츠 표시 시간 (LCP)" },
                    { value: "약 37% 감소", label: "한글 폰트를 필요한 글자 범위만 받도록 나눠 줄인 페이지 전송량" },
                ],
                problem: [
                    "상세 페이지가 **세 API의 응답이 모두 준비된 뒤에야** 표시",
                    "하나의 응답이 늦어지면 페이지 전체의 표시가 지연",
                    "폰트가 **전체 네트워크 전송량의 약 55.7%** 차지",
                ],
                solution: [
                    "병렬로 요청한 API의 응답에 따라 **영역별로 독립 렌더링**하도록 변경",
                    "컴포넌트별 스켈레톤을 적용해 준비된 영역부터 표시",
                    "대표 이미지를 제외한 리뷰와 추천 이미지에 **lazy loading** 적용",
                    "폰트에 **유니코드 범위별 서브셋팅**을 적용해 폰트 전송량 약 68%, **전체 전송량 약 37% 감소**",
                    "같은 상세 페이지를 Lighthouse로 측정해 **LCP 2.8초 → 2.1초** 확인",
                ],
                visuals: [
                    {
                        type: "table",
                        title: "Lighthouse 측정 결과",
                        head: ["측정 항목", "개선 전", "개선 후"],
                        rows: [
                            ["LCP", "2.8초", "2.1초"],
                            ["Speed Index", "1.3초", "1.1초"],
                            ["Lighthouse 성능 점수", "83점", "89점"],
                            ["폰트 전송량", "—", "약 68% 감소"],
                            ["전체 전송량", "—", "약 37% 감소"],
                        ],
                    },
                    {
                        type: "share",
                        title: "전체 네트워크 전송량과 폰트가 차지하는 비중",
                        rows: [
                            { label: "개선 전", parts: [{ name: "폰트", value: 55.7 }, { name: "그 외", value: 44.3 }] },
                            { label: "개선 후", parts: [{ name: "폰트", value: 28.4 }, { name: "그 외", value: 71.6 }] },
                        ],
                    },
                ],
            },
            {
                title: "서버 일정과 무관하게 개발하고 오류 화면까지 검증하는 모킹 환경",
                problem: [
                    "서버 API가 준비되기 전에는 **화면 개발 진행이 어려움**",
                    "문제가 생겼을 때 프론트 요청 로직과 서버 응답 중 어느 쪽이 원인인지 구분하기 어려움",
                    "인증 만료나 서버 오류 같은 상황은 **실제 서버로 재현하기 어려움**",
                ],
                solution: [
                    "Mock Service Worker로 API 응답을 모킹해 서버와 독립적으로 화면 개발",
                    "**환경 변수로 MSW를 켜고 끌 수 있게** 구성해 같은 화면을 모킹 응답과 실제 서버로 번갈아 확인",
                    "정상 응답뿐 아니라 **토큰 인증 에러와 서버 에러 및 요청 에러 응답**도 구현",
                    "에러 상황별 분기 처리와 오류 화면 표시를 실제 화면에서 검증",
                ],
                visuals: [
                    {
                        type: "flow",
                        title: "MSW 전환",
                        lanes: [
                            {
                                label: "MSW 켬",
                                tone: "after",
                                steps: [
                                    { title: "화면의 API 요청" },
                                    { title: "MSW 핸들러", note: "브라우저에서 요청 가로채기" },
                                    { title: "모킹 응답", note: "정상·오류 응답 선택" },
                                ],
                            },
                            {
                                label: "MSW 끔",
                                steps: [
                                    { title: "화면의 API 요청" },
                                    { title: "실제 서버", note: "개발 서버 API 호출" },
                                    { title: "실제 응답", note: "서버 동작 확인" },
                                ],
                            },
                        ],
                    },
                    {
                        type: "cards",
                        title: "MSW로 구현한 응답 유형",
                        items: [
                            { title: "정상 응답", note: "서버 완성 전에도 화면 개발 진행" },
                            { title: "토큰 인증 에러", note: "인증 만료 시 분기 처리 확인" },
                            { title: "요청 에러", note: "잘못된 요청에 대한 안내 확인" },
                            { title: "서버 에러", note: "오류 화면 표시 확인" },
                        ],
                    },
                ],
            },
        ],
        lesson: "성능 개선은 체감이 아니라 같은 조건의 측정값으로 확인해야 했습니다.",
    },
    gordi: {
        duties: [
            "**공동 티어메이커** 참여자들이 상품을 옮기며 함께 의상 순위를 정하는 보드를 React로 구현했습니다.",
            "**실시간 커서 공유** 다른 참여자가 가리키는 위치를 보여주는 기능을 WebSocket(STOMP)으로 구현했습니다.",
            "**AI 기능 화면 연동** 가상 피팅 옵션을 입력하는 패널과 추천 결과를 기다리는 동안의 로딩 화면을 구현했습니다.",
        ],
        stories: [
            {
                title: "화면 크기와 배치가 달라도 같은 위치를 가리키는 커서 공유",
                problem: [
                    "공동 티어메이커에서 다른 참여자의 커서가 **엉뚱한 상품 위에 표시**",
                    "티어메이킹 영역의 크기가 사용자의 화면마다 다름",
                    "화면 폭에 따라 다른 형태의 UI를 제공해 **같은 좌표가 다른 요소를 가리킴**",
                ],
                solution: [
                    "티어메이킹 영역 안의 **요소 하나하나를 기준**으로 커서가 어느 요소 위에 있는지 판별",
                    "해당 요소 안에서의 **상대 위치를 함께 전송**",
                    "받는 쪽은 자신의 화면에서 **같은 요소를 찾아** 상대 위치에 커서 표시",
                    "다른 레이아웃을 쓰더라도 가리키는 대상이 정확히 전달",
                ],
                visuals: [
                    {
                        type: "figure",
                        name: "cursorShare",
                        title: "커서 위치를 전달하는 방식",
                    },
                ],
            },
        ],
        lesson: "총괄로서 팀원을 신뢰하고 각자 맡을 일과 작업 기준을 분명히 하는 것이 중요했습니다.",
        architecture: {
            type: "flow",
            title: "Gordi 실시간 협업 아키텍처",
            look: "line",
            lanes: [
                {
                    label: "커서 공유",
                    steps: [
                        { title: "참여자 화면", note: "React · 요소와 상대 위치 계산" },
                        { title: "WebSocket · STOMP", note: "요소 식별값 + 상대 위치 전송" },
                        { title: "다른 참여자 화면", note: "같은 요소에서 좌표 재계산" },
                    ],
                },
            ],
        },
    },
    elephantB2B: {
        duties: [
            "**요구사항 분석** 팀장으로 기업 담당자 면담에 참여해 자료 관리와 제안 준비 과정을 정리했습니다.",
            "**자료 검색과 조회 화면** Google Sheets에 저장된 연혁, 사업, 협업 이력을 찾아보는 웹 화면을 Google Apps Script와 연동해 구현했습니다.",
            "**UI 설계와 개선** 성격이 다른 기업 정보를 같은 형식으로 보여주는 화면 구성을 맡았습니다.",
        ],
        stories: [
            {
                title: "홍보 콘텐츠 제작 요청을 내부 자료 관리와 협업 정보 제공 문제로 재정의",
                kind: "요구사항 분석",
                problem: [
                    "최초 요청은 협력 기업의 **재참여를 유도하는 온라인 홍보 콘텐츠** 제작",
                    "면담 결과 협업 이력과 홍보자료가 **직원별로 흩어져** 누가 가지고 있는지부터 확인해야 했음",
                    "자료 형식이 제각각이라 소개자료를 만들 때마다 **수작업으로 다시 정리**",
                    "홍보 페이지만으로는 반복되는 자료 취합 업무를 줄이기 어려움",
                ],
                solution: [
                    "담당자와 여러 차례 면담해 **실제 업무 흐름과 지연되는 지점** 파악",
                    "CSR·ESG 담당자 설문으로 협력 기업이 겪는 불편도 함께 확인",
                    "팀이 **내부 자료 정리와 외부 정보 제공을 잇는 서비스**로 방향 전환",
                    "모든 기능을 한 번에 완성하는 대신 **MVP를 여러 번 만들어** 담당자와 확인",
                ],
                visuals: [
                    {
                        type: "table",
                        title: "조사에서 확인한 불편과 서비스 반영",
                        head: ["대상", "확인한 불편", "반영한 기능"],
                        rows: [
                            ["기업 내부 직원", "흩어진 자료를 요청하고 취합하는 일의 반복", "자료 업로드와 AI 자동 정리"],
                            ["협력 기업 담당자", "과거 협업 이력을 정리된 형태로 보기 어려움", "협업 이력 조회"],
                            ["협력 기업의 유형 선택", "자사에 맞는 협업을 직접 찾아야 함", "AI 맞춤형 프로그램 추천"],
                            ["협력 기업의 조율 과정", "종류와 견적을 협의하는 소통이 비효율적", "모의 견적과 협업 요청"],
                        ],
                        caption: "기능 구성은 팀 전체의 결과",
                    },
                ],
            },
            {
                title: "여러 직원에게 흩어진 협업 이력과 사업 자료를 한 화면에서 검색",
                metrics: [
                    { value: "약 90% 단축", label: "직원마다 흩어져 있던 자료를 한곳에서 검색하게 해 줄인 자료 정리 시간" },
                ],
                problem: [
                    "제안을 준비할 때마다 **이력과 사업 자료를 여러 직원에게 요청해** 모아야 함",
                    "텍스트와 이미지 등 자료 형식과 내용 구성이 통일되지 않음",
                    "연혁, 사업, 협업 이력처럼 **성격이 다른 정보를 함께 확인**하기 어려움",
                ],
                solution: [
                    "팀은 Gemini와 RAG로 자료에서 **제목, 설명, 카테고리를 추출하고 요약**",
                    "Google Apps Script로 정리 결과를 **Google Sheets의 정해진 구조**에 저장",
                    "담당한 화면에서 저장된 자료를 읽어 **검색하고 조회할 수 있게 구현**",
                    "서로 다른 정보를 일관된 방식으로 표시해 필요한 자료를 빠르게 확인",
                    "담당자 의견을 다음 버전의 화면과 기능에 반영",
                    "기업 담당자에게 **자료 정리 시간이 약 90% 단축**됐다는 피드백을 받았고 프로젝트 종료 후에도 내부에서 사용",
                ],
                visuals: [
                    {
                        type: "flow",
                        title: "자료 정리 업무의 변화",
                        lanes: [
                            {
                                label: "기존 업무",
                                tone: "before",
                                steps: [
                                    { title: "자료 요청", note: "보유한 직원부터 확인" },
                                    { title: "수동 정리", note: "직접 읽고 분류와 요약" },
                                    { title: "제안자료 활용", note: "요청마다 다시 가공" },
                                ],
                            },
                            {
                                label: "개선된 업무",
                                tone: "after",
                                steps: [
                                    { title: "자료 업로드", note: "관리자 페이지에서 등록" },
                                    { title: "AI 자동 정리", note: "추출한 내용을 Sheets에 저장" },
                                    { title: "검색과 조회", note: "정리된 자료를 바로 활용" },
                                ],
                            },
                        ],
                    },
                ],
            },
        ],
        lesson: "고객이 요청한 기능이 실제 문제의 해결책과 다를 수 있어 업무 과정을 먼저 확인해야 했습니다.",
        architecture: {
            type: "flow",
            title: "코끼리공장 서비스 흐름",
            look: "line",
            lanes: [
                {
                    label: "기업 내부 직원",
                    steps: [
                        { title: "관리자 페이지", note: "홍보자료와 협업 이력 업로드" },
                        { title: "Apps Script · Gemini", note: "추출, 분류, 요약" },
                        { title: "Google Sheets", note: "정해진 구조로 저장" },
                    ],
                },
                {
                    label: "협력 기업 담당자",
                    steps: [
                        { title: "이력과 사업 조회", note: "정리된 자료 확인" },
                        { title: "추천과 모의 견적", note: "맞는 프로그램과 예상 비용 확인" },
                        { title: "협업 요청", note: "웹에서 바로 요청" },
                    ],
                },
            ],
        },
    },
};
