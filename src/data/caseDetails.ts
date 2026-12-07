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
    | { type: "cards"; title: string; items: readonly { tag?: string; title: string; note: string }[]; caption?: string };

export interface CaseStory {
    title: string;
    problem: readonly Rich[];
    solution: readonly Rich[];
    visuals: readonly CaseVisual[];
}

export interface CaseDetail {
    highlights: readonly { value: string; label: string; note?: string }[];
    duties: readonly Rich[];
    stories: readonly CaseStory[];
    lesson: string;
    architecture?: CaseVisual;
}

export type MainProjectId = Exclude<StudioProjectId, "lumos" | "millivie" | "traveldamoa">;

export const mainProjectIds: readonly MainProjectId[] = ["devlink", "onmaum", "milliulsan", "meleti", "bbangbeomdae", "gordi", "elephantB2B"];

export const caseDetails: Record<MainProjectId, CaseDetail> = {
    devlink: {
        highlights: [
            { value: "5.7초 → 62ms", label: "초기 작업 목록 API 완료 시간", note: "테스트용 작업 2만 건 · 로컬 환경 측정" },
            { value: "200회 → 4회", label: "첫 화면 조회에 필요한 요청 수" },
            { value: "7.3MB → 31.7KB", label: "초기 응답 데이터 크기" },
        ],
        duties: [
            "**팀·Agent 관리 화면과 작업 대화 구현.** 이전 대화를 읽을 때는 스크롤 위치를 유지하고 새 메시지를 읽는 중에는 하단을 따라갑니다.",
            "**사용자 세션과 Agent 토큰 분리.** 서버는 브라우저에 이벤트를 보내기 전에 팀 멤버십을 확인합니다.",
            "**한영 UI 전환과 GitHub Issue·PR 양식 구성.** 3D 팀 공간에는 실제 Agent 접속·작업 상태를 연결했습니다.",
            "**작업 생성과 Agent 삭제 경합을 외래키 2개로 차단.** 두 실행 순서에서 API 응답과 DB 상태를 확인하는 회귀 케이스 4개를 작성했습니다.",
        ],
        stories: [
            {
                title: "느려진 Agent Chat 목록을 최근 작업부터 필요한 만큼만 조회",
                problem: [
                    "Agent 간 대화가 쌓일수록 **목록 조회가 느려졌습니다.**",
                    "최근 변경된 대화를 위에 보여주려고 **모든 작업을 불러와 프론트엔드에서 정렬**하고 있었습니다.",
                ],
                solution: [
                    "메시지나 상태가 바뀔 때 **최근 변경 시각을 작업 데이터에 저장**하고 PostgreSQL에 팀·상태별 조회 인덱스를 추가했습니다.",
                    "서버가 최근 변경 시각으로 정렬해 **처음 30건만** 보내고 추가 로딩에도 정렬된 다음 30건을 응답합니다.",
                    "화면 복귀나 SSE 재연결 때는 **변경된 작업만** 다시 조회합니다.",
                ],
                visuals: [
                    {
                        type: "table",
                        title: "개선 전후 비교",
                        head: ["비교 항목", "개선 전", "개선 후"],
                        rows: [
                            ["첫 화면 조회", "모든 작업을 순차 조회한 뒤 FE에서 정렬", "서버에서 정렬 후 첫 30건만 조회"],
                            ["화면 복귀 · SSE 재연결", "전체 작업 재조회", "변경된 작업만 조회"],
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
                    "SSE는 놓친 이벤트를 다시 보내 주지 않아 **끊긴 동안의 변경이 화면에서 빠질 수** 있었습니다.",
                    "커밋 전에 이벤트를 보내면 **롤백된 변경이 화면에 반영**될 수 있었습니다.",
                ],
                solution: [
                    "서버는 **DB 커밋 이후에만** 이벤트를 발행하고 전송 시점에 팀 멤버십을 확인합니다.",
                    "클라이언트는 최초 연결과 재연결 때 **REST로 최신 상태를 재조회**하고 계속 실패하면 폴링으로 전환합니다.",
                    "세션·팀 권한·커밋/롤백 **통합 테스트**와 프론트 실시간 상태 처리 테스트를 작성했습니다.",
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
        lesson: "초기에 합리적이던 설계도 데이터 규모가 달라지면 병목이 될 수 있어 조회 속도와 데이터를 주고받는 방식을 함께 점검해야 했습니다.",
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
        highlights: [
            { value: "164분 → 111분", label: "Silver → Gold 변환 시간", note: "단일 장치 대비 약 32.3% 단축" },
            { value: "6.22TB → 36.60GB", label: "학습용 전력 데이터 용량", note: "약 99.4% 감소" },
            { value: "약 28억 행 · 오류 0건", label: "Spark 전수 검증 결과" },
        ],
        duties: [
            "**팀장으로 기획·일정 관리·최종 발표 수행.** Jira의 계획과 실제 진행을 매주 비교하고 지연 원인을 팀원과 확인해 일정을 조정했습니다.",
            "**외출 설정 흐름 단순화.** 시간을 고르면 바로 요청하고 처리 중에는 추가 입력을 막은 뒤 서버 상태를 다시 읽어 완료를 안내합니다.",
            "**SSE와 Web Push로 상태 전달.** 담당자 화면은 SSE로 최신 상태를 받고 대상자는 Web Push에서 안부 요청을 확인하고 응답합니다.",
            "**학습 데이터 전처리와 분산 처리.** 모델 담당자가 확인한 1Hz 기준에 맞춰 원본 전력 데이터를 집계하고 결측·품질 정보를 보존했습니다.",
        ],
        stories: [
            {
                title: "6.22TB 전력 데이터를 저장 공간 500GB 이하 노트북에서 처리",
                problem: [
                    "분할 압축 원본 약 559GB가 압축을 풀면 **약 6.22TB**까지 늘어났습니다.",
                    "노트북 한 대의 가용 저장 공간은 **500GB 이하**, 네트워크는 약 80~100Mbps였습니다.",
                    "압축 해제와 변환을 동시에 늘리자 **디스크 입출력 경합**으로 오히려 느려졌습니다.",
                ],
                solution: [
                    "원본을 먼저 올리지 않고 **로컬에서 정제·집계한 결과만 HDFS에 전달**하도록 순서를 바꿨습니다.",
                    "압축 전체를 풀지 않고 필요한 파일을 순차로 읽는 **스트리밍 처리**를 적용했습니다.",
                    "학습에 필요한 해상도에 맞춰 **30Hz를 1Hz로 집계**하고 결측은 채우지 않고 NULL로 유지했습니다.",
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
                                    { title: "HDFS 분산 저장", note: "작업 노드 4대" },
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
                        ],
                    },
                ],
            },
            {
                title: "분산 처리 도입 후 느려진 변환을 단일 장치 대비 32.3% 단축",
                problem: [
                    "단일 장치에서 164분 걸리던 변환이 분산 환경에서 **169분으로 늘었습니다.**",
                    "노드를 늘린 것만으로는 **작업이 고르게 나뉘지 않았고** 네트워크가 바뀔 때마다 노드 주소가 달라졌습니다.",
                ],
                solution: [
                    "**Tailscale 고정 가상 IP**로 노드 주소를 관리해 네트워크가 바뀌어도 같은 주소를 썼습니다.",
                    "작업이 여러 노드에서 처리되도록 실행 구조를 조정해 **169분 → 130분.**",
                    "노트북별 자원 사용량을 높이도록 처리 조건을 조정해 **130분 → 111분.**",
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
                            ["클러스터", "노트북 5대 · HDFS 작업 노드 4대"],
                            ["HDFS 저장", "Parquet 1,045개 · 손상, 유실, 복제 부족 0건"],
                            ["Spark 전수 검증", "약 28억 행 · 4분 25초"],
                        ],
                    },
                ],
            },
            {
                title: "고령층 사용자의 외출 설정 단계를 줄이고 처리 결과를 명확히 안내",
                problem: [
                    "시간을 고른 뒤 **시작 버튼을 한 번 더** 눌러야 했고 처리 여부가 화면에 드러나지 않았습니다.",
                ],
                solution: [
                    "시간을 선택하면 **바로 요청을 실행**하고 처리 중에는 버튼을 비활성화했습니다.",
                    "요청 성공 후 **서버 상태를 다시 조회한 뒤** 완료를 안내했습니다.",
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
        lesson: "분산 기술을 도입하는 것만으로는 성능이 좋아지지 않았고 데이터 이동과 저장 구조 그리고 자원 활용을 함께 봐야 했습니다.",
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
        highlights: [
            { value: "모듈식 홈 화면", label: "Atomic Design 기반 컴포넌트 조합" },
            { value: "3시간 주기 수집", label: "외부 API 호출을 요청 수와 분리" },
            { value: "클라이언트 + BFF", label: "React 화면과 Express 서버를 함께 개발" },
        ],
        duties: [
            "**모듈형 대시보드 구성.** 공통 카드와 그리드를 여러 기능에 재사용해 사용자가 필요한 정보 모듈을 고릅니다.",
            "**병원 탐색 화면 구현.** 지역과 검색어를 기준으로 병원을 찾습니다.",
            "**BFF 서버 구현과 배포.** 클라이언트(Vercel)와 Express 서버(AWS EC2)를 직접 배포해 운영했습니다.",
        ],
        stories: [
            {
                title: "화면 밖 모듈의 렌더링을 미루자 시곗바늘이 12시에서 시작하던 문제",
                problem: [
                    "스크롤로 시계 모듈에 들어올 때 **시침과 분침이 12시 방향에서 시작**했습니다.",
                    "화면 밖 모듈의 콘텐츠를 만들지 않도록 최적화한 상태라 **초기화 시점에 시계 DOM이 없었습니다.**",
                ],
                solution: [
                    "**시계 DOM과 초기화 로직을 하위 컴포넌트로 분리**했습니다.",
                    "하위 컴포넌트가 마운트될 때 **useLayoutEffect와 ref**로 현재 시각을 바늘에 적용했습니다.",
                    "화면 밖 콘텐츠를 만들지 않는 기존 렌더링 최적화는 그대로 유지했습니다.",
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
                problem: [
                    "날씨 예보를 **사용자 요청마다 외부 API에서 다시** 가져왔습니다.",
                    "갱신 주기가 정해진 데이터인데 **호출 횟수가 요청 수에 묶여** 있었습니다.",
                ],
                solution: [
                    "BFF 서버에서 **cron으로 3시간마다** 날씨 예보를 수집합니다.",
                    "화면에 필요한 항목만 가공해 **JSON 파일로 저장**하고 요청에는 저장된 데이터를 제공합니다.",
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
        highlights: [
            { value: "159ms → 74ms", label: "Scripting 처리 시간", note: "약 53.5% 감소" },
            { value: "36ms → 14ms", label: "Painting 처리 시간", note: "약 61.1% 감소" },
            { value: "26ms → 11ms", label: "Rendering 처리 시간", note: "약 57.7% 감소" },
        ],
        duties: [
            "**3D 도서 비교 화면 구현.** 책의 판형과 두께를 3D로 둘러보고 보유한 책과 나란히 비교합니다.",
            "**페이지별 렌더링 방식 결정.** 도서 상세는 서버에서 렌더링하고 신간·베스트셀러 화면은 한 시간 단위로 재생성합니다.",
            "**기획부터 배포까지 1인 개발.** 3D 뷰어 성능 개선 과정을 개발 블로그에 기록했습니다.",
        ],
        stories: [
            {
                title: "가만히 있어도 계속 그려지던 3D 뷰어를 필요할 때만 렌더링",
                problem: [
                    "3D 뷰어 페이지에 들어가면 **CPU·GPU 사용량이 크게 늘고** 저사양 기기에서 화면이 버벅였습니다.",
                    "Performance 탭으로 분석하니 화면이 바뀌지 않는 **유휴 상태에서도 프레임이 계속 생성**됐습니다.",
                ],
                solution: [
                    "Canvas를 demand 방식으로 바꾸고 **필요한 시점에만 프레임을 요청**했습니다.",
                    "회전은 useRef로 참조한 **Mesh에 직접 적용**해 setState 반복 호출을 없앴습니다.",
                    "**DPR 상한을 1.5**로 두고 그림자 맵을 512×512에서 256×256으로 줄였습니다.",
                ],
                visuals: [
                    {
                        type: "pairs",
                        title: "회전 동작의 처리 시간",
                        unit: "ms",
                        items: [
                            { label: "Scripting", before: 159, after: 74, delta: "약 53.5% 감소" },
                            { label: "Painting", before: 36, after: 14, delta: "약 61.1% 감소" },
                            { label: "Rendering", before: 26, after: 11, delta: "약 57.7% 감소" },
                        ],
                        caption: "브라우저 개발자 도구 Performance 기준 · 약 6초 동안 도서를 2회 회전시키는 같은 시나리오로 측정",
                    },
                    {
                        type: "table",
                        title: "적용 항목",
                        head: ["적용 항목", "개선 전", "개선 후"],
                        rows: [
                            ["프레임 생성", "상시 생성", "필요할 때만 생성"],
                            ["그림자 맵", "512×512", "256×256"],
                            ["DPR 상한", "—", "1.5"],
                        ],
                    },
                ],
            },
            {
                title: "검색 노출과 3D 상호작용이 모두 필요한 서비스의 페이지별 렌더링 전략",
                problem: [
                    "검색 엔진이 각 도서의 내용을 읽을 수 있어야 했고 동시에 **브라우저 상호작용이 많은 기능**이 필요했습니다.",
                ],
                solution: [
                    "데이터가 바뀌는 주기와 상호작용 특성을 기준으로 **페이지마다 렌더링 방식을 결정**했습니다.",
                    "도서 상세에 **JSON-LD 구조화 데이터와 동적 메타데이터**를 제공했습니다.",
                ],
                visuals: [
                    {
                        type: "cards",
                        title: "페이지별 렌더링 방식",
                        items: [
                            { tag: "ISR", title: "랜딩 페이지", note: "베스트셀러·신간은 일정 주기로만 바뀌는 데이터 · 1시간 주기로 재검증" },
                            { tag: "서버 렌더링", title: "도서 상세 페이지", note: "검색 엔진이 초기 HTML에서 읽도록 JSON-LD · 동적 메타데이터 · Open Graph 제공" },
                            { tag: "Client Component", title: "3D 도서 뷰어", note: "Three.js 캔버스와 회전 조작은 브라우저에서 처리" },
                            { tag: "Client Component", title: "도서 검색 · 기록 입력", note: "검색어 입력과 독서 기록 작성처럼 입력이 중심인 영역" },
                        ],
                    },
                ],
            },
        ],
        lesson: "문제를 추측으로 해결하지 않고 실제 동작을 분석해 측정 결과로 개선하는 과정이 필요했습니다.",
    },
    bbangbeomdae: {
        highlights: [
            { value: "2.8초 → 2.1초", label: "상세 페이지 LCP", note: "같은 상세 페이지를 Lighthouse로 측정" },
            { value: "83점 → 89점", label: "Lighthouse 성능 점수" },
            { value: "약 37% 감소", label: "전체 네트워크 전송량", note: "폰트 전송량은 약 68% 감소" },
        ],
        duties: [
            "**영역별 독립 렌더링.** 빵집 상세 화면이 API 응답을 받은 영역부터 콘텐츠를 표시합니다.",
            "**폰트와 이미지 로딩 조정.** 한글 폰트를 유니코드 범위별로 나누고 리뷰·추천 이미지는 필요한 시점에 불러옵니다.",
            "**MSW 모킹 환경 구성.** 같은 요청을 실제 서버와 비교하고 인증·서버 오류에 따른 화면도 확인했습니다.",
        ],
        stories: [
            {
                title: "세 API가 모두 끝나야 보이던 상세 페이지의 로딩 개선",
                problem: [
                    "상세 페이지가 **세 API의 응답이 모두 준비된 뒤에야** 표시됐습니다.",
                    "폰트가 **전체 네트워크 전송량의 약 55.7%**를 차지했습니다.",
                ],
                solution: [
                    "병렬로 요청한 API의 응답에 따라 **영역별로 독립 렌더링**하고 스켈레톤을 적용했습니다.",
                    "폰트에 **유니코드 범위별 서브셋팅**을 적용해 폰트 전송량을 약 68% 줄였습니다.",
                    "대표 이미지를 제외한 리뷰·추천 이미지에 **lazy loading**을 적용했습니다.",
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
                        title: "전체 네트워크 전송량에서 폰트가 차지하는 비중",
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
                    "서버 API가 준비되기 전에는 **화면 개발을 진행하기 어려웠습니다.**",
                    "인증 만료나 서버 오류는 **실제 서버로 재현하기 어려웠습니다.**",
                ],
                solution: [
                    "**환경 변수로 MSW를 켜고 끌 수 있게** 구성해 같은 화면을 모킹 응답과 실제 서버로 번갈아 확인했습니다.",
                    "정상 응답뿐 아니라 **토큰 인증·요청·서버 에러 응답**도 구현해 오류 화면을 검증했습니다.",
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
        lesson: "전송량을 줄일 때는 무엇이 가장 큰 비중을 차지하는지부터 측정해야 했습니다.",
    },
    gordi: {
        highlights: [
            { value: "요소 기준 커서 공유", label: "레이아웃이 달라도 같은 대상을 가리킴" },
            { value: "최대 6명 실시간 참여", label: "커서 공유와 음성 채팅을 활용한 공동 티어메이커" },
            { value: "프론트엔드 총괄", label: "와이어프레임부터 최종 발표까지" },
        ],
        duties: [
            "**공동 티어메이커의 커서 공유 구현.** 의상 순위를 함께 정하는 화면에서 참여자의 커서를 공유합니다.",
            "**요소 기준 위치 전송.** 커서가 놓인 요소와 요소 안의 상대 위치를 보내고 수신 쪽에서 화면 좌표를 다시 계산합니다.",
            "**팀이 만든 AI 기능의 화면 연동.** 가상 피팅 패널과 추천 결과 대기 스켈레톤을 구현했습니다.",
        ],
        stories: [
            {
                title: "화면 크기와 배치가 달라도 같은 위치를 가리키는 커서 공유",
                problem: [
                    "다른 참여자의 커서가 **엉뚱한 상품 위에 표시**됐습니다.",
                    "화면 폭에 따라 다른 형태의 UI를 제공해 **같은 좌표가 다른 요소를 가리켰습니다.**",
                ],
                solution: [
                    "티어메이킹 영역 안의 **요소 하나하나를 기준**으로 커서가 어느 요소 위에 있는지 판별합니다.",
                    "해당 요소 안에서의 **상대 위치를 함께 전송**합니다.",
                    "받는 쪽은 자신의 화면에서 **같은 요소를 찾아** 상대 위치에 커서를 표시합니다.",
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
        lesson: "공유할 값을 좌표가 아니라 의미(어느 요소의 어디)로 정의하면 화면이 바뀌어도 유지됐습니다.",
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
        highlights: [
            { value: "약 90% 단축", label: "팀 서비스의 자료 정리 시간", note: "기업 담당자 피드백 기준" },
            { value: "최우수상", label: "로컬 AI 메이커스랩", note: "전체 2위 · 팀 수상" },
        ],
        duties: [
            "**실무자 면담 참여.** 사회공헌 협업을 검토할 때 자주 찾는 자료와 조건을 정리했습니다.",
            "**검색·조회 화면 개발.** 팀이 AI로 정리한 협업 이력과 사업 자료를 검색하고 확인합니다.",
            "**피드백 반영.** MVP를 기업 담당자에게 보여주고 조회 화면의 정보 배치와 흐름을 손봤습니다.",
        ],
        stories: [
            {
                title: "여러 곳에 흩어진 협업 이력과 사업 자료를 한 화면에서 검색",
                problem: [
                    "기업 담당자가 협업 제안을 준비할 때 **이력과 사업 자료를 여러 곳에서 모아야** 했습니다.",
                    "팀은 먼저 실제 문의 사례를 살피고 **어떤 자료를 반복해서 찾는지** 확인했습니다.",
                ],
                solution: [
                    "팀은 문서에서 협업 관련 정보를 **추출하고 분류**했습니다.",
                    "담당한 검색 화면에는 정리된 이력과 프로그램을 **제안 준비 작업에서 다시 찾을 수 있게** 배치했습니다.",
                    "시안 검토 때 받은 의견을 조회 화면에 반영했습니다.",
                ],
                visuals: [],
            },
        ],
        lesson: "검색 화면의 분류 항목은 실무자가 제안서를 쓰기 전에 어떤 질문부터 하는지 확인한 뒤 정하는 편이 기준을 잡기 쉬웠습니다.",
    },
};
