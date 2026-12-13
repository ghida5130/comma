/** 3D 장면이 준비된 문제 해결 자리. 서버 컴포넌트에서도 쓰므로 클라이언트 모듈과 분리한다. */
export const storySlotKinds = ["meleti-shelf"] as const;
export type StorySlotKind = (typeof storySlotKinds)[number];

export function hasStorySlotScene(slot: string): slot is StorySlotKind {
    return (storySlotKinds as readonly string[]).includes(slot);
}
