import { ExtrudeGeometry, Mesh, Path, Shape, SRGBColorSpace, type Texture } from "three";
import outlines from "./project-badge-outlines.json";
import type { ProjectLogoId } from "./project-logos";
import { createMetalFinish } from "./studio-metal";

export function createProjectBadge(id: ProjectLogoId, texture: Texture) {
    const { size: [pixelWidth, pixelHeight], edge, shapes } = outlines[id];
    const scale = 2 / Math.max(pixelWidth, pixelHeight * 1.1);
    const width = pixelWidth * scale;
    const height = pixelHeight * scale;

    function trace(path: Path, points: number[]) {
        path.moveTo(points[0] * scale - width / 2, height / 2 - points[1] * scale);
        for (let i = 2; i < points.length; i += 2) {
            path.lineTo(points[i] * scale - width / 2, height / 2 - points[i + 1] * scale);
        }
        path.closePath();
    }

    const depth = 0.06;
    const geometry = new ExtrudeGeometry(shapes.map(([outline, ...holes]) => {
        const shape = new Shape();
        trace(shape, outline);
        for (const hole of holes) {
            const path = new Path();
            trace(path, hole);
            shape.holes.push(path);
        }
        return shape;
    }), { depth, bevelSize: 0.006, bevelThickness: 0.007, bevelSegments: 2 });
    geometry.translate(0, 0, -depth / 2);

    const positions = geometry.getAttribute("position");
    const uv = geometry.getAttribute("uv");
    for (let i = 0; i < positions.count; i++) {
        uv.setXY(i, positions.getX(i) / width + 0.5, positions.getY(i) / height + 0.5);
    }

    texture.colorSpace = SRGBColorSpace;
    const face = createMetalFinish("#ffffff", 0.34);
    face.metalness = 0.45;
    face.map = texture;
    return new Mesh(geometry, [face, createMetalFinish(edge, 0.24)]);
}
