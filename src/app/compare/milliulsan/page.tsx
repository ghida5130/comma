import MilliulsanEmblem from "@/components/portfolio/milliulsan-emblem";
import MilliulsanConceptView, { type MilliulsanConcept } from "@/components/portfolio/milliulsan-concepts";

// 비교용 임시 페이지: MilliUlsan 요소의 현재 디자인과 전면 개편안 6가지를 나란히 본다
const concepts: { concept: MilliulsanConcept; title: string }[] = [
    { concept: "assemble", title: "A · 조립되는 장면" },
    { concept: "layers", title: "B · 층층이 띄운 분해도" },
    { concept: "stairs", title: "C · 4칸 계단" },
    { concept: "reuse", title: "D · 같은 조각, 다른 조합" },
    { concept: "swap", title: "E · 모듈 갈아 끼우기" },
    { concept: "graph", title: "F · 컴포넌트 지도" },
];

export const metadata = { title: "MilliUlsan 요소 비교", robots: { index: false } };

const heading = { marginBottom: 14, fontSize: 15, fontWeight: 700 };

export default function CompareMilliulsanPage() {
    return (
        <main style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(400px, 1fr))", gap: "56px 40px", maxWidth: 1500, margin: "0 auto", padding: "40px 32px 80px" }}>
            <section>
                <h2 style={heading}>레이어 목록 (이전 본문)</h2>
                <MilliulsanEmblem panel="layers" />
            </section>
            {concepts.map(({ concept, title }) => (
                <section key={concept}>
                    <h2 style={heading}>{title}</h2>
                    <MilliulsanConceptView concept={concept} />
                </section>
            ))}
            <section>
                <h2 style={heading}>폴더 구조</h2>
                <MilliulsanEmblem panel="folders" />
            </section>
            <section>
                <h2 style={heading}>JSX 코드 (본문 적용)</h2>
                <MilliulsanEmblem panel="code" />
            </section>
        </main>
    );
}
