const products = ["유리컵", "머그컵", "접시", "보온병", "주전자", "찻잔"];

export const racks = ["A", "B", "C"];
export const columns = 6;
export const tiers = 2;

export const boxes = racks.flatMap((rack, row) =>
  Array.from({ length: columns * tiers }, (_, slot) => {
    const index = row * columns * tiers + slot;
    return {
      id: `P-${101 + index}`,
      name: products[(index + row) % products.length],
      ready: index % 3 !== 0,
      rack,
      row,
      column: slot % columns,
      tier: tiers - 1 - Math.floor(slot / columns),
    };
  }),
);

export type Box = (typeof boxes)[number];

const readyBoxes = boxes.filter((box) => box.ready);

export function getInventory(readyOnly: boolean, selectedId: string) {
  const visible = readyOnly ? readyBoxes : boxes;
  const index = visible.findIndex((box) => box.id === selectedId);
  return { visible, index, selected: index < 0 ? undefined : visible[index] };
}
