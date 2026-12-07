import { DetailDataType } from "@/types/type";

export const travelDamoaDetail: DetailDataType = {
    title: "여행다모아",
    develop: "4인 팀 프로젝트 · 프론트엔드 개발의 70% 담당",
    description: "관광지 정보와 혼잡도를 지도에서 비교하는 모바일 웹 서비스",
    skills: ["html", "css", "js"],
    motivation:
        "여행자가 관광지를 고를 때 위치와 혼잡도를 함께 비교할 수 있도록 만든 모바일 웹 서비스입니다. 관광지별 혼잡도를 지도 핀 색상으로 구분해 표시했습니다.",
    roles: [
        "프론트엔드 2명·백엔드 2명 팀에서 프론트엔드 개발의 70% 담당",
        "백엔드와 데이터 구조 협의, 진행 상황 공유 미팅 주도",
    ],
    overview: [
        "관광지 정보 검색 및 혼잡도 정보 제공",
        "지도 핀의 색상으로 관광지별 혼잡도 구분",
    ],
    learned: [
        {
            title: "데이터 구조와 진행 상황을 공유하는 협업 운영",
            content: [
                "현재 진행 상황과 다음 작업을 공유하는 **데일리 스탠드업 미팅 주도**",
                "백엔드와 짧은 주기의 싱크업 미팅을 진행해 **변수명과 데이터 구조 합의**",
            ],
        },
        {
            title: "Django 서버 렌더링 화면의 초기 이미지 최적화",
            content: [
                "Django 템플릿으로 서버 데이터를 표시하고 초기 화면의 로딩 부담을 줄이도록 **이미지 크기와 포맷 조정**",
            ],
        },
        {
            title: "지도 핀으로 관광지별 혼잡도 구분",
            content: [
                "Kakao Maps API에 Tour API의 관광지 정보 연결",
                "관광지 **혼잡도에 따라 지도 핀 색상 구분**",
            ],
        },
    ],
    results: [
        "팀 성과: **2022 한국관광공사 관광데이터 활용 공모전 장려상**",
    ],
    images: [
        {
            title: "여행다모아 - 소개 이미지 1",
            content:
                "https://raw.githubusercontent.com/ghida5130/image-assets/refs/heads/main/comma/projects/traveldamoa/traveldamoa_1.webp",
        },
        {
            title: "여행다모아 - 소개 이미지 2",
            content:
                "https://raw.githubusercontent.com/ghida5130/image-assets/refs/heads/main/comma/projects/traveldamoa/traveldamoa_2.webp",
        },
    ],
};
