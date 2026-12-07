import { DetailDataType } from "@/types/type";

export const millivieDetail: DetailDataType = {
    title: "Millivie",
    develop: "개인 프로젝트 · 1인 개발",
    description: "영화를 탐색하고 리뷰와 평점을 남기는 서비스",
    skills: ["next", "js", "mongodb"],
    motivation:
        "영화를 검색하고 최근 조회한 작품을 다시 찾거나 리뷰와 평점을 남길 수 있는 서비스입니다. 영화 탐색 화면부터 사용자 리뷰 저장과 평균 평점 계산까지 구현했습니다.",
    roles: [
        "영화 탐색 화면과 로그인·리뷰 기능 개발",
        "MongoDB 리뷰 저장과 평균 평점 계산 구현",
        "이미지·폰트와 문서 구조 점검 및 조정",
    ],
    overview: [
        "영화 정보 조회 및 검색 기능",
        "최근 조회한 영화, 즐겨찾기 추가 기능 제공",
        "사용자 평점 데이터 관리, 평균 평점 기능 제공",
        "깃허브, 카카오 로그인 및 자체 회원가입 기능 제공",
    ],
    learned: [
        {
            title: "최근 조회 기록과 무한스크롤로 영화 탐색 지원",
            content: [
                "**sessionStorage에 최근 조회한 영화 기록**을 저장해 이전 작품으로 돌아가는 경로 제공",
                "IntersectionObserver로 목록 끝의 DOM 요소를 감지해 **무한스크롤 구현**",
            ],
            link: [
                {
                    title: "IntersectionObserver로 무한스크롤 구현하기",
                    url: "https://cstelladev.tistory.com/20",
                },
            ],
        },
        {
            title: "초기 화면 리소스와 문서 의미 정리",
            content: [
                "초기 화면의 로딩과 레이아웃 이동을 줄이기 위해 **이미지 최적화와 로컬 폰트 적용**",
                "문서 구조와 **aria-label·alt 속성을 조정**해 요소의 의미와 탐색 대상 전달",
            ],
            link: [{ title: "코어 웹 바이탈과 웹 접근성 개선하기", url: "https://cstelladev.tistory.com/75" }],
        },
        {
            title: "리뷰 저장 후 영화별 평균 평점 갱신",
            content: [
                "로그인한 사용자의 리뷰를 MongoDB에 영화별로 저장",
                "**리뷰 저장이 끝난 뒤 평균 평점을 재계산**하도록 작업 순서 구성",
            ],
            link: [
                {
                    title: "리뷰 데이터가 추가될때 평점 평균 계산하기",
                    url: "https://cstelladev.tistory.com/41",
                },
            ],
        },
    ],
    images: [
        {
            title: "Millivie - 메인 페이지",
            content:
                "https://raw.githubusercontent.com/ghida5130/image-assets/refs/heads/main/comma/projects/millivie/millivie_1.webp",
        },
        {
            title: "Millivie - 영화 상세 페이지",
            content:
                "https://raw.githubusercontent.com/ghida5130/image-assets/refs/heads/main/comma/projects/millivie/millivie_2.webp",
        },
        {
            title: "Millivie - 로그인 페이지",
            content:
                "https://raw.githubusercontent.com/ghida5130/image-assets/refs/heads/main/comma/projects/millivie/millivie_3.webp",
        },
        {
            title: "Millivie - 검색 결과 페이지",
            content:
                "https://raw.githubusercontent.com/ghida5130/image-assets/refs/heads/main/comma/projects/millivie/millivie_4.webp",
        },
    ],
};
