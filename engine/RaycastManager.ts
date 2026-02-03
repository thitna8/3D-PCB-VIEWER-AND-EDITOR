import * as THREE from "three";

export class RaycastManager {
  raycaster: THREE.Raycaster;
  mouse: THREE.Vector2;
  hoveredObject: THREE.Object3D | null = null;
  selectedObject: THREE.Object3D | null = null;

  constructor() {
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
  }

  updateMouse(event: MouseEvent, canvas: HTMLCanvasElement) {
    const rect = canvas.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  intersect(
    camera: THREE.Camera,
    objects: THREE.Object3D[]
  ): THREE.Intersection[] {
    this.raycaster.setFromCamera(this.mouse, camera);
    return this.raycaster.intersectObjects(objects, true);
  }

  handleHover(intersections: THREE.Intersection[]) {
    // Reset previous hover
    if (this.hoveredObject && this.hoveredObject !== this.selectedObject) {
      this.updateMaterialHover(this.hoveredObject, false);
    }

    // Set new hover
    if (intersections.length > 0) {
      const object = intersections[0].object;
      if (object !== this.selectedObject) {
        this.hoveredObject = object;
        this.updateMaterialHover(object, true);
      } else {
        this.hoveredObject = null;
      }
    } else {
      if (this.hoveredObject) {
        this.updateMaterialHover(this.hoveredObject, false);
      }
      this.hoveredObject = null;
    }
  }

  handleClick(intersections: THREE.Intersection[]) {
    // Reset previous selection
    if (this.selectedObject) {
      this.updateMaterialSelection(this.selectedObject, false);
    }

    // Set new selection
    if (intersections.length > 0) {
      this.selectedObject = intersections[0].object;
      this.updateMaterialSelection(this.selectedObject, true);
      if (this.hoveredObject === this.selectedObject) {
        this.hoveredObject = null;
      }
    } else {
      this.selectedObject = null;
    }
  }

  setSelectedObject(object: THREE.Object3D | null) {
    if (this.selectedObject) {
      this.updateMaterialSelection(this.selectedObject, false);
    }
    this.selectedObject = object;
    if (object) {
      this.updateMaterialSelection(object, true);
    }
  }

  private updateMaterialHover(object: THREE.Object3D, hovered: boolean) {
    if (object instanceof THREE.Mesh) {
      const material = object.material;
      if (material instanceof THREE.ShaderMaterial && material.uniforms.uHovered) {
        material.uniforms.uHovered.value = hovered ? 1 : 0;
        material.needsUpdate = true;
      }
    }
  }

  private updateMaterialSelection(object: THREE.Object3D, selected: boolean) {
    if (object instanceof THREE.Mesh) {
      const material = object.material;
      if (material instanceof THREE.ShaderMaterial && material.uniforms.uSelected) {
        material.uniforms.uSelected.value = selected ? 1 : 0;
        material.needsUpdate = true;
      }
    }
  }
}
