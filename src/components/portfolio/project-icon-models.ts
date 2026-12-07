import { Color, ExtrudeGeometry, Group, Mesh, Path, Shape, type BufferGeometry, type MeshStandardMaterial } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { StudioProjectId } from "@/data/portfolioStudio";
import { devlinkLinks } from "./devlink-mark";
import type { ProjectLogoId } from "./project-logos";
import { createMetalFinish as finish } from "./studio-metal";

export function createProjectIcon(id: Exclude<StudioProjectId, ProjectLogoId>, ink: string, tint: string) {
    const model = new Group();
    const dark = new Color(ink);
    const pale = new Color(tint);
    const edge = finish(dark);
    const body = finish(dark.clone().lerp(pale, 0.32));
    const accent = finish(dark.clone().lerp(pale, 0.65));
    const light = finish(pale.clone().lerp(new Color("#fffaf5"), 0.38));

    function mesh(geometry: BufferGeometry, material: MeshStandardMaterial, x = 0, y = 0, z = 0, owner = model) {
        const part = new Mesh(geometry, material);
        part.position.set(x, y, z);
        owner.add(part);
        return part;
    }

    function box(width: number, height: number, depth: number, radius: number, material: MeshStandardMaterial, x = 0, y = 0, z = 0, owner = model) {
        return mesh(new RoundedBoxGeometry(width, height, depth, 2, radius), material, x, y, z, owner);
    }

    function solid(shape: Shape, depth: number, material: MeshStandardMaterial, bevel = 0.045) {
        const geometry = new ExtrudeGeometry(shape, { depth, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 16 });
        return mesh(geometry.translate(0, 0, -depth / 2), material);
    }

    switch (id) {
        case "devlink": {
            const x = (pixel: number) => (pixel - 256) / 256;
            const y = (pixel: number) => (258 - pixel) / 256;
            const depth = 0.06;

            for (const { color, segments } of devlinkLinks) {
                const outline = new Shape();
                for (const segment of segments) {
                    if (segment[0] === "C") {
                        outline.bezierCurveTo(x(segment[1]), y(segment[2]), x(segment[3]), y(segment[4]), x(segment[5]), y(segment[6]));
                    } else if (segment[0] === "M") outline.moveTo(x(segment[1]), y(segment[2]));
                    else outline.lineTo(x(segment[1]), y(segment[2]));
                }
                outline.closePath();

                const geometry = new ExtrudeGeometry(outline, { depth, bevelEnabled: false, curveSegments: 24 });
                mesh(geometry.translate(0, 0, -depth / 2), finish(color, 0.26));
            }
            break;
        }
        case "gordi": {
            const shirt = new Shape();
            shirt.moveTo(-0.33, 0.69);
            shirt.quadraticCurveTo(0, 0.37, 0.33, 0.69);
            shirt.lineTo(0.91, 0.37);
            shirt.lineTo(0.69, -0.08);
            shirt.lineTo(0.48, 0.02);
            shirt.lineTo(0.48, -0.71);
            shirt.lineTo(-0.48, -0.71);
            shirt.lineTo(-0.48, 0.02);
            shirt.lineTo(-0.69, -0.08);
            shirt.lineTo(-0.91, 0.37);
            shirt.closePath();
            solid(shirt, 0.06, body, 0.012);

            const collar = new Shape();
            collar.moveTo(-0.29, 0.55);
            collar.quadraticCurveTo(0, 0.21, 0.29, 0.55);
            collar.quadraticCurveTo(0, 0.34, -0.29, 0.55);
            collar.closePath();
            solid(collar, 0.012, light, 0.004).position.z = 0.035;
            box(0.22, 0.2, 0.02, 0.008, accent, 0.24, 0.03, 0.033);
            break;
        }
        case "lumos": {
            const moon = new Shape();
            moon.moveTo(0.22, 0.76);
            moon.bezierCurveTo(-0.29, 0.97, -0.79, 0.61, -0.79, 0.02);
            moon.bezierCurveTo(-0.79, -0.62, -0.06, -1.04, 0.52, -0.56);
            moon.bezierCurveTo(0.71, -0.41, 0.77, -0.23, 0.78, -0.09);
            moon.bezierCurveTo(0.21, -0.43, -0.35, 0.27, 0.22, 0.76);
            solid(moon, 0.29, body, 0.075);
            const star = new Shape();
            for (let i = 0; i < 8; i++) {
                const angle = Math.PI / 2 + i * Math.PI / 4;
                const radius = i % 2 === 0 ? 0.27 : 0.09;
                const x = Math.cos(angle) * radius;
                const y = Math.sin(angle) * radius;
                if (i === 0) star.moveTo(x, y);
                else star.lineTo(x, y);
            }
            star.closePath();
            const sparkle = solid(star, 0.14, accent, 0.026);
            sparkle.position.set(0.48, 0.38, 0.04);
            break;
        }
        case "millivie": {
            box(1.66, 1.02, 0.32, 0.115, body, 0, -0.28);
            box(1.54, 0.18, 0.25, 0.066, edge, 0, 0.19, 0.026);
            const clap = new Group();
            clap.position.set(-0.73, 0.32, 0);
            clap.rotation.z = 0.25;
            model.add(clap);
            box(1.61, 0.23, 0.29, 0.067, edge, 0.75, 0.025, 0, clap);
            for (const x of [0.22, 0.57, 0.92, 1.27]) {
                box(0.16, 0.19, 0.061, 0.022, light, x, 0.025, 0.151, clap).rotation.z = -0.43;
            }
            const play = new Shape();
            play.moveTo(-0.15, -0.21);
            play.lineTo(-0.15, 0.22);
            play.lineTo(0.23, 0);
            play.closePath();
            solid(play, 0.07, light, 0.03).position.set(0.04, -0.30, 0.18);
            break;
        }
        case "traveldamoa": {
            box(1.62, 0.43, 0.37, 0.094, accent, 0, -0.59, -0.13).rotation.x = 0.57;
            const pin = new Shape();
            pin.moveTo(0, -0.66);
            pin.bezierCurveTo(-0.13, -0.42, -0.62, -0.13, -0.62, 0.30);
            pin.bezierCurveTo(-0.62, 1.04, 0.62, 1.04, 0.62, 0.30);
            pin.bezierCurveTo(0.62, -0.13, 0.13, -0.42, 0, -0.66);
            const hole = new Path();
            hole.absarc(0, 0.32, 0.26, 0, Math.PI * 2, false);
            pin.holes.push(hole);
            solid(pin, 0.30, body, 0.06).position.z = 0.12;
            break;
        }
    }

    return model;
}
