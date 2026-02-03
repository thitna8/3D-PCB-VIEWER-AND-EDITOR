import * as THREE from "three";
import {
  createTraceMesh,
  createDefaultTraces,
  type TraceData,
} from "./TracePath";

export function createTraces(traces?: TraceData[]): THREE.Group {
  const group = new THREE.Group();
  group.name = "TRACES";

  const traceData = traces || createDefaultTraces();

  traceData.forEach((trace) => {
    const mesh = createTraceMesh(trace);
    group.add(mesh);
  });

  return group;
}
