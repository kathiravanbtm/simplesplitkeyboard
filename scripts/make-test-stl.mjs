import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const output = path.join(root, "data/dev/test-cube.stl");

const size = 20;
const vertices = {
  a: [0, 0, 0],
  b: [size, 0, 0],
  c: [size, size, 0],
  d: [0, size, 0],
  e: [0, 0, size],
  f: [size, 0, size],
  g: [size, size, size],
  h: [0, size, size],
};

const faces = [
  { normal: [0, 0, -1], points: ["a", "d", "c"] },
  { normal: [0, 0, -1], points: ["a", "c", "b"] },
  { normal: [0, 0, 1], points: ["e", "f", "g"] },
  { normal: [0, 0, 1], points: ["e", "g", "h"] },
  { normal: [0, -1, 0], points: ["a", "b", "f"] },
  { normal: [0, -1, 0], points: ["a", "f", "e"] },
  { normal: [0, 1, 0], points: ["d", "h", "g"] },
  { normal: [0, 1, 0], points: ["d", "g", "c"] },
  { normal: [-1, 0, 0], points: ["a", "e", "h"] },
  { normal: [-1, 0, 0], points: ["a", "h", "d"] },
  { normal: [1, 0, 0], points: ["b", "c", "g"] },
  { normal: [1, 0, 0], points: ["b", "g", "f"] },
];

const lines = ["solid generated_test_cube"];
for (const face of faces) {
  lines.push(`  facet normal ${face.normal.join(" ")}`);
  lines.push("    outer loop");
  for (const point of face.points) {
    lines.push(`      vertex ${vertices[point].join(" ")}`);
  }
  lines.push("    endloop");
  lines.push("  endfacet");
}
lines.push("endsolid generated_test_cube");
lines.push("");

fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, lines.join("\n"));
console.log(`Wrote ${path.relative(root, output)}`);
