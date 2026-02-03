import { SceneManager } from "../engine/SceneManager";
import type { PCBData } from "../engine/SceneManager";
import type { TraceData } from "../primitives/TracePath";
import * as THREE from "three";

export function exportPCB(sceneManager: SceneManager): string {
  const data: PCBData = {
    board: {
      width: 100,
      height: 80,
      thickness: 1.6,
    },
    components: [],
  };

  // Extract board dimensions from the board mesh
  if (sceneManager.board) {
    const box = new THREE.Box3().setFromObject(sceneManager.board);
    const size = box.getSize(new THREE.Vector3());
    data.board = {
      width: size.x,
      height: size.z,
      thickness: size.y,
    };
  }

  // Extract SMD pads
  if (sceneManager.smdPadsTop && sceneManager.smdPadsTop.padData) {
    data.components.push(...sceneManager.smdPadsTop.padData);
  }

  if (sceneManager.smdPadsBottom && sceneManager.smdPadsBottom.padData) {
    data.components.push(...sceneManager.smdPadsBottom.padData);
  }

  // Extract traces
  if (sceneManager.traces) {
    sceneManager.traces.traverse((child) => {
      if (child instanceof THREE.Mesh && child.userData.traceData) {
        data.components.push(child.userData.traceData as TraceData);
      }
    });
  }

  return JSON.stringify(data, null, 2);
}
