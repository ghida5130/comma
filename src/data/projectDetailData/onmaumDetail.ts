import { DetailDataType } from "@/types/type";

export const onmaumDetail: DetailDataType = {
    title: "On마음",
    develop: "팀 프로젝트 · 팀장 · 프론트엔드 및 데이터 처리",
    description: "전력 사용 패턴으로 1인 가구의 이상 징후를 확인하는 돌봄 서비스",
    skills: ["react", "ts", "tanstack", "tailwind", "sse", "webPush", "pwa", "pyarrow", "spark", "hdfs", "tailscale"],
    motivation:
        "독거노인과 1인 가구의 생활 패턴 변화와 가전의 이상 사용 징후를 복지담당자가 확인하도록 만든 서비스입니다. 가구 전체의 전력 사용량에서 가전별 사용량을 추정하는 NILM 기술을 활용했습니다. 대상자의 조작 부담을 줄이는 화면과 모델 학습에 필요한 데이터 처리 환경을 맡았습니다.",
    roles: [
        "대상자 화면과 담당자 대시보드 개발, SSE 및 Web Push 연동",
        "AI 학습용 전력 데이터 확보와 전처리, HDFS·Spark 분산 환경 구축",
        "팀장으로서 Jira 업무 분배와 일정 점검, KPT 회고 운영",
    ],
    overview: [
        "가전별 전력 사용 패턴과 이상 징후 정보를 복지담당자·서비스 대상자에게 제공",
        "대상자의 외출·귀가 상태 변경과 안부 확인 요청 응답",
        "담당자 대시보드의 실시간 상태 확인과 대상자 브라우저 알림",
    ],
    learned: [
        {
            title: "외출 시간 선택에서 요청까지 연결",
            content: [
                "시간 선택 후 별도의 시작 버튼을 눌러야 하던 흐름을 **‘외출하기’ → 시간 선택 → 즉시 요청**으로 변경. 직접 시간 입력은 별도 영역으로 제공",
                "현재 상태에 따라 ‘외출하기’와 ‘집에 돌아왔어요’를 표시하고 주요 버튼에 **최소 약 64px 높이**와 눌림 효과 적용",
                "TanStack Query의 isPending으로 ‘처리 중…’ 안내와 버튼 비활성화를 연결해 **요청 중 추가 입력 제한**",
                "mutateAsync()로 요청 성공을 기다리고 invalidateQueries()로 서버 상태를 다시 조회한 뒤 **갱신된 상태와 완료 안내 표시**",
            ],
        },
        {
            title: "실시간 연결 복구 후 서버 상태 재확인",
            content: [
                "SSE 기반 담당자 대시보드에 재연결 처리를 적용하고 **연결 복구 시 서버 데이터를 재조회**해 상태 갱신",
                "Web Push로 대상자에게 안부 확인 요청을 전달하고 알림 유효시간과 응답 결과에 따른 화면 처리 구현",
                "일부 상태 메시지에 aria-live와 status·alert 역할을 적용해 **보조기술에 상태 변화 전달**",
            ],
        },
        {
            title: "전체 압축 해제 없이 학습용 데이터 확보",
            content: [
                "노트북별 가용 공간이 500GB 이하이고 네트워크도 약 80~100Mbps여서 원본을 먼저 분산 저장하기 어려웠습니다. **로컬에서 정제한 결과만 HDFS에 전달**하도록 처리 순서 변경",
                "압축 파일을 순차적으로 읽고 AI 팀원이 정한 학습 해상도에 맞춰 **30Hz를 1Hz로 집계**. 결측은 NULL로 유지하고 오류와 시간 연속성 정보 보존",
                "디스크 입출력 경합을 고려해 PyArrow 배치 처리, 16개 프로세스 병렬화, 내부 스레드 수 제한 적용",
                "날짜별 소규모 파일을 채널별로 병합하고 **Parquet 형식으로 저장**",
            ],
        },
        {
            title: "분산 처리의 작업 배분과 자원 활용 조정",
            content: [
                "노트북 5대로 HDFS·Spark 환경을 구축하고 Tailscale 고정 가상 IP로 노드 주소 관리",
                "첫 Silver → Gold 변환이 단일 장치보다 느린 것을 확인하고 **여러 노드가 작업을 나눠 처리하도록 실행 구조 변경**",
                "노트북별 자원 사용량을 조정하고 **동일 파일의 학습용 데이터 변환 시간 비교**",
            ],
        },
    ],
    results: [
        "정제·집계한 최종 Parquet 데이터 **36.60GB** 확보. HDFS 작업 노드 4대에 1,045개 파일 분산 저장",
        "동일 파일의 Silver → Gold 변환: 단일 장치 **164분**, 최초 분산 처리 169분, 구조 조정 후 130분, 자원 활용 조정 후 **111분**. 단일 장치 대비 약 32.3% 단축",
        "별도 검증 작업에서 정제 데이터 **약 28억 행을 Spark로 4분 25초에 검증**. HDFS 블록 점검 시 손상·유실·복제 부족 블록 0건 확인",
        "외출 설정과 상태 안내는 구현한 동작 기준으로 정리. 고령층 대상 사용성 테스트와 조작 시간·오조작률의 정량 측정은 미수행",
    ],
    images: [
        {
            title: "On마음 - 대표 화면",
            content:
                "https://raw.githubusercontent.com/ghida5130/image-assets/refs/heads/main/comma/projects/onMaeum/onMaeum_main.webp",
        },
        {
            title: "On마음 - 외출 중 화면",
            content:
                "https://raw.githubusercontent.com/ghida5130/image-assets/refs/heads/main/comma/projects/onMaeum/onMaeum_1.webp",
        },
        {
            title: "On마음 - 재실 중 화면",
            content:
                "https://raw.githubusercontent.com/ghida5130/image-assets/refs/heads/main/comma/projects/onMaeum/onMaeum_2.webp",
        },
    ],
    materialsPending: ["외출·귀가 동작 영상", "공개 가능한 Demo·GitHub 링크", "개발 기간과 팀 구성·담당 범위", "데이터 변환·검증 결과 자료"],
};
