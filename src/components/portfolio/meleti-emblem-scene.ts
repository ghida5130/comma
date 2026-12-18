import {
    AmbientLight, BoxGeometry, BufferGeometry, CanvasTexture, DirectionalLight, EdgesGeometry, Float32BufferAttribute,
    Group, LineBasicMaterial, LineDashedMaterial, LineSegments, Mesh, MeshBasicMaterial, MeshStandardMaterial,
    NoToneMapping, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry, PointLight, RepeatWrapping, Scene,
    ShadowMaterial, Sprite, SpriteMaterial, SRGBColorSpace, TextureLoader, Timer, Vector3, WebGLRenderer,
    type Material, type Object3D, type Texture,
} from "three";
import bookData from "@/data/meletiBooks.json";

type Book = (typeof bookData.shelvedBooks)[number];

const ASSET_BASE = "/portfolio-studio/meleti3d";
const MM = 0.01;                       // 1mm = 0.01 단위
const INNER_WIDTH = 285 * MM;          // 책 14권의 두께 합은 약 279mm
const FRESH_ID = "91005374";           // 앞에서 들어와 꽂히는 책: 세계의 끝과 하드보일드 원더랜드 2 (왼쪽에서 5번째)
const INNER_HEIGHT = 250 * MM;
const DEPTH = 160 * MM;
const BOARD = 14 * MM;
const SPINE_INSET = 34 * MM;           // 책장 앞면에서 책등까지 들어간 거리
const SKEW = 0.34;                     // 꽂기 전 책등이 앞뒤로 어긋난 폭(±17mm)
const TILT = 0.1;                      // 손에 든 책의 앞쪽이 들린 각도(rad)
const CYCLE = 10;                      // 꽂고, 사라졌다가 다시 앞에 나타나는 주기(초)
const INK = "#3f4b5c";                 // 높이 치수선
const ACCENT = "#e0702f";              // 두께 치수선과 새 책 강조

function label(text: string, color: string, height: number) {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d")!;
    const font = "700 88px Pretendard, 'Noto Sans KR', sans-serif";
    context.font = font;
    canvas.width = Math.ceil(context.measureText(text).width) + 56;
    canvas.height = 128;
    context.font = font;
    context.textBaseline = "middle";
    context.textAlign = "center";
    context.lineJoin = "round";
    context.lineWidth = 18;
    context.strokeStyle = "rgba(255, 255, 255, 0.92)";
    context.strokeText(text, canvas.width / 2, 68);
    context.fillStyle = color;
    context.fillText(text, canvas.width / 2, 68);
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    const sprite = new Sprite(new SpriteMaterial({ map: texture, transparent: true, depthTest: false }));
    sprite.scale.set(height * canvas.width / canvas.height, height, 1);
    sprite.renderOrder = 5;
    return sprite;
}

function line(points: number[], color: string, dashed = false, opacity = 1) {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(points, 3));
    const material = dashed
        ? new LineDashedMaterial({ color, dashSize: 0.05, gapSize: 0.04, transparent: true, opacity, depthTest: false })
        : new LineBasicMaterial({ color, transparent: true, opacity, depthTest: false });
    const segments = new LineSegments(geometry, material);
    if (dashed) segments.computeLineDistances();
    segments.renderOrder = 4;
    return segments;
}

/** 나뭇결 무늬: 밝은 원목 바탕에 길이 방향 결과 옹이를 그린다 */
function createWoodTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 256;
    const context = canvas.getContext("2d")!;
    context.fillStyle = "#d7b58a";
    context.fillRect(0, 0, canvas.width, canvas.height);
    let seed = 7;
    const random = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
    };
    for (let i = 0; i < 150; i++) {
        const y = random() * canvas.height;
        const dark = random() < 0.6;
        context.strokeStyle = dark ? `rgba(128, 86, 44, ${0.05 + random() * 0.14})` : `rgba(255, 238, 208, ${0.05 + random() * 0.12})`;
        context.lineWidth = 0.6 + random() * 2.4;
        const wave = 2 + random() * 7, length = 180 + random() * 320, phase = random() * 6.28;
        context.beginPath();
        for (let x = 0; x <= canvas.width; x += 16) {
            const yy = y + Math.sin(x / length * 6.28 + phase) * wave;
            if (x === 0) context.moveTo(x, yy);
            else context.lineTo(x, yy);
        }
        context.stroke();
    }
    for (let i = 0; i < 3; i++) {
        const x = random() * canvas.width, y = 40 + random() * (canvas.height - 80);
        for (let ring = 5; ring > 0; ring--) {
            context.strokeStyle = `rgba(116, 74, 36, ${0.1 + (5 - ring) * 0.035})`;
            context.lineWidth = 1.2;
            context.beginPath();
            context.ellipse(x, y, ring * 9, ring * 3.4, 0, 0, 6.28);
            context.stroke();
        }
    }
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.wrapS = texture.wrapT = RepeatWrapping;
    return texture;
}

function disposeTree(root: Object3D) {
    root.traverse((object) => {
        const item = object as Mesh;
        item.geometry?.dispose();
        const list = item.material ? (Array.isArray(item.material) ? item.material : [item.material]) : [];
        for (const material of list as Material[]) {
            const map = (material as MeshBasicMaterial).map as Texture | null;
            map?.dispose();
            material.dispose();
        }
    });
}

/** Meleti: 새로 산 책을 내 책장에 꽂았을 때의 모습 */
export function mountMeletiEmblem(canvas: HTMLCanvasElement, onReady: (ready: boolean) => void) {
    let renderer: WebGLRenderer;
    try {
        renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
        onReady(false);
        return { dispose() {} };
    }
    renderer.toneMapping = NoToneMapping;          // 표지 색을 그대로 표시
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFSoftShadowMap;
    // 작은 영역에 그리므로 화면 배율이 낮아도 1.5배 이상으로 그려 글자와 표지를 선명하게 한다
    renderer.setPixelRatio(Math.min(Math.max(window.devicePixelRatio, 1.5), 2));
    // 그림자는 두 번 그릴 때 한 번만 다시 계산
    renderer.shadowMap.autoUpdate = false;
    const anisotropy = renderer.capabilities.getMaxAnisotropy();

    const scene = new Scene();
    const sun = new DirectionalLight("#fff6e8", 2.1);
    sun.position.set(-3.2, 6.5, 6);
    sun.target.position.set(0, 1.2, 0);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -3.6;
    sun.shadow.camera.right = 3.6;
    sun.shadow.camera.top = 3.6;
    sun.shadow.camera.bottom = -3.6;
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 20;
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.012;
    sun.shadow.radius = 5;
    scene.add(new AmbientLight("#ffffff", 1.35), sun, sun.target);
    const world = new Group();
    scene.add(world);
    // 멀리서 좁은 화각으로 당겨 보아 원근 왜곡을 줄인다
    const camera = new PerspectiveCamera(9, 1, 1, 80);
    const target = new Vector3(-0.2, INNER_HEIGHT / 2 + 0.12, 0.15);
    const viewDirection = new Vector3(0.34, 0.24, 1).normalize();

    // ── 책장(1단, 나무)
    const left = -INNER_WIDTH / 2;
    const woodMap = createWoodTexture();
    woodMap.anisotropy = anisotropy;
    const board = (w: number, h: number, d: number, x: number, y: number, z: number, turn = false, tint = "#ffffff") => {
        const map = woodMap.clone();
        map.needsUpdate = true;
        map.repeat.set(turn ? h / 2.6 : w / 2.6, 1);
        map.offset.set(Math.abs(x * 0.37 + y * 0.21), Math.abs(y * 0.13));
        if (turn) {
            map.rotation = Math.PI / 2;
            map.center.set(0.5, 0.5);
        }
        const mesh = new Mesh(new BoxGeometry(w, h, d), new MeshStandardMaterial({ map, color: tint, roughness: 0.72 }));
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        world.add(mesh);
        return mesh;
    };
    board(INNER_WIDTH + BOARD * 2, BOARD, DEPTH, 0, -BOARD / 2, 0);
    board(INNER_WIDTH + BOARD * 2, BOARD, DEPTH, 0, INNER_HEIGHT + BOARD / 2, 0);
    board(BOARD, INNER_HEIGHT, DEPTH, left - BOARD / 2, INNER_HEIGHT / 2, 0, true);
    board(BOARD, INNER_HEIGHT, DEPTH, -left + BOARD / 2, INNER_HEIGHT / 2, 0, true);
    const backPanel = board(INNER_WIDTH, INNER_HEIGHT, 0.02, 0, INNER_HEIGHT / 2, -DEPTH / 2 + 0.01, false, "#e9d9c2");
    // 책장 조명: 책이 꽂히면 안쪽 뒷판이 은은하게 밝아진다
    const backGlow = backPanel.material as MeshStandardMaterial;
    backGlow.emissive.set("#ffdcaa");
    backGlow.emissiveIntensity = 0;
    const lamp = new PointLight("#ffe2b8", 0, 0, 2);
    lamp.position.set(0, INNER_HEIGHT / 2, DEPTH / 2 + 1.6);
    world.add(lamp);

    const floor = new Mesh(new PlaneGeometry(9, 7), new ShadowMaterial({ opacity: 0.2 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0.6, -BOARD - 0.002, 0.4);
    floor.receiveShadow = true;
    world.add(floor);

    // ── 책
    const loader = new TextureLoader();
    const pending: Promise<unknown>[] = [];
    const load = (path: string) => {
        const material = new MeshBasicMaterial({ color: "#ffffff" });
        pending.push(loader.loadAsync(`${ASSET_BASE}/${path}`).then((loaded) => {
            loaded.colorSpace = SRGBColorSpace;
            loaded.anisotropy = anisotropy;
            material.map = loaded;
            material.needsUpdate = true;
        }));
        return material;
    };
    const paper = load("paper.webp");
    const hiddenSide = new MeshBasicMaterial({ color: "#efe9df" });
    const spinePlane = DEPTH / 2 - SPINE_INSET;

    // 자료의 newBook은 제자리(insertIndex)에 넣어 전체 순서를 만들고, 꽂히는 책은 FRESH_ID로 따로 고른다
    const order: (Book & { fresh?: boolean })[] = [...bookData.shelvedBooks];
    order.splice(bookData.newBook.insertIndex, 0, bookData.newBook);
    const insertIndex = Math.max(0, order.findIndex(({ id }) => id === FRESH_ID));
    const newBook = (order[insertIndex] = { ...order[insertIndex], fresh: true });
    const exposed = (book: Book, neighbor: (Book & { fresh?: boolean }) | undefined) =>
        !neighbor || neighbor.size.height < book.size.height || neighbor.size.width < book.size.width;

    let cursor = left;
    let freshMesh: Mesh | undefined;
    const others: { mesh: Mesh; z: number; far: number; dz: number; tint: Mesh<PlaneGeometry, MeshBasicMaterial> }[] = [];
    order.forEach((book, index) => {
        const { width, height, thickness } = book.size;
        const w = thickness * MM, h = height * MM, d = width * MM;
        // 새 책이 빠져 있을 때는 양옆 책이 서로 맞닿으므로, 그 두 책끼리도 가려지는지 따진다
        const neighbor = (stepBy: number) => (order[index + stepBy]?.fresh ? order[index + stepBy * 2] : order[index + stepBy]);
        const shown = (stepBy: number) => book.fresh || order[index + stepBy]?.fresh || exposed(book, neighbor(stepBy));
        // 재질 순서: +x 표지, -x 뒷면, +y, -y, +z 책등, -z
        const cover = shown(1) ? load(book.images.cover) : hiddenSide;
        const back = shown(-1) ? load(book.images.backCover) : hiddenSide;
        // 새 책은 따로 흐려져야 하므로 종이 재질도 따로 쓴다
        const pages = book.fresh ? load("paper.webp") : paper;
        const mesh = new Mesh(new BoxGeometry(w, h, d), [cover, back, pages, pages, load(book.images.spine), pages]);
        mesh.position.set(cursor + w / 2, h / 2, spinePlane - d / 2);
        mesh.castShadow = true;
        if (book.fresh) freshMesh = mesh;
        else {
            const tint = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: ACCENT, transparent: true, opacity: 0, depthWrite: false }));
            tint.position.z = d / 2 + 0.002;
            tint.visible = false;
            mesh.add(tint);
            others.push({
                mesh, z: mesh.position.z, tint, far: Math.abs(index - insertIndex),
                dz: ((index * 37) % 7 / 6 - 0.5) * SKEW,      // 책마다 앞뒤로 어긋난 정도
            });
        }
        world.add(mesh);
        cursor += w;
    });
    const fresh = freshMesh!;
    const fw = newBook.size.thickness * MM, fh = newBook.size.height * MM, fd = newBook.size.width * MM;
    const backZ = fresh.position.z - fd / 2;   // 꽂혔을 때 책 뒤쪽 아래 모서리의 위치
    const PULL = fd + 0.62;                    // 꽂기 전: 책장 앞으로 통째로 나와 있다
    const skins = fresh.material as MeshBasicMaterial[];
    for (const skin of skins) skin.transparent = true;
    const ease = (t: number) => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x); };

    // ── 치수선: 모두 새 책에 붙어 함께 움직이고, 꽂히면서 사라진다
    const outline = new LineSegments(new EdgesGeometry(new BoxGeometry(fw + 0.014, fh + 0.014, fd + 0.014)), new LineBasicMaterial({ color: ACCENT, transparent: true }));
    const tz = fd / 2;
    const ty = fh / 2 + 0.2;
    const thick = line([-fw / 2, ty, tz, fw / 2, ty, tz, -fw / 2, ty - 0.055, tz, -fw / 2, ty + 0.055, tz, fw / 2, ty - 0.055, tz, fw / 2, ty + 0.055, tz], ACCENT);
    const thickDrop = line([-fw / 2, fh / 2, tz, -fw / 2, ty, tz, fw / 2, fh / 2, tz, fw / 2, ty, tz], ACCENT, true, 0.85);
    const thickLabel = label(`${newBook.size.thickness} mm`, ACCENT, 0.27);
    thickLabel.position.set(0, ty + 0.2, tz);
    const hx = -fw / 2 - 0.2;
    const tall = line([hx, -fh / 2, tz, hx, fh / 2, tz, hx - 0.055, -fh / 2, tz, hx + 0.055, -fh / 2, tz, hx - 0.055, fh / 2, tz, hx + 0.055, fh / 2, tz], INK);
    const tallDrop = line([-fw / 2, -fh / 2, tz, hx, -fh / 2, tz, -fw / 2, fh / 2, tz, hx, fh / 2, tz], INK, true, 0.85);
    const tallLabel = label(`${newBook.size.height} mm`, INK, 0.27);
    tallLabel.position.set(hx - 0.48, 0, tz);
    fresh.add(outline, thick, thickDrop, thickLabel, tall, tallDrop, tallLabel);
    const marks = [outline, thick, thickDrop, thickLabel, tall, tallDrop, tallLabel].map((object) => {
        const material = object.material as LineBasicMaterial | SpriteMaterial;
        return { material, opacity: material.opacity };
    });

    const HIT = 4.0;                           // 책이 자리에 닿는 시각(초)
    const seat = new Vector3(fresh.position.x, fh / 2, fresh.position.z);

    // ── 자리 윤곽: 빈자리에 책 크기의 점선이 떠 있다가, 책이 들어와 겹치면 실선으로 한 번 빛난다
    const slotGeometry = new EdgesGeometry(new BoxGeometry(fw + 0.008, fh + 0.008, fd + 0.008));
    const slotMaterial = new LineDashedMaterial({ color: ACCENT, dashSize: 0.05, gapSize: 0.04, transparent: true });
    const slot = new LineSegments(slotGeometry, slotMaterial);
    slot.computeLineDistances();
    slot.position.copy(seat);
    const flashMaterial = new LineBasicMaterial({ color: ACCENT, transparent: true, opacity: 0, depthTest: false });
    const flash = new LineSegments(slotGeometry, flashMaterial);
    flash.position.copy(seat);
    flash.renderOrder = 4;
    world.add(slot, flash);

    // ── 체크 표시: 두께 글자가 있던 자리에서 글자 대신 나타난다
    const checkCanvas = document.createElement("canvas");
    checkCanvas.width = checkCanvas.height = 128;
    const checkContext = checkCanvas.getContext("2d")!;
    checkContext.fillStyle = ACCENT;
    checkContext.beginPath();
    checkContext.arc(64, 64, 56, 0, Math.PI * 2);
    checkContext.fill();
    checkContext.strokeStyle = "#ffffff";
    checkContext.lineWidth = 13;
    checkContext.lineCap = "round";
    checkContext.lineJoin = "round";
    checkContext.beginPath();
    checkContext.moveTo(38, 66);
    checkContext.lineTo(57, 84);
    checkContext.lineTo(91, 46);
    checkContext.stroke();
    const checkTexture = new CanvasTexture(checkCanvas);
    checkTexture.colorSpace = SRGBColorSpace;
    const check = new Sprite(new SpriteMaterial({ map: checkTexture, transparent: true, depthTest: false }));
    check.renderOrder = 6;
    check.visible = false;
    world.add(check);
    const checkAt = new Vector3(seat.x, fh + 0.4, spinePlane + 0.02);
    const CHECK_SIZE = 0.36;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = new Timer();
    let elapsed = 0;
    let frame = 0;
    let visible = false;
    let disposed = false;

    function pose() {
        const t = reducedMotion.matches ? 0.5 : elapsed % CYCLE;
        // out: 책이 앞으로 나와 있는 정도, lift: 앞쪽이 들린 정도, show: 치수선, alpha: 새 책의 진하기
        let out = 1, lift = 1, show = 1, alpha = 1;
        if (t < 1.6) { /* 꽂기 전: 새 책은 치수와 함께 책장 앞에 나와 있다 */ }
        else if (t < 4.2) {
            out = 1 - ease((t - 1.6) / 2.3);             // 밀어 넣는다
            lift = 1 - ease((t - 3.3) / 0.7);            // 끝에서 내려놓는다
            show = 1 - ease((t - 2.5) / 1.1);            // 들어가면서 치수선이 사라진다
        } else if (t < 7.9) {
            out = 0; lift = 0; show = 0;                 // 꽂힌 상태
            alpha = 1 - ease((t - 7.2) / 0.7);           // 꽂힌 자리에서 그대로 옅어진다
        } else {
            alpha = ease((t - 8.3) / 0.8);               // 처음처럼 앞에 나온 채로 다시 나타난다
        }
        // 나와 있는 동안에는 위아래로 떠다니며 기울기와 좌우 각도도 조금씩 흔들린다
        const float = Math.sin(elapsed * 1.5);
        const angle = -TILT * lift - out * float * 0.03;
        // 뒤쪽 아래 모서리를 축으로 기울인다. 나와 있는 동안에는 손에 든 것처럼 살짝 오르내린다
        fresh.rotation.x = angle;
        fresh.rotation.z = out * Math.sin(elapsed * 1.1 + 0.6) * 0.025;
        fresh.position.y = fh / 2 * Math.cos(angle) - fd / 2 * Math.sin(angle) + out * (0.1 + float * 0.075);
        // since: 책이 자리에 닿은 뒤 흐른 시간. 닿는 순간 조금 더 들어갔다가 돌아온다
        const seated = t >= HIT && t < 7.9;
        const since = seated ? t - HIT : -1;
        const press = seated ? -0.03 * Math.sin(Math.PI * Math.min(1, since / 0.4)) : 0;
        fresh.position.z = backZ + PULL * out + fh / 2 * Math.sin(angle) + fd / 2 * Math.cos(angle) + press;
        for (const { mesh, z, far, dz, tint } of others) {
            // 앞뒤로 들쭉날쭉하던 책등이 새 책 옆에서부터 차례로 한 줄에 맞춰진다
            const aligned = seated ? ease((since - 0.05 - (far - 1) * 0.07) / 0.3) : t >= 7.9 ? 1 - ease((t - 7.9) / 0.8) : 0;
            mesh.position.z = z + dz * (1 - aligned);
            // 책등에 옅은 주황빛이 바깥쪽으로 한 권씩 번진다
            const glow = (since - 0.1 - (far - 1) * 0.07) / 0.5;
            tint.material.opacity = glow > 0 && glow < 1 ? 0.16 * Math.sin(Math.PI * glow) ** 2 : 0;
            tint.visible = tint.material.opacity > 0.002;
        }
        const pulse = 0.82 + Math.sin(elapsed * 2.2) * 0.18;
        // 두께 글자(3번)는 책이 닿을 때까지 남아 있다가 그 자리에서 체크로 바뀐다
        const labelShow = seated ? 1 - ease(since / 0.22) : t >= HIT ? 1 : 1;
        marks.forEach(({ material, opacity }, index) => { material.opacity = opacity * (index === 3 ? labelShow : show) * alpha * (index === 0 ? pulse : 1); });
        for (const skin of skins) skin.opacity = alpha;
        fresh.visible = alpha > 0.002;
        fresh.castShadow = alpha > 0.5;
        // 자리 윤곽: 꽂히기 전에는 점선, 닿는 순간 실선으로 빛나고 옅어진다
        slotMaterial.opacity = seated ? 0 : t < HIT ? 0.7 * pulse : 0.7 * pulse * ease((t - 7.9) / 0.8);
        slot.visible = slotMaterial.opacity > 0.002;
        flashMaterial.opacity = seated ? 1 - ease((since - 0.12) / 0.6) : 0;
        flash.visible = flashMaterial.opacity > 0.002;
        // 체크: 글자가 사라지는 자리에서 살짝 커지며 나타났다가 잠시 머문 뒤 옅어진다
        const snap = since - 0.12;
        check.visible = snap >= 0 && snap < 2.6;
        const grow = ease(snap / 0.28);
        check.scale.setScalar(CHECK_SIZE * (0.4 + grow * 0.6 + Math.sin(Math.min(1, Math.max(0, snap) / 0.5) * Math.PI) * 0.12));
        const leave = ease((snap - 1.7) / 0.8);
        check.position.copy(checkAt).setY(checkAt.y + leave * 0.08);
        check.material.opacity = grow * (1 - leave);
        const lit = seated ? ease((since - 0.1) / 0.35) - ease((t - 7.2) / 0.7) : 0;
        // 책장 조명: 꽂혀 있는 동안 안쪽이 밝아진다
        backGlow.emissiveIntensity = lit * 0.3;
        lamp.intensity = lit * 1.6;
        world.rotation.y = Math.sin(elapsed * 0.22) * 0.05;
    }

    let drawCount = 0;
    function draw() {
        pose();
        if (drawCount++ % 2 === 0) renderer.shadowMap.needsUpdate = true;
        renderer.render(scene, camera);
    }

    let lastDraw = 0;
    function step(now: number) {
        frame = 0;
        if (now - lastDraw < 30) {             // 초당 약 30번만 그림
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
        if (!frame && visible && !reducedMotion.matches && !disposed) frame = requestAnimationFrame(step);
    }

    function resize() {
        const { clientWidth: width, clientHeight: height } = canvas;
        if (!width || !height) return;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        // 책장 너비 265mm 때의 거리 26.5를 기준으로, 넓어진 만큼 물러나 같은 여백을 유지
        const distance = 26.5 * ((INNER_WIDTH + BOARD * 2) / 2.93) * Math.max(1, 1.2 / camera.aspect);
        camera.position.copy(target).addScaledVector(viewDirection, distance);
        camera.lookAt(target);
        camera.updateProjectionMatrix();
        draw();
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const viewObserver = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) timer.update();
        schedule();
    }, { rootMargin: "120px" });
    viewObserver.observe(canvas);
    const onMotionChange = () => { draw(); schedule(); };
    reducedMotion.addEventListener("change", onMotionChange);
    resize();

    Promise.all(pending).then(() => {
        if (disposed) return;
        onReady(true);
        draw();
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
            renderer.dispose();
        },
    };
}
