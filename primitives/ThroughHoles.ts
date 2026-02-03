import * as THREE from "three";

export function createThroughHoles(count: number): THREE.Group {
  const group = new THREE.Group();
  group.name = "THROUGH_HOLES";

  const holeGeometry = new THREE.CylinderGeometry(0.5, 0.5, 2, 16);
  const holeMaterial = new THREE.MeshStandardMaterial({
    color: "#1a1a1a",
    metalness: 0.3,
    roughness: 0.7,
  });

  for (let i = 0; i < count; i++) {
    const hole = new THREE.Mesh(holeGeometry, holeMaterial);
    hole.position.set(
      (Math.random() - 0.5) * 80,
      0,
      (Math.random() - 0.5) * 60
    );
    group.add(hole);
  }

  return group;
}
