import { DetailDataType } from "@/types/type";

export const lumosDetail: DetailDataType = {
    title: "Lumos",
    develop: "SSAFY 관통 프로젝트 · 프론트엔드",
    description: "야간관광 특화도시의 여행지를 찾고 AI 여행 코스를 추천받는 서비스",
    skills: ["vue", "pinia", "tanstack", "msw", "googleMaps"],
    motivation:
        "야간관광 특화도시를 여행하려는 사용자에게 관광지 정보와 개인 맞춤형 AI 여행 코스를 제공하는 서비스입니다. Vue.js 기반 프론트엔드를 개발하며 모의 API 응답으로 서버 구현 전에도 작업을 진행했습니다.",
    roles: [
        "Vue.js·Pinia 기반 프론트엔드 개발",
        "MSW 모의 응답을 활용한 API 요청 코드 작성",
    ],
    overview: [
        "야간관광 특화도시의 상세 여행지 정보 조회",
        "Google Maps API 기반 여행지 표시",
        "개인 맞춤형 AI 야간 여행 코스 추천",
    ],
    learned: [
        {
            title: "모의 응답으로 API 연동 화면 개발",
            content: [
                "Vue.js·Pinia로 화면 상태를 관리하고 TanStack Query로 서버 데이터 연동",
                "MSW에 간이 API 응답을 구성해 **실제 서버 없이 데이터 표시와 요청 흐름 구현**",
            ],
        },
    ],
    results: [
        "**백엔드 구현 완료 전 프론트엔드 API 요청 코드 작성 완료**",
    ],
    images: [
        {
            title: "Lumos - 대표 화면",
            content:
                "https://raw.githubusercontent.com/ghida5130/image-assets/refs/heads/main/comma/projects/lumos/lumos_main.webp",
        },
        {
            title: "Lumos - 여행지 조회 화면",
            content:
                "https://raw.githubusercontent.com/ghida5130/image-assets/refs/heads/main/comma/projects/lumos/lumos_1.webp",
        },
        {
            title: "Lumos - AI 여행 코스 추천 화면",
            content:
                "https://raw.githubusercontent.com/ghida5130/image-assets/refs/heads/main/comma/projects/lumos/lumos_2.webp",
        },
    ],
    materialsPending: ["공개 가능한 Demo·GitHub 링크", "개발 기간과 팀 구성·담당 범위"],
};
