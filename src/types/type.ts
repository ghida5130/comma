import { StaticImageData } from "next/image";

export interface DetailDataType {
    title: string;
    develop: string;
    description: string;
    skills: string[];
    motivation: string;
    overview: string[];
    roles?: string[];
    results?: string[];
    learned: {
        title: string;
        content: string[];
        link?: {
            title: string;
            url: string;
        }[];
    }[];
    images: {
        title: string;
        content: string;
    }[];
    materialsPending?: string[];
}

export type MySkillDataType = {
    title: string;
    skills: string[];
}[];

export interface ProjectDataType {
    title: string;
    develop: string;
    description: string;
    link: string | null;
    github: string | null;
    skills: string[];
    introduce: string[];
    serverGithub?: string;
    materialsPending?: string[];
}

export interface SkillIconDataType {
    [key: string]: {
        title: string;
        icon: StaticImageData;
        color: string;
    };
}

export type PrizeDataType = {
    title: string;
    detail: string;
    award: string;
}[];

export type IntroduceDataType = {
    title: string;
    detail: string;
    content: string[];
};
