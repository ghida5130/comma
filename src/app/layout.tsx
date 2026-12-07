import type { Metadata } from "next";
import "./globals.css";
import { myFont } from "./fonts";
import { Agentation } from "agentation";

export const metadata: Metadata = {
  title: "박성수 | 개발자 포트폴리오",
  description: "사용 환경과 데이터 처리 흐름을 살피며 웹 서비스를 개선하는 개발자 박성수의 프로젝트와 이력입니다.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={myFont.variable}>
      <body>
        <a href="#main-content" className="skip-link">
          본문 바로가기
        </a>
        <main id="main-content" tabIndex={-1} style={{ paddingTop: 0 }}>{children}</main>
        {process.env.NODE_ENV === "development" && <Agentation />}
      </body>
    </html>
  );
}
