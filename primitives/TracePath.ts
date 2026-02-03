import * as THREE from "three";
import { copperMaterial } from "../shaders/CopperMaterial";

export interface TraceData {
  id: string;
  type: "path";
  points: [number, number][];
  width: number;
  layer: "top" | "bottom";
}

/**
 * Creates a flat trace geometry from a path of 2D points
 * The trace is rendered as a manifold geometry on the board surface
 */
export function createTraceGeometry(
  points: [number, number][],
  width: number
): THREE.BufferGeometry {
  if (points.length < 2) {
    throw new Error("Trace must have at least 2 points");
  }

  const vertices: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  // Create segments between points
  for (let i = 0; i < points.length - 1; i++) {
    const p1 = new THREE.Vector2(points[i][0], points[i][1]);
    const p2 = new THREE.Vector2(points[i + 1][0], points[i + 1][1]);

    const dir = new THREE.Vector2().subVectors(p2, p1).normalize();
    const perp = new THREE.Vector2(-dir.y, dir.x).multiplyScalar(width / 2);

    const baseIndex = vertices.length / 3;

    // Create quad for this segment
    // Top-left
    vertices.push(p1.x + perp.x, 0, p1.y + perp.y);
    normals.push(0, 1, 0);
    uvs.push(0, 0);

    // Top-right
    vertices.push(p2.x + perp.x, 0, p2.y + perp.y);
    normals.push(0, 1, 0);
    uvs.push(1, 0);

    // Bottom-right
    vertices.push(p2.x - perp.x, 0, p2.y - perp.y);
    normals.push(0, 1, 0);
    uvs.push(1, 1);

    // Bottom-left
    vertices.push(p1.x - perp.x, 0, p1.y - perp.y);
    normals.push(0, 1, 0);
    uvs.push(0, 1);

    // Add indices for two triangles
    indices.push(
      baseIndex,
      baseIndex + 1,
      baseIndex + 2,
      baseIndex,
      baseIndex + 2,
      baseIndex + 3
    );
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(vertices, 3)
  );
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeBoundingBox();

  return geometry;
}

export function createTraceMesh(traceData: TraceData): THREE.Mesh {
  const geometry = createTraceGeometry(traceData.points, traceData.width);
  
  // Create material with polygonOffset to prevent Z-fighting
  const material = copperMaterial.clone();
  material.polygonOffset = true;
  material.polygonOffsetFactor = 1;
  material.polygonOffsetUnits = 1;
  
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = traceData.id;
  mesh.userData.traceData = traceData;
  
  const yOffset = traceData.layer === "top" ? 0.8 + 0.025 : -0.8 - 0.025;
  mesh.position.y = yOffset;

  return mesh;
}

// Helper to create default traces for demo
export function createDefaultTraces(): TraceData[] {
  return [
    {
      id: "trace_1",
      type: "path",
      points: [
        [-30, -20],
        [-20, -10],
        [-10, 0],
        [0, 10],
        [10, 20],
      ],
      width: 0.5,
      layer: "top",
    },
    {
      id: "trace_2",
      type: "path",
      points: [
        [20, -30],
        [30, -20],
        [35, -10],
      ],
      width: 0.8,
      layer: "top",
    },
    {
      id: "trace_3",
      type: "path",
      points: [
        [-40, 10],
        [-35, 15],
        [-30, 20],
      ],
      width: 0.3,
      layer: "top",
    },
  ];
}
