import * as THREE from "three";
import { boxes, columns, racks, tiers, type Box } from "./warehouse-data";

const spacing = 1.1;
const level = 1.05;
const rackZ = (row: number) => (1 - row) * 3;
const position = (box: Box) => new THREE.Vector3(
  (box.column - (columns - 1) / 2) * spacing, .58 + box.tier * level, rackZ(box.row),
);

// One texture for the whole carton. The upper half is the lid, the lower half is the label.
function cartonSurface() {
  const atlas = document.createElement("canvas");
  atlas.width = 256;
  atlas.height = 512;
  const ctx = atlas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 256, 512);
  ctx.fillStyle = "#d1cbdc";
  ctx.fillRect(104, 0, 48, 329);
  ctx.fillStyle = "#ada6bd";
  ctx.fillRect(127, 0, 2, 256);
  ctx.strokeStyle = "#c6c1cf";
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 258, 252, 252);
  ctx.strokeRect(2, 2, 252, 252);
  ctx.strokeRect(23, 396, 91, 78);
  ctx.fillStyle = "#696575";
  ctx.fillRect(33, 406, 49, 7);
  for (let i = 0; i < 13; i++) ctx.fillRect(33 + i * 5.5, 422, i % 3 === 0 ? 4 : 2, 37);
  const texture = new THREE.CanvasTexture(atlas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const geometry = new THREE.BoxGeometry(.97, .76, .87);
  const { uv } = geometry.attributes;
  for (let i = 0; i < uv.count; i++) {
    const lid = Math.abs(geometry.attributes.normal.getY(i)) === 1;
    uv.setY(i, uv.getY(i) / 2 + (lid ? .5 : 0));
  }
  return { geometry, texture };
}

function buildShelves() {
  const parts: { matrix: THREE.Matrix4; color: THREE.Color }[] = [];
  function add(x: number, y: number, z: number, width: number, height: number, depth: number, color: string) {
    const matrix = new THREE.Matrix4().makeScale(width, height, depth).setPosition(x, y, z);
    parts.push({ matrix, color: new THREE.Color(color) });
  }

  const width = columns * spacing + .2;
  add(0, -.075, 0, width + 1, .14, 8.2, "#d7d4e1");
  for (const gap of [-1.5, 1.5]) {
    for (let i = -5; i <= 5; i++) add(i * .65, .005, gap, .35, .012, .045, "#ffffff");
  }
  racks.forEach((_, row) => {
    const z = rackZ(row);
    for (let i = 0; i < tiers; i++) {
      add(0, .135 + level * i, z, width, .12, 1.1, "#89849e");
      for (const side of [-1, 1]) {
        add(0, .15 + level * i, z + side * .56, width, .05, .025, "#c5c1d3");
      }
    }
    for (const x of [-width / 2, 0, width / 2]) {
      for (const side of [-1, 1]) {
        add(x, 1.04, z + side * .51, .076, 2.08, .08, "#534e67");
      }
    }
  });
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(), new THREE.MeshLambertMaterial(), parts.length);
  parts.forEach(({ matrix, color }, index) => {
    mesh.setMatrixAt(index, matrix);
    mesh.setColorAt(index, color);
  });
  return mesh;
}

export type View = {
  visible: Box[];
  selectedId: string;
  instanced: boolean;
  angle: number;
  zoom: number;
};

export function createWarehouse(canvas: HTMLCanvasElement) {
  const { geometry, texture } = cartonSurface();
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 60);
  const light = new THREE.DirectionalLight(0xffffff, 2.25);
  light.position.set(-4, 8, 5);
  const shelves = buildShelves();
  scene.add(shelves, light, new THREE.HemisphereLight(0xffffff, 0xc5bfdc, 1.85));

  const normal = new THREE.MeshLambertMaterial({ map: texture });
  const highlight = new THREE.MeshLambertMaterial({ map: texture, color: "#9865ec" });
  const batch = new THREE.InstancedMesh(geometry, normal, boxes.length);
  const individual = boxes.map(() => new THREE.Mesh(geometry, normal));
  scene.add(batch, ...individual);
  const ray = new THREE.Raycaster();
  let last: View | undefined;

  function draw(view: View) {
    const { visible, selectedId, instanced, angle, zoom } = view;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const size = renderer.getSize(new THREE.Vector2());
    if (width !== size.x || height !== size.y) renderer.setSize(width, height, false);

    // Keep both paths allocated so a mode change alone never rebuilds the scene.
    if (last?.visible !== visible) {
      batch.count = visible.length;
      visible.forEach((box, i) => {
        const point = position(box);
        individual[i].position.copy(point);
        batch.setMatrixAt(i, new THREE.Matrix4().makeTranslation(point));
      });
      batch.instanceMatrix.needsUpdate = true;
      batch.computeBoundingSphere();
    }
    if (last?.visible !== visible || last.selectedId !== selectedId) {
      visible.forEach((box, i) => {
        const material = box.id === selectedId ? highlight : normal;
        individual[i].material = material;
        batch.setColorAt(i, material.color);
      });
      if (batch.instanceColor) batch.instanceColor.needsUpdate = true;
    }
    batch.visible = instanced;
    individual.forEach((mesh, i) => { mesh.visible = !instanced && i < visible.length; });
    last = view;

    const yaw = THREE.MathUtils.degToRad(angle);
    camera.position.set(13 * Math.sin(yaw), 10, 13 * Math.cos(yaw));
    camera.lookAt(0, .95, 0);
    const unit = Math.min(width / 11.8, height / 8.9) * zoom / 100;
    camera.right = width / (2 * unit);
    camera.left = -camera.right;
    camera.top = height / (2 * unit);
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    return renderer.info.render.calls;
  }

  function pick(x: number, y: number) {
    if (!last) return;
    const rect = canvas.getBoundingClientRect();
    const point = new THREE.Vector2(
      2 * (x - rect.left) / rect.width - 1,
      1 - 2 * (y - rect.top) / rect.height,
    );
    ray.setFromCamera(point, camera);
    const targets = last.instanced ? [batch] : individual.slice(0, last.visible.length);
    const [hit] = ray.intersectObjects<THREE.Mesh>([shelves, ...targets], false);
    if (!hit || hit.object === shelves) return;
    const index = hit.instanceId ?? individual.findIndex((mesh) => mesh === hit.object);
    return last.visible[index]?.id;
  }

  function dispose() {
    batch.dispose();
    shelves.dispose();
    shelves.geometry.dispose();
    shelves.material.dispose();
    geometry.dispose();
    texture.dispose();
    normal.dispose();
    highlight.dispose();
    renderer.dispose();
  }

  return { draw, pick, dispose };
}
