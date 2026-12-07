import { DetailDataType } from "@/types/type";

export const bbangbeomdaeDetail: DetailDataType = {
    title: "빵범대",
    develop: "5인 팀 프로젝트 · 프론트엔드 2명 중 1명",
    description: "영수증 리뷰와 수집품 미션을 결합한 대전 빵집 투어 서비스",
    skills: ["react", "ts", "tanstack", "redux", "tailwind", "msw", "kakaoMaps"],
    motivation:
        "대전 빵집을 찾는 사용자가 영수증 인증 리뷰를 확인하고 방문 미션을 즐길 수 있는 서비스입니다. 꿈돌이·꿈씨패밀리 수집품 뽑기를 빵집 방문과 리뷰 작성에 연결했습니다.",
    roles: [
        "백엔드 3명·프론트엔드 2명 팀에서 프론트엔드 개발",
        "빵집 상세 페이지의 렌더링과 리소스 전송량 개선",
        "MSW 기반 모의 API 응답과 오류 상황 점검 환경 구성",
    ],
    overview: [
        "대전 빵집 정보 검색과 지도 조회",
        "영수증 인증을 거친 리뷰 작성",
        "꿈돌이·꿈씨패밀리 수집품과 방문·리뷰 미션",
    ],
    learned: [
        {
            title: "느린 API 하나가 상세 페이지 전체를 지연시키는 문제 개선",
            content: [
                "빵집 정보·추천 여행지·리뷰 목록의 **세 API 응답을 모두 기다린 뒤 화면을 표시**해, 느린 요청 하나가 전체 콘텐츠 표시를 지연시키는 문제 확인",
                "응답이 도착한 영역부터 표시하도록 **컴포넌트별 스켈레톤과 독립 렌더링 적용**",
                "대표 이미지는 우선 표시하고 리뷰·추천 이미지는 **지연 로딩 적용**",
            ],
        },
        {
            title: "사용하는 문자 범위에 맞춰 폰트 분할",
            content: [
                "전체 네트워크 전송량의 약 55.7%를 폰트가 차지하는 것을 확인하고 **유니코드 범위별 서브셋팅 적용**",
                "렌더링·폰트·이미지 변경 전후의 **동일 상세 페이지를 Lighthouse로 비교**",
            ],
        },
        {
            title: "서버 없이 정상·오류 응답 재현",
            content: [
                "**MSW 모의 응답**으로 백엔드 구현 전 화면과 API 요청 로직 개발",
                "정상 응답과 토큰 인증 오류, 서버 오류, 요청 오류를 재현해 **상황별 분기와 안내 UI 점검**",
                "개발 중 모킹을 켜고 끌 수 있게 구성해 **요청 로직과 서버 응답 중 문제 발생 지점 구분**",
            ],
        },
    ],
    results: [
        "동일 상세 페이지의 Lighthouse 측정: **LCP 2.8초 → 2.1초**, Speed Index 1.3초 → 1.1초, 성능 점수 **83점 → 89점**",
        "폰트 전송량 약 68% 감소. 전체 전송량에서 폰트가 차지하는 비중 **55.7% → 28.4%**",
        "렌더링·폰트·이미지 개선을 함께 적용한 뒤 **전체 네트워크 전송량 약 37% 감소**",
    ],
    images: [
        {
            title: "빵범대 - 대표 화면",
            content:
                "https://raw.githubusercontent.com/ghida5130/image-assets/refs/heads/main/comma/projects/bbd/bbd_main.webp",
        },
        {
            title: "빵범대 - 빵집 상세 및 AI 리뷰 요약",
            content:
                "https://raw.githubusercontent.com/ghida5130/image-assets/refs/heads/main/comma/projects/bbd/bbd_1.webp",
        },
        {
            title: "빵범대 - 수집품 도감",
            content:
                "https://raw.githubusercontent.com/ghida5130/image-assets/refs/heads/main/comma/projects/bbd/bbd_2.webp",
        },
        {
            title: "빵범대 - 사용자 대시보드",
            content:
                "https://raw.githubusercontent.com/ghida5130/image-assets/refs/heads/main/comma/projects/bbd/bbd_3.webp",
        },
    ],
    materialsPending: ["영수증 인증 화면", "공개 가능한 Demo·GitHub 링크", "개발 기간과 담당 화면 범위", "Lighthouse·네트워크 전송량 비교 자료"],
};
