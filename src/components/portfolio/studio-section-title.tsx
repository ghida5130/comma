import type { ReactNode } from "react";
import FadeInSection from "@/components/atoms/animation/fadeInSection";
import styles from "./studio5.module.css";

export function StudioSectionTitle({ id, children }: { id: string; children: ReactNode }) {
    return <FadeInSection><h2 id={id} className={styles.sectionTitle}>{children}</h2></FadeInSection>;
}
