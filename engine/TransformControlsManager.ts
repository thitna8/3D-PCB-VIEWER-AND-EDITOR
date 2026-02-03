import * as THREE from "three";
import { TransformControls } from "three/examples/jsm/controls/TransformControls.js";

export class TransformControlsManager {
  controls: TransformControls;
  selectedObject: THREE.Object3D | null = null;
  onTransformChange?: (object: THREE.Object3D) => void;

  constructor(camera: THREE.Camera, renderer: THREE.WebGLRenderer) {
    try {
      this.controls = new TransformControls(camera, renderer.domElement);
      this.controls.setMode("translate");
      this.controls.setSpace("world");
    } catch (error) {
      console.error("Failed to initialize TransformControls:", error);
      throw error;
    }
    
    // Lock Y-axis movement (only XZ plane) - handled in update
    this.controls.addEventListener("dragging-changed", () => {
      // Camera controls are disabled while dragging transform controls
    });

    this.controls.addEventListener("change", () => {
      if (this.selectedObject) {
        // Lock Y position to layer height (preserve original Y)
        const originalY = this.selectedObject.userData.originalY;
        if (originalY !== undefined) {
          this.selectedObject.position.y = originalY;
        }
        
        if (this.onTransformChange) {
          this.onTransformChange(this.selectedObject);
        }
      }
    });
  }

  attach(object: THREE.Object3D, scene: THREE.Scene) {
    this.detach();
    this.selectedObject = object;
    
    // Store original Y position to lock it
    if (object.userData.originalY === undefined) {
      object.userData.originalY = object.position.y;
    }
    
    this.controls.attach(object);

    // Add controls to the scene once (TransformControls extends Object3D)
    try {
      const controlsObject = this.controls as unknown as THREE.Object3D;
      if (!scene.children.includes(controlsObject)) {
        scene.add(controlsObject);
      }
    } catch (error) {
      console.error("Failed to add TransformControls to scene:", error);
    }
  }

  detach() {
    if (this.selectedObject) {
      this.controls.detach();
      this.selectedObject = null;
    }
  }

  setMode(mode: "translate" | "rotate" | "scale") {
    this.controls.setMode(mode);
  }

  dispose() {
    this.detach();
    this.controls.dispose();
  }
}
