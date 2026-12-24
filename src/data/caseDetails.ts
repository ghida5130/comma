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
    | { type: "table"; title: string; head: readonly string[]; rows: readonly (readonly string[])[]; caption?: string }
    | { type: "flow"; title: string; lanes: readonly FlowLane[]; caption?: string }
    | { type: "bars"; title: string; unit: string; items: readonly { label: string; value: number; highlight?: boolean }[]; caption?: string }
    | { type: "pairs"; title: string; unit: string; items: readonly { label: string; before: number; after: number; delta: string }[]; caption?: string }
    | { type: "share"; title: string; rows: readonly { label: string; parts: readonly { name: string; value: number }[] }[]; caption?: string }
    | { type: "cards"; title: string; items: readonly { tag?: string; title: string; note: string }[]; caption?: string }
    /** 프로젝트 전용 그림 (case-visuals.tsx에서 name으로 고름) */
    | { type: "figure"; title: string; name: "meletiFrames" | "meletiOcclusion"; caption?: string };

export interface CaseStory {
    title: string;
    /** 제목 위 구분 이름. 없으면 "문제 해결" */
    kind?: string;
    /** 값이 있으면 제목 오른쪽과 첫 그림 오른쪽에 3D 요소 자리를 확보 (값은 자리 이름) */
    slot?: string;
    /** 이 과정에서 나온 수치. "A → B" 꼴이면 B를 크게 보여줌 */
    metrics?: readonly { value: string; label: string; note?: string }[];
    problem: readonly Rich[];
    solution: readonly Rich[];
    visuals: readonly CaseVisual[];
}

export interface CaseDetail {
    duties: readonly Rich[];
    stories: readonly CaseStory[];
    lesson: string;
    architecture?: CaseVisual;
}

export type MainProjectId = Exclude<StudioProjectId, "lumos" | "millivie" | "traveldamoa">;

export const mainProjectIds: readonly MainProjectId[] = ["devlink", "onmaum", "milliulsan", "meleti", "bbangbeomdae", "gordi", "elephantB2B"];

export const caseDetails: Record<MainProjectId, CaseDetail> = {
    devlink: {
        duties: [
            "**팀·Agent 관리 화면과 작업 대화 구현** 이전 대화를 읽을 때는 스크롤 위치를 유지하고 새 메시지를 읽는 중에는 하단을 따라갑니다.",
            "**사용자 세션과 Agent 토큰 분리** 서버는 브라우저에 이벤트를 보내기 전에 팀 멤버십을 확인합니다.",
            "**한영 UI 전환과 GitHub Issue·PR 양식 구성** 3D 팀 공간에는 실제 Agent 접속·작업 상태를 연결했습니다.",
            "**작업 생성과 Agent 삭제 경합을 외래키 2개로 차단** 두 실행 순서에서 API 응답과 DB 상태를 확인하는 회귀 케이스 4개를 작성했습니다.",
        ],
        stories: [
            {
                title: "Agent Chat 목록 로딩이 느린 문제를 최근 작업부터 필요한 만큼만 불러와 로딩 속도 개선",
                metrics: [
                    { value: "5.7초 → 62ms", label: "초기 작업 목록 API 완료 시간", note: "테스트용 작업 2만 건 기준" },
                    { value: "200회 → 4회", label: "첫 화면 조회에 필요한 요청 수" },
                    { value: "7.3MB → 31.7KB", label: "초기 응답 데이터 크기" },
                ],
                problem: [
                    "Agent 간 대화가 쌓일수록 **대화 기록 조회 API의 속도 저하**",
                    "미확인 내용이 있는 Chat을 상단에 표시하자는 요구사항으로 **최근 이력 기준 정렬**이 필요해짐",
                    "최근 변경된 대화를 상단에 표시하기 위해 **모든 작업을 불러와 프론트엔드에서 정렬**",
                ],
                solution: [
                    "새 메시지가 오거나 작업 상태가 바뀔 때 **최근 변경 시각을 작업 데이터에 직접 저장**",
                    "PostgreSQL에 팀 및 상태별 조회 인덱스 추가",
                    "서버에서 최근 변경 시각 기준으로 정렬해 **최신순 처음 30건만** 응답",
                    "추가 로딩에도 정렬된 상태로 다음 30건 응답",
                    "화면 복귀나 SSE 재연결 시 **변경된 작업만** 재조회",
                ],
                visuals: [
                    {
                        type: "table",
                        title: "개선 전후 비교",
                        head: ["비교 항목", "개선 전", "개선 후"],
                        rows: [
                            ["첫 화면 조회", "모든 작업을 순차 조회한 뒤 FE에서 정렬", "서버에서 정렬 후 첫 30건만 조회"],
                            ["화면 복귀, SSE 재연결 시", "전체 작업 재조회", "변경된 작업만 조회"],
                            ["초기 API 요청 완료 시간", "5.7초", "62ms"],
                            ["초기 요청 수", "200회", "4회"],
                            ["초기 응답 데이터 크기", "7.3MB", "31.7KB"],
                        ],
                    },
                ],
            },
            {
                title: "실시간 연결이 끊겨도 대화와 작업 상태를 최신으로 복구",
                problem: [
                    "연결이 끊긴 동안의 변경을 놓치면 **대화와 작업 목록에 이전 상태가 남음**",
                    "SSE는 놓친 이벤트를 다시 보내 줄 기록을 갖고 있지 않음",
                    "커밋 전에 이벤트를 보내면 **롤백된 변경이 화면에 반영**될 수 있음",
                    "전송 시 권한을 확인하지 않으면 팀 외부로 이벤트가 노출될 수 있음",
                ],
                solution: [
                    "서버는 **DB 트랜잭션 커밋 이후에만** 발행하고 전송 시점에 팀 멤버십 검증",
                    "heartbeat와 사용자별 연결 상한 적용 및 로그아웃과 세션 만료 시 연결 정리",
                    "클라이언트는 최초 연결과 재연결 시 **REST로 최신 상태 재조회**",
                    "SSE 연결에 실패하면 **폴링으로 전환**해 화면 갱신 유지",
                    "수신한 변경을 TanStack Query 캐시에 반영하고 이벤트 순번으로 중복 처리",
                    "세션과 팀 권한 및 커밋/롤백 **통합 테스트**와 프론트 실시간 상태 처리 테스트 작성",
                ],
                visuals: [
                    {
                        type: "flow",
                        title: "이벤트 전달과 복구 흐름",
                        lanes: [
                            {
                                label: "정상 연결",
                                steps: [
                                    { title: "서버", note: "커밋 이후에만 이벤트 발행" },
                                    { title: "SSE 전송", note: "팀 권한 확인 후 전달" },
                                    { title: "웹 화면", note: "TanStack Query 캐시에 반영" },
                                ],
                            },
                            {
                                label: "연결 복구",
                                tone: "after",
                                steps: [
                                    { title: "연결 끊김", note: "끊긴 동안의 이벤트 누락" },
                                    { title: "재연결", note: "REST로 최신 상태 재조회" },
                                    { title: "연결 실패 시", note: "주기 조회(폴링)로 전환" },
                                ],
                            },
                        ],
                    },
                ],
            },
        ],
        lesson: "주기 조회가 세션 유지 역할도 하고 있었듯 기능을 바꿀 때는 기존 기능의 부수적인 역할까지 확인해야 했습니다.",
        architecture: {
            type: "flow",
            title: "DevLink 아키텍처",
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
            "**팀장으로 기획·일정 관리·최종 발표 수행** Jira의 계획과 실제 진행을 매주 비교하고 지연 원인을 팀원과 확인해 일정을 조정했습니다.",
            "**외출 설정 흐름 단순화** 시간을 고르면 바로 요청하고 처리 중에는 추가 입력을 막은 뒤 서버 상태를 다시 읽어 완료를 안내합니다.",
            "**SSE와 Web Push로 상태 전달** 담당자 화면은 SSE로 최신 상태를 받고 대상자는 Web Push에서 안부 요청을 확인하고 응답합니다.",
            "**학습 데이터 전처리와 분산 처리** 모델 담당자가 확인한 1Hz 기준에 맞춰 원본 전력 데이터를 집계하고 결측·품질 정보를 보존했습니다.",
        ],
        stories: [
            {
                title: "6.22TB 전력 데이터를 저장공간 500GB 이하 노트북에서 처리",
                metrics: [
                    { value: "6.22TB → 36.60GB", label: "학습용 전력 데이터 용량", note: "약 99.4% 감소" },
                    { value: "오류 0건", label: "Spark 전수 검증 결과", note: "약 28억 행 전수 검증" },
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
                    "날짜별 소규모 파일을 채널별로 병합해 Parquet으로 저장",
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
                    { value: "164분 → 111분", label: "Silver → Gold 변환 시간", note: "단일 장치 대비 약 32.3% 단축" },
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
                    "주요 버튼 높이 최소 약 64px 및 시간 선택 버튼 최소 약 112px 적용",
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
            "**모듈형 대시보드 구성** 공통 카드와 그리드를 여러 기능에 재사용해 사용자가 필요한 정보 모듈을 고릅니다.",
            "**병원 탐색 화면 구현** 지역과 검색어를 기준으로 병원을 찾습니다.",
            "**BFF 서버 구현과 배포** 클라이언트(Vercel)와 Express 서버(AWS EC2)를 직접 배포해 운영했습니다.",
        ],
        stories: [
            {
                title: "화면 밖 모듈의 렌더링을 미루자 시계 바늘이 12시에서 시작하던 문제",
                problem: [
                    "스크롤로 시계 모듈에 처음 들어오거나 다시 들어올 때 **시침과 분침이 12시 방향에서 시작**",
                    "useInView로 화면 밖 모듈의 내부 콘텐츠를 생성하지 않도록 최적화한 상태",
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
                    { value: "요청마다 → 3시간마다 1회", label: "외부 API 호출 시점" },
                ],
                problem: [
                    "날씨 예보를 **사용자 요청마다 외부 API에서 다시** 가져옴",
                    "외부 API 응답을 기다린 뒤에야 화면에 데이터 제공",
                    "갱신 주기가 정해진 데이터인데 **호출 횟수가 요청 수에 묶인 구조**",
                ],
                solution: [
                    "BFF 서버에서 **cron으로 3시간마다** 날씨 예보 데이터 수집",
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
            "**3D 도서 뷰어와 책장 구현** 책의 판형과 두께를 3D로 둘러보고 서재의 책을 책장에 꽂아 비교합니다.",
            "**페이지별 렌더링 방식 결정** 도서 상세는 서버에서 렌더링하고 신간·베스트셀러 화면은 한 시간 단위로 재생성합니다.",
            "**기획부터 배포까지 1인 개발** 3D 뷰어 성능 개선 과정을 개발 블로그에 기록했습니다.",
        ],
        stories: [
            {
                title: "60권 책장 진입 시 화면이 멈추는 문제를 이미지 업로드 분산으로 개선",
                metrics: [
                    { value: "723ms → 27ms", label: "책장 진입 시 가장 긴 프레임", note: "60권 책장 기준" },
                    { value: "240장 → 131장", label: "책장 진입 시 이미지 업로드", note: "가려진 면은 불러오지 않음" },
                    { value: "240장 → 최대 3장", label: "한 프레임에 올리는 이미지", note: "프레임별로 나눠 업로드" },
                ],
                slot: "meleti-shelf",
                problem: [
                    "**60권 책장으로 전환할 때 화면이 약 0.7초 멈춤**",
                    "8권 책장에서는 드러나지 않던 문제",
                    "프레임 단위로 계측해 보니 **이미지 240장을 한 프레임에 GPU로 올리는 작업**이 멈춤의 대부분",
                    "책 사이에 끼어 보이지 않는 면까지 모두 불러오고 그리고 있었음",
                ],
                solution: [
                    "이웃한 책과 높이 및 폭을 비교해 **가려진 면을 빠르게 판정**",
                    "가려진 면은 **이미지 로드와 렌더링을 모두 생략**",
                    "남은 이미지 업로드에 **프레임당 상한**을 두고 여러 프레임에 분산",
                    "업로드 순서에 맞춰 책이 **한 권씩 꽂히는 연출**을 넣어 체감 로딩 시간 감소",
                ],
                visuals: [
                    {
                        type: "figure",
                        name: "meletiFrames",
                        title: "책장에 들어갈 때의 프레임 흐름",
                    },
                    {
                        type: "figure",
                        name: "meletiOcclusion",
                        title: "이웃한 책과 크기를 비교해 가려진 면 판정",
                        caption: "60권 책장 진입 시 · PC 개발 모드에서 측정",
                    },
                ],
            },
            {
                kind: "기술 선택",
                title: "다양한 렌더링 전략을 활용하기 위해 Next.js 활용",
                problem: [
                    "검색 엔진이 각 도서의 내용을 읽을 수 있어야 했고 동시에 **브라우저 상호작용이 많은 기능**이 필요",
                    "한 가지 렌더링 방식으로는 검색 노출과 초기 표시 속도 및 상호작용을 함께 만족하기 어려움",
                ],
                solution: [
                    "데이터가 바뀌는 주기와 상호작용 특성을 기준으로 **페이지마다 렌더링 방식 결정**",
                    "본문과 데이터 조회는 Server Component로 조작 영역은 Client Component로 분리",
                    "도서 상세에 **JSON-LD 구조화 데이터와 도서별 동적 메타데이터** 및 Open Graph 제공",
                ],
                visuals: [
                    {
                        type: "cards",
                        title: "페이지별 렌더링 방식",
                        items: [
                            { tag: "ISR", title: "랜딩 페이지", note: "베스트셀러·신간은 일정 주기로만 바뀌는 데이터 · 1시간 주기로 재검증" },
                            { tag: "SSR", title: "도서 상세 페이지", note: "검색 엔진이 초기 HTML에서 읽도록 JSON-LD · 동적 메타데이터 · Open Graph 제공" },
                            { tag: "Client Component", title: "3D 도서 뷰어", note: "Three.js 캔버스와 회전 조작은 브라우저에서 처리" },
                            { tag: "Client Component", title: "도서 검색 · 기록 입력", note: "검색어 입력과 독서 기록 작성처럼 입력이 중심인 영역" },
                        ],
                    },
                ],
            },
        ],
        lesson: "추측보다 측정이 먼저였고 작업의 총량을 줄이는 것과 한 프레임에 몰린 작업을 나누는 것은 서로 다른 문제였습니다.",
    },
    bbangbeomdae: {
        duties: [
            "**영역별 독립 렌더링** 빵집 상세 화면이 API 응답을 받은 영역부터 콘텐츠를 표시합니다.",
            "**폰트와 이미지 로딩 조정** 한글 폰트를 유니코드 범위별로 나누고 리뷰·추천 이미지는 필요한 시점에 불러옵니다.",
            "**MSW 모킹 환경 구성** 같은 요청을 실제 서버와 비교하고 인증·서버 오류에 따른 화면도 확인했습니다.",
        ],
        stories: [
            {
                title: "세 API가 모두 끝나야 보이던 상세 페이지의 로딩 개선",
                metrics: [
                    { value: "2.8초 → 2.1초", label: "상세 페이지 LCP", note: "같은 상세 페이지를 Lighthouse로 측정" },
                    { value: "83점 → 89점", label: "Lighthouse 성능 점수" },
                    { value: "약 37% 감소", label: "전체 네트워크 전송량", note: "폰트 전송량은 약 68% 감소" },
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
                    "폰트에 **유니코드 범위별 서브셋팅**을 적용해 폰트 전송량 약 68% 감소",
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
            "**공동 티어메이커의 커서 공유 구현** 의상 순위를 함께 정하는 화면에서 참여자의 커서를 공유합니다.",
            "**요소 기준 위치 전송** 커서가 놓인 요소와 요소 안의 상대 위치를 보내고 수신 쪽에서 화면 좌표를 다시 계산합니다.",
            "**팀이 만든 AI 기능의 화면 연동** 가상 피팅 패널과 추천 결과 대기 스켈레톤을 구현했습니다.",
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
                        type: "flow",
                        title: "커서 위치를 전달하는 방식",
                        lanes: [
                            {
                                label: "화면 좌표로 공유",
                                tone: "before",
                                steps: [
                                    { title: "보내는 화면" },
                                    { title: "전달하는 값", note: "x: 412px · y: 96px" },
                                    { title: "받는 화면" },
                                ],
                                outcome: "다른 상품을 가리킴",
                            },
                            {
                                label: "요소 기준 위치로 공유",
                                tone: "after",
                                steps: [
                                    { title: "보내는 화면" },
                                    { title: "전달하는 값", note: "상품 2 · 가로 60% · 세로 40%" },
                                    { title: "받는 화면" },
                                ],
                                outcome: "같은 상품의 같은 위치를 가리킴",
                            },
                        ],
                    },
                ],
            },
        ],
        lesson: "총괄로서 팀원을 신뢰하고 각자 맡을 일과 작업 기준을 분명히 하는 것이 중요했습니다.",
        architecture: {
            type: "flow",
            title: "Gordi 실시간 협업 아키텍처",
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
            "**담당자 면담과 요구사항 분석 참여** 자료를 보관하고 취합하는 방식과 제안을 준비하는 과정을 묻고 반복되는 업무를 정리했습니다.",
            "**자료 검색·조회 화면 개발** 팀이 AI로 정리해 Google Sheets에 저장한 연혁, 사업, 협업 이력을 웹에서 찾아볼 수 있게 했습니다.",
            "**UI 일관성 개선 주도** 성격이 다른 기업 정보를 같은 방식으로 보여주도록 화면을 정리했습니다.",
            "**MVP 피드백 반영** 동작하는 화면을 기업 담당자에게 보여주고 받은 의견을 다음 버전의 기능과 화면에 반영했습니다.",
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
                    { value: "약 90% 단축", label: "자료 정리 시간", note: "기업 담당자 피드백 기준" },
                    { value: "내부 실사용", label: "프로젝트 종료 이후" },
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
