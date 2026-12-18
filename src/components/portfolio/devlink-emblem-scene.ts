import {
    ACESFilmicToneMapping, Box3, BoxGeometry, BufferGeometry, CanvasTexture, ConeGeometry, CubicBezierCurve3, CylinderGeometry,
    DirectionalLight, Group, HemisphereLight, LineCurve3, MathUtils, Mesh, MeshBasicMaterial, MeshStandardMaterial,
    PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, Timer, TorusGeometry, TubeGeometry, Vector3,
    WebGLRenderer, type Material, type Object3D, type Texture,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { addStudioReflections } from "./studio-metal";

const MODEL_BASE = "/portfolio-studio/devlink3d";
const AGENT_SIZE = 0.52;

// 노트북 위치(x, z, 방향)
const LAPTOPS = [[-1.55, 0.55, 0.55], [0.05, -0.95, 0.04], [1.6, 0.4, -0.55]] as const;
// Agent가 맴도는 중심(x, y, z)
const AGENT_HOMES = [[-1.45, 1.0, 0.2], [-0.55, 1.45, -0.75], [0.15, 0.8, 0.75], [0.95, 1.35, -0.55], [1.6, 0.95, 0.45]] as const;
// Agent 사이 연결. pending: 요청이 오는 중(주황, from → to 방향), 아니면 진행 중(파랑)
const LINKS = [
    { from: 0, to: 1, pending: false },
    { from: 1, to: 4, pending: false },
    { from: 2, to: 4, pending: false },
    { from: 3, to: 2, pending: true },
    { from: 2, to: 0, pending: true },
] as const;

/** DevLink 팀 스페이스의 멤버 노트북(서비스 코드의 createMemberLaptop과 같은 형태) */
function createLaptop() {
    const group = new Group();
    const silver = new MeshStandardMaterial({ color: "#c5cbd2", metalness: 0.58, roughness: 0.4 });
    const graphite = new MeshStandardMaterial({ color: "#18232e", metalness: 0.12, roughness: 0.67 });
    const keyMaterial = new MeshStandardMaterial({ color: "#455261", metalness: 0.08, roughness: 0.72 });
    const screenMaterial = new MeshStandardMaterial({ color: "#5c8fb8", emissive: "#2f6ea3", emissiveIntensity: 0.55, roughness: 0.45 });
    const trackpadMaterial = new MeshStandardMaterial({ color: "#aeb8c3", metalness: 0.45, roughness: 0.48 });

    const base = new Mesh(new RoundedBoxGeometry(0.9, 0.045, 0.62, 2, 0.018), silver);
    base.position.set(0, -0.22, 0.045);
    const hinge = new Mesh(new CylinderGeometry(0.024, 0.024, 0.72, 12), graphite);
    hinge.rotation.z = Math.PI / 2;
    hinge.position.set(0, -0.195, -0.265);

    const lid = new Group();
    lid.position.set(0, -0.195, -0.265);
    lid.rotation.x = -0.18;
    const shell = new Mesh(new RoundedBoxGeometry(0.9, 0.59, 0.036, 2, 0.017), silver);
    shell.position.y = 0.295;
    const bezel = new Mesh(new RoundedBoxGeometry(0.855, 0.545, 0.012, 2, 0.005), graphite);
    bezel.position.set(0, 0.295, 0.023);
    const screen = new Mesh(new RoundedBoxGeometry(0.795, 0.445, 0.008, 2, 0.003), screenMaterial);
    screen.position.set(0, 0.31, 0.033);
    lid.add(shell, bezel, screen);

    const keyboard = new Mesh(new RoundedBoxGeometry(0.77, 0.01, 0.27, 2, 0.004), graphite);
    keyboard.position.set(0, -0.1925, -0.055);
    const key = new BoxGeometry(0.043, 0.009, 0.041);
    const keyGeometries: BufferGeometry[] = [];
    for (let row = 0; row < 3; row++) {
        for (let column = 0; column < 13; column++) {
            keyGeometries.push(key.clone().translate((column - 6) * 0.054, -0.1815, -0.145 + row * 0.056));
        }
    }
    keyGeometries.push(new BoxGeometry(0.38, 0.009, 0.041).translate(0, -0.1815, 0.023));
    const keys = new Mesh(mergeGeometries(keyGeometries), keyMaterial);
    key.dispose();
    keyGeometries.forEach((geometry) => geometry.dispose());
    const trackpad = new Mesh(new RoundedBoxGeometry(0.25, 0.006, 0.14, 2, 0.002), trackpadMaterial);
    trackpad.position.set(0, -0.1925, 0.235);

    group.add(base, hinge, lid, keyboard, keys, trackpad);
    return { group, screenMaterial };
}

/** 모델을 원점 중심으로 옮기고 기준 길이에 맞춘다 */
function normalize(model: Object3D, size: number, by: "height" | "largest") {
    const holder = new Group();
    holder.add(model);
    const bounds = new Box3().setFromObject(holder);
    const extent = bounds.getSize(new Vector3());
    model.position.sub(bounds.getCenter(new Vector3()));
    holder.scale.setScalar(size / (by === "height" ? extent.y : Math.max(extent.x, extent.y, extent.z)));
    return holder;
}

function createShadow() {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const context = canvas.getContext("2d")!;
    const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, "rgba(36, 60, 100, 0.26)");
    gradient.addColorStop(0.55, "rgba(36, 60, 100, 0.1)");
    gradient.addColorStop(1, "rgba(36, 60, 100, 0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);
    const texture = new CanvasTexture(canvas);
    const mesh = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }));
    mesh.rotation.x = -Math.PI / 2;
    return mesh;
}

function disposeTree(root: Object3D) {
    const geometries = new Set<BufferGeometry>();
    const materials = new Set<Material>();
    root.traverse((object) => {
        if (!(object instanceof Mesh)) return;
        geometries.add(object.geometry);
        for (const material of Array.isArray(object.material) ? object.material : [object.material]) materials.add(material);
    });
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => {
        for (const value of Object.values(material)) {
            if (value && (value as Texture).isTexture) (value as Texture).dispose();
        }
        material.dispose();
    });
}

// 서비스의 agentSessionLinks와 같은 셰이더: 곡선을 따라 관을 만들고, 진행 중은 빛이 양쪽으로 오가며 요청 중은 한쪽으로 흐른다
const linkVertexShader = `
    uniform vec3 uStart;
    uniform vec3 uControlA;
    uniform vec3 uControlB;
    uniform vec3 uEnd;
    uniform float uRadius;
    varying float vAlong;
    varying float vFacing;
    void main() {
        float t = uv.x;
        float s = 1.0 - t;
        vec3 point = s*s*s*uStart + 3.0*s*s*t*uControlA + 3.0*s*t*t*uControlB + t*t*t*uEnd;
        vec3 tangent = normalize(3.0*s*s*(uControlA-uStart) + 6.0*s*t*(uControlB-uControlA) + 3.0*t*t*(uEnd-uControlB));
        vec3 axis = abs(tangent.y) > 0.95 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
        vec3 side = normalize(cross(tangent, axis));
        vec3 radial = side*cos(uv.y*6.283185) + cross(tangent, side)*sin(uv.y*6.283185);
        vec4 viewPoint = modelViewMatrix * vec4(point + radial*uRadius, 1.0);
        vAlong = t;
        vFacing = abs(dot(normalize(normalMatrix*radial), normalize(-viewPoint.xyz)));
        gl_Position = projectionMatrix * viewPoint;
    }
`;

const linkFragmentShader = `
    uniform float uTime;
    uniform float uPhase;
    uniform float uGlow;
    uniform float uPending;
    varying float vAlong;
    varying float vFacing;
    void main() {
        float forward = fract(uTime*0.28 + uPhase - vAlong + 1.0);
        float backward = fract(uTime*0.28 + uPhase + vAlong + 0.5);
        float request = exp(-forward*32.0);
        float forwardLight = 1.0 - smoothstep(0.025, 0.14, min(forward, 1.0-forward));
        float backwardLight = 1.0 - smoothstep(0.025, 0.14, min(backward, 1.0-backward));
        float bidirectional = max(forwardLight, backwardLight);
        float flow = mix(bidirectional, request, uPending);
        float tips = smoothstep(0.0, 0.035, vAlong) * smoothstep(0.0, 0.035, 1.0-vAlong);
        vec3 base = mix(vec3(0.16, 0.43, 0.69), vec3(0.85, 0.28, 0.045), uPending);
        vec3 highlight = mix(vec3(0.035, 0.48, 1.0), vec3(1.0, 0.72, 0.3), uPending);
        vec3 color = mix(base, highlight, flow);
        float activeAlpha = mix(0.38 + flow*0.62, 0.05 + flow*0.31, uGlow);
        float pendingAlpha = mix(0.44 + flow*0.5, 0.06 + flow*0.14, uGlow);
        float alpha = mix(activeAlpha, pendingAlpha, uPending);
        alpha *= mix(0.45, 1.0, vFacing) * tips;
        gl_FragColor = vec4(color, alpha);
        #include <colorspace_fragment>
    }
`;

const tubeGeometry = () => new TubeGeometry(new LineCurve3(new Vector3(), new Vector3(1, 0, 0)), 64, 1, 8, false);

/** Agent 두 개를 잇는 선: 가는 심 + 번지는 빛 + 양 끝 고리, 요청 중이면 화살표가 한쪽으로 이동한다 */
function createLink(pending: boolean, phase: number) {
    const group = new Group();
    const curve = new CubicBezierCurve3();
    const uniforms = {
        uStart: { value: curve.v0 }, uControlA: { value: curve.v1 }, uControlB: { value: curve.v2 }, uEnd: { value: curve.v3 },
        uTime: { value: 0 }, uPhase: { value: phase }, uPending: { value: Number(pending) },
    };
    for (const glow of [0, 1]) {
        const mesh = new Mesh(tubeGeometry(), new ShaderMaterial({
            vertexShader: linkVertexShader,
            fragmentShader: linkFragmentShader,
            uniforms: { ...uniforms, uGlow: { value: glow }, uRadius: { value: glow ? 0.052 : 0.014 } },
            transparent: true,
            depthWrite: false,
            toneMapped: false,
        }));
        mesh.frustumCulled = false;
        mesh.renderOrder = 1;
        group.add(mesh);
    }
    const flat = { transparent: true, depthWrite: false, toneMapped: false };
    const arrow = pending ? new Mesh(new ConeGeometry(0.07, 0.2, 4).rotateX(Math.PI / 2), new MeshBasicMaterial({ color: "#f29b38", ...flat })) : null;
    if (arrow) {
        arrow.renderOrder = 2;
        group.add(arrow);
    }
    const ringMaterial = new MeshBasicMaterial({ color: pending ? "#f7bb68" : "#6ca8cf", opacity: 0.6, ...flat });
    const rings = [0, 1].map(() => new Mesh(new TorusGeometry(0.055, 0.006, 6, 24), ringMaterial));
    group.add(...rings);
    return { group, curve, uniforms, phase, arrow, rings };
}

/** DevLink 3D 팀 스페이스: 멤버 노트북 위를 AI Agent들이 돌아다니며 서로 연결된 장면 */
export function mountDevlinkEmblem(canvas: HTMLCanvasElement, onReady: (ready: boolean) => void) {
    let renderer: WebGLRenderer;
    try {
        renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
        onReady(false);
        return { dispose() {} };
    }
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new Scene();
    const disposeReflections = addStudioReflections(scene, renderer);
    scene.environmentIntensity = 0.5;
    const key = new DirectionalLight("#ffffff", 2.4);
    key.position.set(-3, 8, 5);
    const rim = new DirectionalLight("#cfe0ff", 0.9);
    rim.position.set(5, 3, -4);
    scene.add(key, rim, new HemisphereLight("#ffffff", "#dce0e6", 1.5));

    const target = new Vector3(0, 0.72, -0.1);
    const viewDirection = new Vector3(0, 0.42, 1).normalize();
    const camera = new PerspectiveCamera(26, 1, 0.1, 50);

    const screens: MeshStandardMaterial[] = [];
    for (const [x, z, yaw] of LAPTOPS) {
        const laptop = createLaptop();
        laptop.group.position.set(x, 0.245, z);
        laptop.group.rotation.y = yaw;
        screens.push(laptop.screenMaterial);
        const shadow = createShadow();
        shadow.position.set(x, 0.004, z);
        shadow.scale.setScalar(1.5);
        scene.add(laptop.group, shadow);
    }

    const agents = AGENT_HOMES.map(([x, y, z], index) => {
        const anchor = new Group();
        const shadow = createShadow();
        shadow.position.y = 0.006;
        scene.add(anchor, shadow);
        return { anchor, shadow, home: new Vector3(x, y, z), phase: index * 1.73, previous: new Vector3(x, y, z) };
    });
    const links = LINKS.map(({ from, to, pending }, index) => {
        const link = createLink(pending, (index * 0.37) % 1);
        link.group.visible = false;
        scene.add(link.group);
        return { ...link, from: agents[from].anchor.position, to: agents[to].anchor.position };
    });

    let disposed = false;
    new GLTFLoader().loadAsync(`${MODEL_BASE}/agent.glb`).then((agent) => {
        if (disposed) {
            disposeTree(agent.scene);
            return;
        }
        const template = normalize(agent.scene, AGENT_SIZE, "largest");
        agents.forEach(({ anchor }, index) => anchor.add(index === 0 ? template : template.clone(true)));
        links.forEach(({ group }) => { group.visible = true; });
        onReady(true);
        draw();
    }).catch(() => {
        if (!disposed) onReady(false);
    });

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = new Timer();
    let elapsed = 0;
    let frame = 0;
    let visible = false;
    const direction = new Vector3();
    const forward = new Vector3(0, 0, 1);

    function pose() {
        for (const { anchor, shadow, home, phase, previous } of agents) {
            // 서로 다른 주기의 흔들림을 겹쳐 중심 주변을 느리게 돌아다니게 한다
            const t = elapsed * 0.42 + phase;
            anchor.position.set(
                home.x + Math.sin(t) * 0.34 + Math.sin(t * 0.47 + phase) * 0.2,
                home.y + Math.sin(t * 1.3 + phase * 2) * 0.12,
                home.z + Math.cos(t * 0.83) * 0.3 + Math.sin(t * 0.31 + phase) * 0.16,
            );
            const heading = Math.atan2(anchor.position.x - previous.x, anchor.position.z - previous.z);
            if (anchor.position.distanceToSquared(previous) > 1e-9) {
                const turn = Math.atan2(Math.sin(heading * 0.45 - anchor.rotation.y), Math.cos(heading * 0.45 - anchor.rotation.y));
                anchor.rotation.y += turn * 0.04;
            }
            anchor.rotation.z = Math.sin(t * 1.1) * 0.06;
            previous.copy(anchor.position);
            shadow.position.x = anchor.position.x;
            shadow.position.z = anchor.position.z;
            shadow.scale.setScalar(0.95 - anchor.position.y * 0.22);
        }
        for (const { curve, uniforms, phase, arrow, rings, from, to } of links) {
            uniforms.uTime.value = elapsed;
            // 양 끝에서 위로 솟았다가 이어지는 곡선. 선마다 솟는 높이를 조금씩 달리한다
            const lift = Math.min(0.7, 0.22 + from.distanceTo(to) * 0.14) + phase * 0.16;
            curve.v1.lerpVectors(from, to, 0.28).setY(from.y + lift);
            curve.v2.lerpVectors(from, to, 0.72).setY(to.y + lift);
            curve.v0.copy(from).addScaledVector(direction.subVectors(curve.v1, from).normalize(), 0.24);
            curve.v3.copy(to).addScaledVector(direction.subVectors(curve.v2, to).normalize(), 0.24);
            if (arrow) {
                // 셰이더의 빛 머리와 같은 위치로 화살표를 옮긴다
                const progress = (elapsed * 0.28 + phase) % 1;
                curve.getPoint(progress, arrow.position);
                arrow.quaternion.setFromUnitVectors(forward, curve.getTangent(progress, direction));
                arrow.scale.setScalar(MathUtils.smoothstep(progress, 0, 0.08) * (1 - MathUtils.smoothstep(progress, 0.92, 1)));
            }
            rings.forEach((ring, index) => {
                curve.getPoint(index, ring.position);
                ring.quaternion.setFromUnitVectors(forward, curve.getTangent(index, direction));
                ring.scale.setScalar(1 + Math.sin(elapsed * 2.4 + phase * 6.28 + index) * 0.1);
            });
        }
        screens.forEach((screen, index) => { screen.emissiveIntensity = 0.5 + Math.sin(elapsed * 1.5 + index * 2.1) * 0.15; });
    }

    function draw() {
        pose();
        renderer.render(scene, camera);
    }

    let lastDraw = 0;
    function tick(now: number) {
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
        if (!frame && visible && !reducedMotion.matches && !disposed) frame = requestAnimationFrame(tick);
    }

    function resize() {
        const { clientWidth: width, clientHeight: height } = canvas;
        if (!width || !height) return;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        // 세로가 좁을 때도 전체가 들어오도록 거리 조정
        const distance = 9.4 * Math.max(1, 1.2 / camera.aspect);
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
    const onMotionChange = () => schedule();
    reducedMotion.addEventListener("change", onMotionChange);
    resize();

    return {
        dispose() {
            disposed = true;
            cancelAnimationFrame(frame);
            resizeObserver.disconnect();
            viewObserver.disconnect();
            reducedMotion.removeEventListener("change", onMotionChange);
            disposeTree(scene);
            disposeReflections();
            renderer.dispose();
        },
    };
}
