type Segment = readonly ["M" | "L", number, number] | readonly ["C", number, number, number, number, number, number];

const darkLink: readonly Segment[] = [
    ["M", 169, 185],
    ["C", 179, 121, 233, 73, 298, 73],
    ["L", 380, 73],
    ["C", 453, 73, 512, 132, 512, 205],
    ["C", 512, 278, 453, 337, 380, 337],
    ["L", 221, 337],
    ["C", 201, 337, 184, 321, 184, 301],
    ["C", 184, 281, 201, 264, 221, 264],
    ["L", 380, 264],
    ["C", 417, 264, 446, 236, 446, 201],
    ["C", 446, 165, 418, 137, 383, 137],
    ["L", 301, 137],
    ["C", 270, 137, 245, 157, 237, 185],
];

const blueLink: readonly Segment[] = [
    ["M", 339, 337],
    ["C", 328, 397, 275, 443, 210, 443],
    ["L", 129, 443],
    ["C", 58, 443, 0, 386, 0, 314],
    ["C", 0, 243, 57, 185, 129, 185],
    ["L", 297, 185],
    ["C", 317, 185, 332, 200, 332, 220],
    ["C", 332, 240, 317, 255, 297, 255],
    ["L", 131, 255],
    ["C", 95, 255, 66, 282, 66, 317],
    ["C", 66, 351, 94, 378, 129, 378],
    ["L", 211, 378],
    ["C", 238, 378, 260, 360, 268, 337],
];

export const devlinkLinks = [
    { color: "#2e3b49", segments: darkLink },
    { color: "#bed8f8", segments: blueLink },
] as const;

export function devlinkPath(segments: readonly Segment[]) {
    return `${segments.map((segment) => segment.join(" ")).join(" ")} Z`;
}
