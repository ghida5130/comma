import { DetailDataType } from "@/types/type";

export const gordiDetail: DetailDataType = {
    title: "Gordi",
    develop: "팀 프로젝트 · 프론트엔드",
    description: "아바타로 의상을 비교하고 함께 순위를 정하는 패션 서비스",
    skills: ["react", "js", "tanstack", "zustand", "tailwind", "stomp", "livekit"],
    motivation:
        "사용자가 체형에 맞는 아바타로 의상을 비교하고 함께 의상 순위를 정해 보관하는 서비스입니다. 공동 순위 편집 화면의 크기와 배치가 사용자마다 달라, 서로 가리키는 대상을 일치시키는 커서 공유 기능을 맡았습니다.",
    roles: [
        "프론트엔드 개발 참여",
        "공동 순위 편집 영역의 커서 위치 공유 방식 설계 및 구현",
    ],
    overview: [
        "체형별 아바타를 활용한 가상 의상 비교",
        "공동 순위 편집(티어메이킹)과 결과 보관",
        "서로 다른 UI에서도 가리키는 대상을 공유하는 협업 커서",
    ],
    learned: [
        {
            title: "요소와 상대 위치를 기준으로 협업 커서 공유",
            content: [
                "사용자별 편집 영역의 크기와 UI 배치가 달라, 전체 영역 좌표로 공유한 커서가 **상대 화면에서 다른 대상을 가리키는 문제 확인**",
                "커서가 놓인 **요소와 그 내부의 상대 위치를 전송**하고 수신 화면의 해당 요소를 기준으로 위치 표시",
            ],
        },
    ],
    results: [
        "화면 크기와 레이아웃이 달라도 **같은 의상과 순위를 가리키도록 커서 동기화**",
    ],
    images: [
        {
            title: "Gordi - 대표 화면",
            content:
                "https://raw.githubusercontent.com/ghida5130/image-assets/refs/heads/main/comma/projects/gordi/gordi_main.webp",
        },
        {
            title: "Gordi - 서비스 소개",
            content:
                "https://raw.githubusercontent.com/ghida5130/image-assets/refs/heads/main/comma/projects/gordi/gordi_1.webp",
        },
        {
            title: "Gordi - 티어메이커 시작 및 방 참여",
            content:
                "https://raw.githubusercontent.com/ghida5130/image-assets/refs/heads/main/comma/projects/gordi/gordi_2.webp",
        },
        {
            title: "Gordi - AI 의상 추천 결과",
            content:
                "https://raw.githubusercontent.com/ghida5130/image-assets/refs/heads/main/comma/projects/gordi/gordi_3.webp",
        },
        {
            title: "Gordi - 티어메이커 대기실",
            content:
                "https://raw.githubusercontent.com/ghida5130/image-assets/refs/heads/main/comma/projects/gordi/gordi_4.webp",
        },
        {
            title: "Gordi - 시스템 아키텍처",
            content:
                "https://raw.githubusercontent.com/ghida5130/image-assets/refs/heads/main/comma/projects/gordi/gordi_5.webp",
        },
    ],
    materialsPending: ["서로 다른 화면 크기에서의 커서 공유 영상", "공개 가능한 Demo·GitHub 링크", "개발 기간과 팀 구성·담당 범위"],
};
