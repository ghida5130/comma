/** 커서 공유 그림의 배치와 좌표 계산 */
export type Point = { x: number; y: number };
export type Box = Point & { w: number; h: number };

/** 두 화면은 크기가 같고, 안의 배치만 다르다 */
export const screen = { w: 720, h: 420 };
const ROWS = 2;
const COLUMNS = 4;

/** 티어메이커 배치. 두 화면에서 위치와 크기만 다르고 칸의 순서는 같다 */
function layout({ x, y, w, pad, rowHeight, label, item, gap }: { x: number; y: number; w: number; pad: number; rowHeight: number; label: number; item: number; gap: number }) {
    const rows: Box[] = Array.from({ length: ROWS }, (_, row) => ({ x: x + pad, y: y + pad + row * (rowHeight + pad), w: w - pad * 2, h: rowHeight }));
    const board: Box = { x, y, w, h: pad + ROWS * (rowHeight + pad) };
    const slot = (row: number, column: number): Box => ({
        x: rows[row].x + label + gap + column * (item + gap),
        y: rows[row].y + (rowHeight - item) / 2,
        w: item,
        h: item,
    });
    // 옷과 옷 사이의 경계를 차례로 적은 눈금. 두 화면의 눈금 수가 같아 같은 순서의 칸끼리 짝이 맞는다
    const columns = Array.from({ length: COLUMNS }, (_, column) => slot(0, column));
    const xs = [x, rows[0].x, ...columns.flatMap((box) => [box.x, box.x + box.w]), rows[0].x + rows[0].w, x + w];
    const ys = [y, ...rows.flatMap((row, index) => [row.y, slot(index, 0).y, slot(index, 0).y + item, row.y + row.h]), y + board.h];
    return { board, rows, label, slot, xs, ys };
}

export type Layout = ReturnType<typeof layout>;

/** 왼쪽: 티어메이커가 화면을 채움 */
export const wide = layout({ x: 10, y: 10, w: 700, pad: 12, rowHeight: 182, label: 36, item: 138, gap: 20 });
/** 오른쪽: 양옆에 다른 UI가 나와 가운데로 작아짐 */
export const narrow = layout({ x: 168, y: 82, w: 384, pad: 12, rowHeight: 110, label: 22, item: 72, gap: 11 });

export const inside = ({ x, y }: Point, box: Box) => x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;

export function slotAt(data: Layout, point: Point) {
    for (let row = 0; row < ROWS; row += 1) {
        for (let column = 0; column < COLUMNS; column += 1) {
            if (inside(point, data.slot(row, column))) return { row, column };
        }
    }
    return null;
}

function locate(marks: number[], value: number) {
    const index = Math.min(marks.length - 2, Math.max(0, marks.findLastIndex((mark) => mark <= value)));
    return { index, ratio: (value - marks[index]) / (marks[index + 1] - marks[index]) };
}

/** 커서가 놓인 칸(옷, 또는 옷과 옷 사이)과 그 안의 상대 위치를 받는 화면의 같은 칸에 옮긴다.
    칸끼리 맞닿아 있어 경계를 지날 때도 위치가 이어진다. 티어메이커 밖이면 null */
export function share(point: Point) {
    if (!inside(point, wide.board)) return null;
    const x = locate(wide.xs, point.x);
    const y = locate(wide.ys, point.y);
    const put = (marks: number[], { index, ratio }: { index: number; ratio: number }) => marks[index] + ratio * (marks[index + 1] - marks[index]);
    return { ratio: { x: x.ratio, y: y.ratio }, point: { x: put(narrow.xs, x), y: put(narrow.ys, y) } };
}
