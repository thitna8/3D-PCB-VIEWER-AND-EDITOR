import * as THREE from "three";
import { copperMaterial } from "../shaders/CopperMaterial";

export interface SMDPadData {
  id: string;
  type: "smd_rect" | "smd_circle";
  pos: [number, number, number];
  size: [number, number];
  layer: "top" | "bottom";
}

// Extended InstancedMesh with padData
export interface SMDPadMesh extends THREE.InstancedMesh {
  padData: SMDPadData[];
}

export function createSMDPads(
  pads: SMDPadData[],
  layer: "top" | "bottom"
): SMDPadMesh {
  const geometry = new THREE.BoxGeometry(2, 0.05, 4);
  
  // Create material with polygonOffset to prevent Z-fighting
  const material = copperMaterial.clone();
  material.polygonOffset = true;
  material.polygonOffsetFactor = 1;
  material.polygonOffsetUnits = 1;
  
  const mesh = new THREE.InstancedMesh(geometry, material, pads.length);
  mesh.name = `SMD_PADS_${layer.toUpperCase()}`;
  
  // Store pad data for later reference - cast to SMDPadMesh
  const padMesh = mesh as unknown as SMDPadMesh;
  padMesh.padData = pads;

  const matrix = new THREE.Matrix4();
  const yOffset = layer === "top" ? 0.8 + 0.025 : -0.8 - 0.025;

  pads.forEach((pad, i) => {
    const [width, height] = pad.size;
    matrix.makeScale(width / 2, 1, height / 4);
    matrix.setPosition(pad.pos[0], yOffset, pad.pos[2]);
    padMesh.setMatrixAt(i, matrix);
  });

  return padMesh;
}

// Helper to create default pads for demo
export function createDefaultSMDPads(count: number): SMDPadData[] {
  const pads: SMDPadData[] = [];
  for (let i = 0; i < count; i++) {
    pads.push({
      id: `pad_${i + 1}`,
      type: "smd_rect",
      pos: [
        (Math.random() - 0.5) * 80,
        0,
        (Math.random() - 0.5) * 60,
      ],
      size: [2, 4],
      layer: "top",
    });
  }
  return pads;
}
