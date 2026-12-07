import type { StudioProjectId } from "@/data/portfolioStudio";

const logoFiles = {
    onmaum: "onmaum.webp",
    milliulsan: "milliulsan.webp",
    meleti: "meleti.webp",
    bbangbeomdae: "bbangbeomdae.webp",
    elephantB2B: "elephantb2b.webp",
} as const;

export type ProjectLogoId = keyof typeof logoFiles;

export function hasProjectLogo(id: StudioProjectId): id is ProjectLogoId {
    return Object.hasOwn(logoFiles, id);
}

export function projectLogoUrl(id: ProjectLogoId) {
    return `/portfolio-studio/logos/${logoFiles[id]}`;
}
