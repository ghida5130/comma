import { DetailDataType } from "@/types/type";

export const meletiDetail: DetailDataType = {
    title: "Meleti",
    develop: "개인 프로젝트 · 1인 개발 · 개발 중",
    description: "책의 크기를 3D로 비교하고 독서 현황을 기록하는 서비스",
    skills: ["next", "ts", "tailwind", "scss", "firebase", "tanstack", "redux", "three", "recharts"],
    motivation:
        // "책에서 본 인상깊은 표현이나 문구를 잊어버려 아쉬울때가 많았습니다. 기억하고 싶은 표현이나 문구를 저장하고 공유하며 독서기록까지 가능한 플랫폼을 PC와 모바일에서 접속할 수 있도록 웹페이지로 제작해보고 싶었습니다.",
        "온라인 도서 서비스에서는 크기와 두께를 수치로 가늠해야 했습니다. 책을 읽고 책장에 보관하는 과정까지 고려해 소유한 책과 크기를 비교하는 3D 뷰어를 만들고, 도서 탐색과 독서 기록을 함께 제공했습니다.",
    roles: [
        "도서 검색과 독서 기록 서비스 기획 및 개발",
        "Three.js 기반 3D 도서 뷰어와 크기 비교 기능 구현",
        "페이지별 렌더링 전략과 도서 메타데이터 구성",
    ],
    overview: [
        "3D 도서 미리보기와 소유 도서 기준 크기 비교",
        "베스트셀러·신간 정보 조회와 도서 검색",
        "사용자별 독서 현황 기록",
    ],
    learned: [
        {
            title: "회전이 끝나면 프레임 생성을 멈추는 3D 뷰어",
            content: [
                "저사양 기기의 화면 끊김을 Chrome DevTools로 기록해 **회전 종료 후에도 같은 장면을 계속 렌더링하는 동작 확인**",
                "Canvas의 frameloop을 demand로 설정하고 invalidate()로 **회전 중에만 다음 프레임 요청**. 목표 각도에 도달하면 요청 중단",
                "React State에는 목표 방향만 저장하고 **매 프레임의 회전은 ref로 참조한 Mesh에 직접 적용**해 반복적인 상태 갱신 방지",
                "DPR 상한을 1.5로 제한하고 그림자 맵을 **512×512 → 256×256**으로 조정",
            ],
            link: [
                { title: "Three.js로 3D 도서 구현하기", url: "https://cstelladev.tistory.com/66" },
                {
                    title: "Three.js 성능 개선하기",
                    url: "https://cstelladev.tistory.com/76",
                },
            ],
        },
        {
            title: "정보 갱신 주기와 사용자 조작에 맞춘 렌더링",
            content: [
                "검색엔진에 초기 도서 콘텐츠를 제공하도록 **도서 상세 조회와 본문을 Server Component로 구성**",
                "사용자별로 달라지지 않는 베스트셀러·신간에 **1시간 주기 ISR**을 적용해 랜딩 페이지의 캐시 재사용",
                "브라우저 조작이 필요한 **3D 뷰어와 검색·기록 입력을 Client Component로 분리**",
            ],
            link: [{ title: "Next.js ISR 정리", url: "https://cstelladev.tistory.com/84" }],
        },
        {
            title: "도서별 검색 정보와 공유 미리보기 구성",
            content: [
                "도서별 **동적 메타데이터와 JSON-LD 구조화 데이터** 제공",
                "시맨틱 HTML로 본문을 구성하고 **Open Graph에 도서 정보 반영**",
            ],
        },
    ],
    results: [
        "약 6초 동안 2초·4초 시점에 도서를 회전하는 동일 시나리오를 Chrome DevTools Performance로 기록해 전후 비교",
        "해당 구간의 **Scripting 159ms → 74ms**, Painting 36ms → 14ms, Rendering 26ms → 11ms 확인",
        "Scripting 처리 시간 **약 53.5% 감소**. 기록 구간의 작업 시간 기준이며 페이지 로딩 시간이나 CPU·GPU 사용률의 감소율과는 구분",
    ],
    images: [
        {
            title: "Meleti - 메인 페이지",
            content:
                "https://raw.githubusercontent.com/ghida5130/image-assets/refs/heads/main/comma/projects/meleti/meleti_1.webp",
        },
        {
            title: "Meleti - 도서 상세 페이지",
            content:
                "https://raw.githubusercontent.com/ghida5130/image-assets/refs/heads/main/comma/projects/meleti/meleti_2.webp",
        },
        {
            title: "Meleti - 마이페이지",
            content:
                "https://raw.githubusercontent.com/ghida5130/image-assets/refs/heads/main/comma/projects/meleti/meleti_3.webp",
        },
        {
            title: "Meleti - 3D 도서 둘러보기 (모바일)",
            content:
                "https://raw.githubusercontent.com/ghida5130/image-assets/refs/heads/main/comma/projects/meleti/meleti_4.webp",
        },
        {
            title: "Meleti - 3D 도서 크기 비교",
            content:
                "https://raw.githubusercontent.com/ghida5130/image-assets/refs/heads/main/comma/projects/meleti/meleti_5.webp",
        },
    ],
};
