import type { Metadata } from "next";
import Studio5ProjectIndex, { studio5IndexEntries } from "@/components/portfolio/project-index";
import Studio5Cases, { Studio5Career } from "@/components/portfolio/studio5-cases";
import Studio5Frame from "@/components/portfolio/studio5-frame";
import Studio5Intro from "@/components/portfolio/studio5-intro";
import styles from "@/components/portfolio/studio5.module.css";

export const metadata: Metadata = {
    title: "개발자 박성수 | 프로젝트 포트폴리오",
    description: "박성수가 개발한 웹 화면과 서버 그리고 학습 데이터 처리 프로젝트의 실제 화면과 구현 과정을 소개합니다.",
};

export default function HomePage() {
    return (
        <Studio5Frame
            projects={studio5IndexEntries}
            overview={<><Studio5Intro /><Studio5ProjectIndex /></>}
            cases={<Studio5Cases />}
        >
            <Studio5Career />
            <footer id="contact" className={styles.footer}>
                <div className={styles.footerLead}>
                    <p>원인이 있는 곳까지 찾아가는 개발자가 되겠습니다.</p>
                    <strong>박성수 <span lang="en">SeongSu Park</span></strong>
                </div>
                <address className={styles.contact}>
                    <dl>
                        <div><dt>이메일</dt><dd><a href="mailto:ghida5130@gmail.com">ghida5130@gmail.com</a></dd></div>
                        <div><dt>GitHub</dt><dd><a href="https://github.com/ghida5130">github.com/ghida5130 <span aria-hidden="true">↗</span></a></dd></div>
                        <div><dt>블로그</dt><dd><a href="https://cstelladev.tistory.com/">cstelladev.tistory.com <span aria-hidden="true">↗</span></a></dd></div>
                    </dl>
                </address>
            </footer>
        </Studio5Frame>
    );
}
