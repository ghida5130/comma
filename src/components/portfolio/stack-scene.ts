import {
    BoxGeometry, CanvasTexture, Color, CylinderGeometry, DirectionalLight, EdgesGeometry, Group, HemisphereLight,
    LineBasicMaterial, LineSegments, MathUtils, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial,
    NeutralToneMapping, OrthographicCamera, PlaneGeometry, Raycaster, Scene, SphereGeometry, Vector2, Vector3,
    WebGLRenderer, type BufferGeometry, type Material,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { addStudioReflections } from "./studio-metal";

type StackControls = { dispose: () => void };

const PLATE = 3.4;
const PLATE_HEIGHT = 0.14;
const GAP = 1.5;
const GAP_SPREAD = 0.42;
const BASE_YAW = 0;
const ACCENT = "#2f5bea";
const EDGE_IDLE = new Color("#ffffff");
const EDGE_ACTIVE = new Color("#5f86ff");

/** 화면·서버·데이터 세 층을 유리판으로 쌓은 첫 화면 장면 */
export function mountStackScene(
    canvas: HTMLCanvasElement,
    labels: readonly HTMLElement[],
    onReady: (ready: boolean) => void,
): StackControls {
    let renderer: WebGLRenderer;
    try {
        renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
        onReady(false);
        return { dispose() {} };
    }

    renderer.toneMapping = NeutralToneMapping;
    const scene = new Scene();
    const disposeReflections = addStudioReflections(scene, renderer);
    scene.environmentIntensity = 1.05;

    const target = new Vector3(0, GAP + 0.25, 0);
    const camera = new OrthographicCamera(-4, 4, 4, -4, 0.1, 60);
    camera.position.copy(target).add(new Vector3(8, 6.6, 8));
    camera.lookAt(target);

    const key = new DirectionalLight("#ffffff", 2.3);
    key.position.set(-4, 9, 5);
    const rim = new DirectionalLight("#b9ccff", 1.3);
    rim.position.set(6, 4, -5);
    const root = new Group();
    scene.add(root, key, rim, new HemisphereLight("#f8faff", "#c5cdea", 1.7));

    const geometries = new Set<BufferGeometry>();
    const materials = new Set<Material>();
    const add = <T extends Mesh | LineSegments>(owner: Group, part: T, x = 0, y = 0, z = 0) => {
        geometries.add(part.geometry);
        for (const material of Array.isArray(part.material) ? part.material : [part.material]) materials.add(material);
        part.position.set(x, y, z);
        owner.add(part);
        return part;
    };
    const solid = (color: string, roughness = 0.32, metalness = 0.15) => new MeshStandardMaterial({ color, roughness, metalness });
    const glass = (color: string, opacity: number) => new MeshPhysicalMaterial({
        color, transparent: true, opacity, roughness: 0.05, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06,
        envMapIntensity: 1.7, depthWrite: false,
    });
    const glow = (color: string, intensity = 1.4) => {
        const material = solid(color, 0.3, 0);
        material.emissive.set(color);
        material.emissiveIntensity = intensity;
        return material;
    };
    const box = (owner: Group, w: number, h: number, d: number, material: Material, x: number, y: number, z: number, radius = 0.03) => (
        add(owner, new Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(radius, h / 2.2)), material), x, y, z)
    );

    // 바닥 글로우
    const glowBitmap = document.createElement("canvas");
    glowBitmap.width = glowBitmap.height = 128;
    const paint = glowBitmap.getContext("2d");
    if (paint) {
        const gradient = paint.createRadialGradient(64, 64, 4, 64, 64, 64);
        gradient.addColorStop(0, "rgba(72, 108, 255, .42)");
        gradient.addColorStop(0.45, "rgba(98, 126, 255, .16)");
        gradient.addColorStop(1, "rgba(98, 126, 255, 0)");
        paint.fillStyle = gradient;
        paint.fillRect(0, 0, 128, 128);
    }
    const glowTexture = new CanvasTexture(glowBitmap);
    const floor = add(root, new Mesh(new PlaneGeometry(8.4, 8.4), new MeshBasicMaterial({ map: glowTexture, transparent: true, depthWrite: false })), 0, -0.55, 0);
    floor.rotation.x = -Math.PI / 2;
    floor.renderOrder = -1;

    // 층
    const plateGeometry = new BoxGeometry(PLATE, PLATE_HEIGHT, PLATE);
    const plateEdges = new EdgesGeometry(plateGeometry);
    const hitGeometry = new BoxGeometry(PLATE, 1.15, PLATE);
    const hitMaterial = new MeshBasicMaterial({ visible: false });
    const collarGeometry = new CylinderGeometry(0.115, 0.115, 0.3, 20);
    const collarMaterial = solid("#3b68f2", 0.2, 0.35);
    const corner = PLATE / 2 - 0.2;
    const corners = [[-corner, -corner], [corner, -corner], [corner, corner], [-corner, corner]] as const;

    const layers = [0, 1, 2].map((index) => {
        const group = new Group();
        root.add(group);
        const plateMaterial = glass("#eef3ff", 0.4);
        const plate = add(group, new Mesh(plateGeometry, plateMaterial));
        plate.renderOrder = index * 2;
        const edgeMaterial = new LineBasicMaterial({ color: EDGE_IDLE, transparent: true, opacity: 0.95 });
        const edges = add(group, new LineSegments(plateEdges, edgeMaterial));
        edges.renderOrder = index * 2 + 1;
        const hit = add(group, new Mesh(hitGeometry, hitMaterial), 0, 0.5, 0);
        hit.userData.layer = index;
        for (const [x, z] of corners) add(group, new Mesh(collarGeometry, collarMaterial), x, 0, z);
        const content = new Group();
        content.position.y = PLATE_HEIGHT / 2;
        group.add(content);
        return { group, content, plateMaterial, edgeMaterial, hit, lift: 0, heat: 0 };
    });
    const [dataLayer, serverLayer, screenLayer] = layers;

    // 기둥
    const pillarMaterial = solid(ACCENT, 0.18, 0.4);
    const pillarGeometry = new CylinderGeometry(0.062, 0.062, 1, 18);
    const pillars = corners.map(([x, z]) => add(root, new Mesh(pillarGeometry, pillarMaterial), x, 0, z));

    // 화면 층: 창, 막대, 카드
    const paper = solid("#ffffff", 0.45, 0);
    const lilac = solid("#dfe6fb", 0.4, 0);
    const blueGlass = glass("#3f6df2", 0.86);
    const paleGlass = glass("#c9d6fb", 0.8);
    const screen = screenLayer.content;
    box(screen, 1.75, 0.07, 1.3, paper, -0.55, 0.045, -0.62);
    box(screen, 1.75, 0.075, 0.2, lilac, -0.55, 0.05, -1.17);
    const dot = new SphereGeometry(0.035, 10, 8);
    ["#ff8f7a", "#ffcf6b", "#7fd69b"].forEach((color, index) => add(screen, new Mesh(dot, solid(color, 0.4, 0)), -1.3 + index * 0.12, 0.1, -1.17));
    box(screen, 0.5, 0.03, 0.75, lilac, -1.1, 0.09, -0.5, 0.012);
    box(screen, 0.95, 0.03, 0.1, lilac, -0.3, 0.09, -0.82, 0.012);
    box(screen, 0.7, 0.03, 0.1, lilac, -0.42, 0.09, -0.62, 0.012);
    box(screen, 0.95, 0.03, 0.26, solid("#b9c8f6", 0.4, 0), -0.3, 0.09, -0.32, 0.012);
    const bars = [0.34, 0.62, 0.46, 0.86].map((height, index) => (
        box(screen, 0.24, height, 0.24, index % 2 ? blueGlass : paleGlass, 0.5 + (index % 2) * 0.36, height / 2 + 0.01, 0.35 + Math.floor(index / 2) * 0.36, 0.04)
    ));
    box(screen, 0.95, 0.09, 0.56, solid(ACCENT, 0.25, 0.25), 0.82, 0.055, -0.95, 0.04);
    box(screen, 0.95, 0.06, 0.42, paper, -0.75, 0.04, 0.72, 0.03);
    box(screen, 0.6, 0.03, 0.08, lilac, -0.86, 0.08, 0.66, 0.012);

    // 서버 층: 랙과 표시등
    const rack = solid("#1b2947", 0.3, 0.55);
    const rackFace = solid("#28395f", 0.35, 0.4);
    const leds: MeshStandardMaterial[] = [];
    const server = serverLayer.content;
    [-0.98, 0, 0.98].forEach((z, row) => {
        box(server, 2.5, 0.36, 0.7, rack, 0, 0.19, z, 0.05);
        box(server, 2.5, 0.03, 0.62, rackFace, 0, 0.38, z, 0.012);
        for (let slot = 0; slot < 5; slot += 1) box(server, 0.3, 0.07, 0.02, rackFace, -0.95 + slot * 0.36, 0.2, z + 0.355, 0.008);
        [0.86, 1.0].forEach((x, column) => {
            const led = glow(column ? "#57e7d2" : "#7ea2ff");
            leds.push(led);
            box(server, 0.07, 0.07, 0.03, led, x, 0.2, z + 0.355, 0.012).userData.phase = row * 0.9 + column * 0.5;
        });
    });

    // 데이터 층: 저장소
    const data = dataLayer.content;
    const disk = new CylinderGeometry(0.62, 0.62, 0.2, 40);
    const stack = (x: number, z: number, body: Material, lidColor: string) => {
        const lidMaterial = solid(lidColor, 0.3, 0.1);
        const lid = new CylinderGeometry(0.62, 0.62, 0.035, 40);
        [0.11, 0.35, 0.59].forEach((y) => {
            add(data, new Mesh(disk, body), x, y, z);
            add(data, new Mesh(lid, lidMaterial), x, y + 0.115, z);
        });
    };
    stack(-0.72, 0.42, glass("#f2f5ff", 0.82), "#ffffff");
    stack(0.78, -0.5, solid(ACCENT, 0.22, 0.3), "#6f93ff");
    box(data, 0.9, 0.08, 0.5, paper, 0.75, 0.05, 0.95, 0.03);
    box(data, 0.6, 0.08, 0.5, lilac, -0.9, 0.05, -1.0, 0.03);

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const raycaster = new Raycaster();
    const pointer = new Vector2(2, 2);
    const projected = new Vector3();
    let bounds = canvas.getBoundingClientRect();
    let frame = 0;
    let lastFrame = 0;
    let clock = 0;
    let tiltX = 0;
    let tiltY = 0;
    let hovered = -1;
    let spread = 0;
    let scrollTarget = 0;
    let inView = typeof IntersectionObserver === "undefined";
    let contextAvailable = true;
    let needsFirstPaint = true;
    let disposed = false;
    let currentTiltX = 0;
    let currentTiltY = 0;

    function schedule() {
        if (!frame && !disposed && inView && !document.hidden && contextAvailable && bounds.width && bounds.height) {
            frame = requestAnimationFrame(render);
        }
    }

    function pause() {
        cancelAnimationFrame(frame);
        frame = 0;
        lastFrame = 0;
    }

    function render(now: number) {
        frame = 0;
        if (disposed || !inView || document.hidden || !contextAvailable) return;
        if (lastFrame && now - lastFrame < 30) {   // 초당 약 30번만 그림
            schedule();
            return;
        }
        const reduced = motion.matches;
        const delta = Math.min(lastFrame ? now - lastFrame : 16, 40);
        lastFrame = now;
        if (!reduced) clock += delta / 1000;
        const follow = reduced ? 1 : 1 - Math.exp(-delta / 140);

        spread = MathUtils.lerp(spread, scrollTarget, follow);
        currentTiltX = MathUtils.lerp(currentTiltX, tiltX, follow);
        currentTiltY = MathUtils.lerp(currentTiltY, tiltY, follow);
        root.rotation.set(currentTiltX, BASE_YAW + currentTiltY + spread * 0.5, 0);
        root.position.y = reduced ? 0 : Math.sin(clock * 0.9) * 0.05;

        // 손을 대지 않으면 화면 → 서버 → 데이터 순으로 한 층씩 강조
        const cycle = reduced ? -1 : 2 - (Math.floor(clock / 2.4) % 3);
        const active = hovered >= 0 ? hovered : cycle;
        const gap = GAP + spread * GAP_SPREAD;
        layers.forEach((layer, index) => {
            const on = index === active;
            layer.heat = MathUtils.lerp(layer.heat, on ? 1 : 0, follow);
            layer.lift = MathUtils.lerp(layer.lift, index === hovered ? 0.2 : on ? 0.06 : 0, follow);
            const drift = reduced ? 0 : Math.sin(clock * 1.1 + index * 1.7) * 0.03;
            layer.group.position.y = index * gap + layer.lift + drift;
            layer.edgeMaterial.color.copy(EDGE_IDLE).lerp(EDGE_ACTIVE, layer.heat);
            layer.plateMaterial.opacity = 0.4 + layer.heat * 0.2;
            labels[2 - index]?.toggleAttribute("data-active", on);
        });

        const top = layers[2].group.position.y + 0.12;
        for (const pillar of pillars) {
            pillar.scale.y = top + 0.3;
            pillar.position.y = (top - 0.3) / 2;
        }

        for (const [index, led] of leds.entries()) {
            led.emissiveIntensity = reduced ? 1.2 : 0.7 + Math.max(0, Math.sin(clock * 3.2 + index * 1.3)) * 1.6;
        }
        bars.forEach((bar, index) => {
            const scale = reduced ? 1 : 1 + Math.sin(clock * 1.6 + index * 1.1) * 0.12;
            bar.scale.y = scale;
            bar.position.y = ((bar.userData.height as number) * scale) / 2 + 0.01;
        });
        renderer.render(scene, camera);
        placeLabels();
        if (needsFirstPaint) {
            needsFirstPaint = false;
            onReady(true);
        }
        if (reduced) lastFrame = 0;
        else schedule();
    }

    function placeLabels() {
        layers.forEach((layer, index) => {
            const label = labels[2 - index];
            if (!label) return;
            projected.set(PLATE / 2 + 0.2, PLATE_HEIGHT, -PLATE / 2 - 0.2);
            layer.group.localToWorld(projected).project(camera);
            const x = (projected.x * 0.5 + 0.5) * bounds.width;
            const y = (-projected.y * 0.5 + 0.5) * bounds.height;
            label.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translateY(-50%)`;
        });
    }

    function resize() {
        bounds = canvas.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return;
        const aspect = bounds.width / bounds.height;
        const halfHeight = Math.max(3.55, 3.75 / aspect);
        camera.left = -halfHeight * aspect;
        camera.right = halfHeight * aspect;
        camera.top = halfHeight;
        camera.bottom = -halfHeight;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(bounds.width, bounds.height, false);
        schedule();
    }

    function movePointer(event: PointerEvent) {
        if (event.pointerType === "touch") return;
        const rect = canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        tiltY = MathUtils.clamp(x - 0.5, -1.2, 1.2) * 0.34;
        tiltX = MathUtils.clamp(y - 0.5, -1.2, 1.2) * 0.14;

        if (x >= 0 && x <= 1 && y >= 0 && y <= 1) {
            pointer.set(x * 2 - 1, -(y * 2 - 1));
            raycaster.setFromCamera(pointer, camera);
            const [first] = raycaster.intersectObjects(layers.map(({ hit }) => hit), false);
            hovered = first ? (first.object.userData.layer as number) : -1;
        } else {
            hovered = -1;
        }
        canvas.style.cursor = hovered >= 0 ? "pointer" : "";
        schedule();
    }

    function onScroll() {
        scrollTarget = MathUtils.clamp(window.scrollY / 620, 0, 1);
        schedule();
    }

    function onVisibility() {
        if (document.hidden) pause();
        else schedule();
    }

    function onContextLost(event: Event) {
        event.preventDefault();
        contextAvailable = false;
        pause();
        onReady(false);
    }

    function onContextRestored() {
        contextAvailable = true;
        needsFirstPaint = true;
        schedule();
    }

    for (const bar of bars) {
        bar.geometry.computeBoundingBox();
        const size = bar.geometry.boundingBox;
        bar.userData.height = size ? size.max.y - size.min.y : 0.5;
    }

    const resizeObserver = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(resize);
    resizeObserver?.observe(canvas);
    const visibilityObserver = typeof IntersectionObserver === "undefined" ? undefined : new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        if (inView) schedule();
        else pause();
    });
    visibilityObserver?.observe(canvas);
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", movePointer, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    motion.addEventListener("change", schedule);
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);
    onScroll();
    resize();

    return {
        dispose() {
            disposed = true;
            pause();
            resizeObserver?.disconnect();
            visibilityObserver?.disconnect();
            window.removeEventListener("resize", resize);
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("pointermove", movePointer);
            document.removeEventListener("visibilitychange", onVisibility);
            motion.removeEventListener("change", schedule);
            canvas.removeEventListener("webglcontextlost", onContextLost);
            canvas.removeEventListener("webglcontextrestored", onContextRestored);
            for (const geometry of geometries) geometry.dispose();
            for (const material of materials) material.dispose();
            glowTexture.dispose();
            disposeReflections();
            renderer.dispose();
        },
    };
}
