import * as THREE from "three";
import { edgeMaterial } from "../shaders/CopperMaterial";

/**
 * Adds edge geometry to meshes for wireframe rendering
 */
export class EdgeRenderer {
  static addEdges(mesh: THREE.Mesh): THREE.LineSegments {
    const edges = new THREE.EdgesGeometry(mesh.geometry);
    const line = new THREE.LineSegments(edges, edgeMaterial);
    line.name = `${mesh.name}_edges`;
    line.userData.parentMesh = mesh;
    
    // Sync position/rotation with parent
    line.position.copy(mesh.position);
    line.rotation.copy(mesh.rotation);
    line.scale.copy(mesh.scale);
    
    return line;
  }

  static addEdgesToGroup(group: THREE.Group): void {
    group.traverse((child) => {
      if (child instanceof THREE.Mesh && child.material !== edgeMaterial) {
        const edges = this.addEdges(child);
        group.add(edges);
      }
    });
  }

  static updateEdges(line: THREE.LineSegments, mesh: THREE.Mesh): void {
    line.position.copy(mesh.position);
    line.rotation.copy(mesh.rotation);
    line.scale.copy(mesh.scale);
  }
}
