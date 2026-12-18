import {
    BoxGeometry, EdgesGeometry, Group, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial, NoToneMapping,
    PerspectiveCamera, Scene, SRGBColorSpace, TextureLoader, Timer, Vector3, WebGLRenderer,
    type Material, type Object3D, type Texture,
} from "three";
import shelfData from "@/data/meletiShelfBooks.json";
import { createBookGeometry } from "./meleti-book-geometry";

const ASSET_BASE = "/portfolio-studio/meleti-shelf";
const MM = 0.01;                       // 1mm = 0.01 단위

// 책장 치수 (단위: mm, Meleti와 같은 값)
const BOARD_THICKNESS = 18;            // 판재 두께
const BACK_THICKNESS = 5;              // 뒤판 두께
const HEAD_ROOM = 30;                  // 가장 높은 책과 윗판 사이 여유
const DEPTH_MARGIN = 20;               // 가장 넓은 책과 책장 앞쪽 사이 여유
const EDGE_COLOR = "#555555";          // 투명 책장의 판재 외곽선

// 꽂히는 움직임
const INSERT_DURATION = 0.7;           // 한 권이 꽂히는 시간 (초)
const INSERT_INTERVAL = 0.09;          // 다음 책이 출발하기까지의 간격 (초)
const INSERT_TILT = 0.2;               // 출발할 때 책 위쪽이 앞으로 기운 각도 (라디안)
const INSERT_FADE_RATIO = 0.3;         // 꽂히는 시간 중 서서히 나타나는 구간의 비율

// 멈춤과 흔들림
const INSERTED_COUNT = 27;             // 완전히 꽂히는 책 (1단 20권 + 2단 7권)
const STOPPED_TARGETS = [0.12, 0.3, 0.55, 0.85, 1.2, 1.6];   // 꽂히다 멈추는 책의 남은 움직임 (1 = 출발 위치)
const SWAY_AMOUNT = 0.06;              // 흔들림 폭 (멈춘 자세에 대한 비율)
const SWAY_SPEED = 1.8;                // 흔들림 빠르기
const SWAY_FADE_IN = 1.2;              // 멈춘 뒤 흔들림 폭이 다 커지기까지의 시간 (초)

// 이 간격(ms)보다 빨리는 다시 그리지 않음 (초당 약 30번)
const FRAME_GAP = 30;

// 화면에 이만큼 들어오면 연출 시작
const START_VISIBLE_RATIO = 0.35;

type BookData = (typeof shelfData.shelves)[number][number];

type ShelfBook = {
    motion: Group;
    materials: MeshBasicMaterial[];
    width: number;                     // 책 가로 (장면 단위)
    target: number;                    // 멈춘 자세의 남은 움직임 (0 = 제자리)
    startTime: number;                 // 출발 시각 (초)
    nearFace: MeshBasicMaterial;       // 카메라 쪽 옆면 (표지 또는 뒷면)
    nearCovered: boolean;              // 다 꽂히면 카메라 쪽 옆면이 이웃 책에 완전히 가려지는지
    settled: boolean;                  // 제자리에 꽂혀 더 움직이지 않음
};

function disposeTree(root: Object3D) {
    root.traverse((object) => {
        const item = object as Mesh;
        item.geometry?.dispose();
        const list = item.material ? (Array.isArray(item.material) ? item.material : [item.material]) : [];
        for (const material of list as Material[]) material.dispose();
    });
}

/** Meleti: 책이 한 권씩 꽂히다 2단 중간에서 멈춘 투명한 2단 책장 */
export function mountMeletiShelf(canvas: HTMLCanvasElement, onReady: (ready: boolean) => void) {
    let renderer: WebGLRenderer;
    try {
        renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
        onReady(false);
        return { dispose() {} };
    }
    renderer.toneMapping = NoToneMapping;          // 이미지 색을 그대로 표시
    renderer.setPixelRatio(Math.min(Math.max(window.devicePixelRatio, 1.5), 2));
    const anisotropy = renderer.capabilities.getMaxAnisotropy();

    // ── 책장 크기: 40권이 모두 꽂혔을 때 기준으로 고정
    const shelves = shelfData.shelves;
    const allBooks = shelves.flat();
    const innerWidth = Math.max(...shelves.map((shelf) => shelf.reduce((sum, book) => sum + book.thickness, 0))) * MM;
    const shelfHeight = (Math.max(...allBooks.map((book) => book.height)) + HEAD_ROOM) * MM;
    const innerDepth = (Math.max(...allBooks.map((book) => book.width)) + DEPTH_MARGIN) * MM;
    const board = BOARD_THICKNESS * MM;
    const back = BACK_THICKNESS * MM;
    const outerWidth = innerWidth + board * 2;
    const outerHeight = shelfHeight * shelves.length + board * (shelves.length + 1);
    const left = -innerWidth / 2;
    const backFace = -innerDepth / 2;              // 뒤판의 안쪽 면 (책이 붙는 곳)

    const scene = new Scene();
    const world = new Group();
    scene.add(world);

    // 상단 Meleti 3D 요소와 같은 각도 (좁은 화각으로 멀리서 당겨 봄)
    const camera = new PerspectiveCamera(9, 1, 1, 160);
    const viewDirection = new Vector3(-0.34, 0.24, 1).normalize();   // 상단 요소와 같은 각, 좌우만 반대
    const target = new Vector3(-0.15, outerHeight / 2, 0.45);
    // 앞으로 나온 책까지 담기는 범위 (장면 단위)
    const frameWidth = outerWidth + 0.75;
    const frameHeight = outerHeight + 1.15;

    // ── 투명 책장: 흰색 판재(불투명도 0.1) + 판재 외곽선
    const boardMaterial = new MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.1, depthWrite: false });
    const edgeMaterial = new LineBasicMaterial({ color: EDGE_COLOR, transparent: true, opacity: 0.6 });
    const addBoard = (w: number, h: number, d: number, x: number, y: number, z: number) => {
        const geometry = new BoxGeometry(w, h, d);
        const mesh = new Mesh(geometry, boardMaterial);
        mesh.position.set(x, y, z);
        mesh.renderOrder = 2;
        const edges = new LineSegments(new EdgesGeometry(geometry), edgeMaterial);
        edges.position.copy(mesh.position);
        world.add(mesh, edges);
    };
    const boardDepth = innerDepth + back;
    const boardZ = -back / 2;                      // 뒤판을 포함한 판재의 중심
    for (let level = 0; level <= shelves.length; level++) {
        addBoard(outerWidth, board, boardDepth, 0, level * (shelfHeight + board) + board / 2, boardZ);     // 가로판
    }
    for (const side of [-1, 1]) {
        addBoard(board, outerHeight - board * 2, boardDepth, side * (innerWidth + board) / 2, outerHeight / 2, boardZ);   // 옆판
    }
    addBoard(innerWidth, outerHeight - board * 2, back, 0, outerHeight / 2, backFace - back / 2);         // 뒤판

    // ── 책: 꽂히는 순서대로 (1단 왼쪽부터, 이어서 2단 왼쪽부터). 등장하지 않는 책은 만들지 않음
    const shownCount = INSERTED_COUNT + STOPPED_TARGETS.length;
    const shownBooks = allBooks.slice(0, shownCount);
    const files = ["paper.webp", ...shownBooks.flatMap(({ id }) => [`${id}-cover.jpg`, `${id}-back.jpg`, `${id}-spine.jpg`])];
    const loader = new TextureLoader();
    const textures = new Map<string, Texture>();
    const books: ShelfBook[] = [];

    function buildBooks() {
        const map = (file: string) => textures.get(file)!;
        const paper = map("paper.webp");
        let order = 0;
        shelves.forEach((shelf, shelfIndex) => {
            // shelves[0] = 1단(위)
            const floor = (shelves.length - 1 - shelfIndex) * (shelfHeight + board) + board;
            let x = left;
            shelf.forEach((data: BookData, index) => {
                const thickness = data.thickness * MM;
                const centerX = x + thickness / 2;
                x += thickness;
                if (order >= shownCount) return;

                const height = data.height * MM;
                const width = data.width * MM;
                // 재질 순서: 표지(+x), 뒷면(-x), 윗면, 아랫면, 책등(+z), 책등 반대쪽
                const maps = [map(`${data.id}-cover.jpg`), map(`${data.id}-back.jpg`), paper, paper, map(`${data.id}-spine.jpg`), paper];
                const materials = maps.map((texture) => new MeshBasicMaterial({ map: texture, transparent: true, opacity: 0, toneMapped: false }));
                // 이 각도에서 절대 보이지 않는 면은 그리지 않음: 카메라 반대쪽 옆면, 아랫면, 책등 반대쪽
                const nearIndex = viewDirection.x < 0 ? 1 : 0;
                materials[1 - nearIndex].visible = false;
                materials[3].visible = false;
                materials[5].visible = false;
                // 카메라 쪽 이웃 책이 더 높고 넓으면 다 꽂힌 뒤 그 옆면은 완전히 가려짐
                const neighbor = shelf[index + (viewDirection.x < 0 ? -1 : 1)];
                const neighborShown = neighbor !== undefined && order + (viewDirection.x < 0 ? -1 : 1) < INSERTED_COUNT;
                const motion = new Group();
                motion.add(new Mesh(createBookGeometry(thickness, height, width), materials));
                motion.visible = false;
                const slot = new Group();              // 제자리: 뒤판에 붙여 바닥에 세움
                slot.position.set(centerX, floor + height / 2, backFace + width / 2);
                slot.add(motion);
                world.add(slot);
                books.push({
                    motion,
                    materials,
                    width,
                    target: order < INSERTED_COUNT ? 0 : STOPPED_TARGETS[order - INSERTED_COUNT],
                    startTime: order * INSERT_INTERVAL,
                    nearFace: materials[nearIndex],
                    nearCovered: neighborShown && neighbor.height >= data.height && neighbor.width >= data.width,
                    settled: false,
                });
                order++;
            });
        });
    }

    // ── 한 권의 자세: 남은 움직임 r 하나로 정함 (0 = 제자리, 1 = 출발 위치)
    function pose(book: ShelfBook, time: number) {
        if (book.settled) return;
        const since = time - book.startTime;
        if (since < 0) {
            book.motion.visible = false;
            return;
        }
        const progress = Math.min(since / INSERT_DURATION, 1);
        let remaining = book.target + (1 - book.target) * (1 - progress) ** 3;
        if (book.target > 0 && progress >= 1) {
            // 멈춘 책은 계속 앞뒤로 움직임 (폭을 0에서 서서히 키워 위치가 튀지 않게 이음)
            const fade = Math.min((since - INSERT_DURATION) / SWAY_FADE_IN, 1);
            remaining = book.target * (1 + SWAY_AMOUNT * fade * Math.sin(time * SWAY_SPEED - book.target * 4));
        }
        const tilt = INSERT_TILT * remaining;
        book.motion.visible = true;
        book.motion.position.set(0, (book.width / 2) * Math.sin(tilt), book.width * remaining);
        book.motion.rotation.x = tilt;

        const opacity = Math.min(progress / INSERT_FADE_RATIO, 1);
        for (const material of book.materials) {
            material.opacity = opacity;
            material.transparent = opacity < 1;
        }
        // 다 꽂힌 책은 더 계산하지 않고, 이웃에 가려진 옆면은 그리지 않음
        if (book.target === 0 && progress >= 1) {
            book.settled = true;
            if (book.nearCovered) book.nearFace.visible = false;
        }
    }

    const timer = new Timer();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let elapsed = 0;
    let frame = 0;
    let loaded = false;
    let started = false;                           // 한 번만 재생
    let visible = false;
    let disposed = false;

    function draw() {
        // 움직임을 줄이도록 설정한 경우에는 멈춘 모습만 표시
        for (const book of books) pose(book, reducedMotion.matches ? book.startTime + INSERT_DURATION : elapsed);
        renderer.render(scene, camera);
    }

    let lastDraw = 0;

    function step(now: number) {
        frame = 0;
        if (now - lastDraw < FRAME_GAP) {
            schedule();
            return;
        }
        lastDraw = now;
        timer.update();
        elapsed += Math.min(timer.getDelta(), 0.05);
        draw();
        schedule();
    }

    function schedule() {
        if (!frame && started && visible && !reducedMotion.matches && !disposed) frame = requestAnimationFrame(step);
    }

    function start() {
        if (started || !loaded || disposed) return;
        started = true;
        timer.update();
        onReady(true);
        draw();
        schedule();
    }

    function resize() {
        const { clientWidth: width, clientHeight: height } = canvas;
        if (!width || !height) return;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        const visibleHeight = Math.max(frameHeight, frameWidth / camera.aspect);
        const distance = visibleHeight / (2 * Math.tan((camera.fov * Math.PI) / 360));
        camera.position.copy(target).addScaledVector(viewDirection, distance);
        camera.lookAt(target);
        camera.updateProjectionMatrix();
        if (started) draw();
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    // 화면에 충분히 들어오면 연출 시작, 벗어나면 그리기를 멈추고 돌아오면 이어서 흔들림
    let entered = false;
    const viewObserver = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (entry.intersectionRatio >= START_VISIBLE_RATIO) entered = true;
        if (entered) start();
        if (visible) timer.update();
        schedule();
    }, { threshold: [0, START_VISIBLE_RATIO] });
    viewObserver.observe(canvas);
    const onMotionChange = () => { if (started) draw(); schedule(); };
    reducedMotion.addEventListener("change", onMotionChange);
    resize();

    // 이미지를 모두 불러온 뒤에 시작
    Promise.all(files.map((file) => loader.loadAsync(`${ASSET_BASE}/${file}`).then((texture) => {
        texture.colorSpace = SRGBColorSpace;
        texture.anisotropy = anisotropy;
        textures.set(file, texture);
    }))).then(() => {
        if (disposed) return;
        buildBooks();
        loaded = true;
        if (entered) start();
    }).catch(() => {
        if (!disposed) onReady(false);
    });

    return {
        dispose() {
            disposed = true;
            cancelAnimationFrame(frame);
            resizeObserver.disconnect();
            viewObserver.disconnect();
            reducedMotion.removeEventListener("change", onMotionChange);
            disposeTree(scene);
            textures.forEach((texture) => texture.dispose());
            renderer.dispose();
        },
    };
}
