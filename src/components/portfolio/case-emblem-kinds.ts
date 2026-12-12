/** 3D 장면이 준비된 프로젝트. 서버 컴포넌트에서도 쓰므로 클라이언트 모듈과 분리한다. */
export const emblemKinds = ["devlink", "meleti"] as const;
export type EmblemKind = (typeof emblemKinds)[number];

export function hasEmblem(id: string): id is EmblemKind {
    return (emblemKinds as readonly string[]).includes(id);
}
