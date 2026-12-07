import { MeshStandardMaterial, PMREMGenerator, type ColorRepresentation, type Scene, type WebGLRenderer } from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export function createMetalFinish(color: ColorRepresentation, roughness = 0.3) {
    return new MeshStandardMaterial({ color, metalness: 0.7, roughness });
}

export function addStudioReflections(scene: Scene, renderer: WebGLRenderer) {
    let reflections: ReturnType<PMREMGenerator["fromScene"]> | undefined;

    function refresh() {
        if (!renderer.extensions.has("EXT_color_buffer_float")) return;

        const room = new RoomEnvironment();
        const generator = new PMREMGenerator(renderer);
        try {
            const next = generator.fromScene(room);
            reflections?.dispose();
            reflections = next;
            scene.environment = next.texture;
            scene.environmentIntensity = 0.65;
        } finally {
            generator.dispose();
            room.dispose();
        }
    }

    refresh();
    renderer.domElement.addEventListener("webglcontextrestored", refresh);
    return () => {
        renderer.domElement.removeEventListener("webglcontextrestored", refresh);
        scene.environment = null;
        reflections?.dispose();
    };
}
