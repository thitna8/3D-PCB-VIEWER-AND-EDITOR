import * as THREE from "three";

export function createBoard(
  width: number,
  height: number,
  thickness: number
) {
  const geometry = new THREE.BoxGeometry(width, thickness, height);
  const material = new THREE.MeshStandardMaterial({
    color: "#2a2a2a",
  });

  const board = new THREE.Mesh(geometry, material);
  board.position.y = -thickness / 2;
  board.name = "BOARD";

  return board;
}

export interface BoardData {
  width: number;
  height: number;
  thickness: number;
}