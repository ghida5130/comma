import {
    DirectionalLight, HemisphereLight, MathUtils, Mesh, NeutralToneMapping, OrthographicCamera, Scene, TextureLoader, WebGLRenderer,
    type BufferGeometry, type Material, type Object3D, type Texture,
} from "three";
import type { StudioProjectId } from "@/data/portfolioStudio";
import { createProjectBadge } from "./project-badge";
import { createProjectIcon } from "./project-icon-models";
import { hasProjectLogo, projectLogoUrl } from "./project-logos";
import { addStudioReflections } from "./studio-metal";

// 목차 아이콘의 자세 (움직일 때만 그리고, 멈추면 그리기를 멈춤)
const IDLE_ANGLE = 0.62;      // 평소: 비스듬히 돌아선 각도 (라디안)
const IDLE_SCALE = 0.9;       // 평소: 조금 뒤로 물러난 크기
const FRONT_ANGLE = 0;        // 가리켰을 때: 정면
const ACTIVE_SCALE = 1.1;     // 가리켰을 때: 앞으로 다가온 크기

function createIconViewport(width: number, height: number, halfHeight: number) {
    const halfWidth = halfHeight * width / height;
    const camera = new OrthographicCamera(-halfWidth, halfWidth, halfHeight, -halfHeight, 0.1, 20);
    camera.position.z = 5;
    return { width, height, camera };
}

export function mountProjectIcons(nav: HTMLElement) {
    const featuredViewport = createIconViewport(256, 192, 1.16);
    const smallViewport = createIconViewport(128, 128, 1.27);
    let atlasWidth = 0;
    const tiles = Array.from(nav.querySelectorAll<HTMLElement>("[data-project-model]")).flatMap((icon) => {
        const id = icon.dataset.projectModel as StudioProjectId | undefined;
        const link = icon.closest("a");
        const canvas = icon.querySelector("canvas");
        const bitmap = canvas?.getContext("2d");
        if (!id || !link || !canvas || !bitmap) return [];
        const viewport = icon.closest("[data-featured-projects]") ? featuredViewport : smallViewport;
        const x = atlasWidth;
        atlasWidth += viewport.width;
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        return [{ id, icon, link, bitmap, viewport, x }];
    });
    if (tiles.length === 0) return;

    const atlas = document.createElement("canvas");
    const renderer = new WebGLRenderer({ canvas: atlas, alpha: true, antialias: true, powerPreference: "low-power" });
    const atlasHeight = Math.max(...tiles.map(({ viewport }) => viewport.height));
    renderer.setSize(atlasWidth, atlasHeight, false);
    renderer.toneMapping = NeutralToneMapping;

    const scene = new Scene();
    const disposeReflections = addStudioReflections(scene, renderer);
    renderer.setScissorTest(true);
    const key = new DirectionalLight("#fff3e3", 2.35);
    key.position.set(-3, 4, 5);
    const rim = new DirectionalLight("#d5e3ff", 1.65);
    rim.position.set(4, 2, -4);
    scene.add(key, rim, new HemisphereLight("#fffdf9", "#7786ae", 1.65));

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const canHover = window.matchMedia("(any-hover: hover)");
    const events = new AbortController();
    const options = { signal: events.signal };
    const textureLoader = new TextureLoader();
    const icons = tiles.map(({ id, icon, link, bitmap, viewport, x }) => {
        let model: Object3D;
        let texture: Texture | undefined;
        if (hasProjectLogo(id)) {
            texture = textureLoader.load(projectLogoUrl(id), () => {
                if (events.signal.aborted) return;
                tile.ready = true;
                schedule();
            });
            model = createProjectBadge(id, texture);
        } else {
            const palette = link.style;
            model = createProjectIcon(id, palette.getPropertyValue("--project-ink"), palette.getPropertyValue("--project-tint"));
        }
        const isBadge = Boolean(texture) || id === "devlink" || id === "gordi";
        model.rotation.set(isBadge ? 0.06 : 0.27, IDLE_ANGLE, isBadge ? 0 : -0.06);
        model.scale.setScalar(IDLE_SCALE);
        const tile = {
            icon, bitmap, model, texture, viewport, x, ready: !texture,
            visible: typeof IntersectionObserver === "undefined", needsPaint: true,
            hovered: canHover.matches && link.matches(":hover"), focused: link.matches(":focus-visible"),
        };

        link.addEventListener("pointerenter", (event) => {
            if (event.pointerType !== "touch") {
                tile.hovered = true;
                schedule();
            }
        }, options);
        link.addEventListener("pointerleave", () => {
            tile.hovered = false;
            schedule();
        }, options);
        link.addEventListener("focus", () => {
            tile.focused = link.matches(":focus-visible");
            schedule();
        }, options);
        link.addEventListener("blur", () => {
            tile.focused = false;
            schedule();
        }, options);
        return tile;
    });

    let frame = 0;
    let previousTime = 0;
    let contextAvailable = true;

    function schedule() {
        if (!frame && contextAvailable && !document.hidden && icons.some(({ visible, ready }) => visible && ready)) {
            frame = requestAnimationFrame(render);
        }
    }

    function pause() {
        cancelAnimationFrame(frame);
        frame = 0;
        previousTime = 0;
    }

    function render(now: number) {
        frame = 0;
        if (previousTime && now - previousTime < 29) {
            schedule();
            return;
        }
        const delta = previousTime ? Math.min((now - previousTime) / 1000, 0.06) : 1 / 30;
        previousTime = now;
        const reduced = motion.matches;
        let moving = false;
        const painted = [];

        for (const tile of icons) {
            if (!tile.visible || !tile.ready) continue;
            const { model, viewport: { width, height, camera }, x } = tile;
            const angle = model.rotation.y;
            const scale = model.scale.x;
            // 평소에는 비스듬히 돌아선 채 조금 작게 멈춰 있고, 가리키면 정면으로 돌며 다가옴
            const active = tile.hovered || tile.focused;
            const targetAngle = active ? FRONT_ANGLE : IDLE_ANGLE;
            const targetScale = active ? ACTIVE_SCALE : IDLE_SCALE;
            if (reduced) {
                model.rotation.y = targetAngle;
                model.scale.setScalar(targetScale);
            } else {
                const turn = targetAngle - angle;
                model.rotation.y = Math.abs(turn) < 0.005 ? targetAngle : angle + turn * (1 - Math.exp(-9 * delta));
                model.scale.setScalar(Math.abs(targetScale - scale) < 0.002 ? targetScale : MathUtils.damp(scale, targetScale, 10, delta));
                moving ||= model.rotation.y !== targetAngle || model.scale.x !== targetScale;
            }

            if (!tile.needsPaint && angle === model.rotation.y && scale === model.scale.x) continue;
            const y = atlasHeight - height;
            renderer.setViewport(x, y, width, height);
            renderer.setScissor(x, y, width, height);
            scene.add(model);
            renderer.render(scene, camera);
            scene.remove(model);
            painted.push(tile);
        }

        for (const tile of painted) {
            const { bitmap, icon, viewport: { width, height }, x } = tile;
            bitmap.clearRect(0, 0, width, height);
            bitmap.drawImage(atlas, x, 0, width, height, 0, 0, width, height);
            if (tile.needsPaint) {
                icon.setAttribute("data-model-ready", "");
                tile.needsPaint = false;
            }
        }

        if (moving) schedule();
        else previousTime = 0;
    }

    const observer = typeof IntersectionObserver === "undefined" ? undefined : new IntersectionObserver((entries) => {
        for (const entry of entries) {
            const tile = icons.find(({ icon }) => icon === entry.target);
            if (tile) tile.visible = entry.isIntersecting;
        }
        if (icons.some(({ visible }) => visible)) schedule();
        else pause();
    });
    for (const { icon } of icons) observer?.observe(icon);

    document.addEventListener("visibilitychange", () => {
        if (document.hidden) pause();
        else schedule();
    }, options);
    motion.addEventListener("change", schedule, options);
    atlas.addEventListener("webglcontextlost", (event) => {
        event.preventDefault();
        contextAvailable = false;
        pause();
        for (const tile of icons) {
            tile.icon.removeAttribute("data-model-ready");
            tile.needsPaint = true;
        }
    }, options);
    atlas.addEventListener("webglcontextrestored", () => {
        contextAvailable = true;
        renderer.setScissorTest(true);
        schedule();
    }, options);
    schedule();

    return () => {
        events.abort();
        pause();
        observer?.disconnect();
        const geometries = new Set<BufferGeometry>();
        const materials = new Set<Material>();
        for (const { model, icon, texture } of icons) {
            icon.removeAttribute("data-model-ready");
            texture?.dispose();
            model.traverse((part) => {
                if (part instanceof Mesh) {
                    geometries.add(part.geometry);
                    if (Array.isArray(part.material)) {
                        for (const material of part.material) materials.add(material);
                    } else materials.add(part.material);
                }
            });
        }
        for (const geometry of geometries) geometry.dispose();
        for (const material of materials) material.dispose();
        disposeReflections();
        renderer.dispose();
        renderer.forceContextLoss();
    };
}
