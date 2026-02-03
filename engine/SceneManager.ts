import * as THREE from "three";
import { createBoard } from "./Board";
import {
  createSMDPads,
  createDefaultSMDPads,
  type SMDPadData,
  type SMDPadMesh,
} from "../primitives/SMDPads";
import { createTraces } from "../primitives/Traces";
import type { TraceData } from "../primitives/TracePath";
import { createThroughHoles } from "../primitives/ThroughHoles";
import { LAYERS } from "./LayerManager";
import { EdgeRenderer } from "./EdgeRenderer";
import { edgeMaterial } from "../shaders/CopperMaterial";

export interface PCBData {
  board: { width: number; height: number; thickness: number };
  components: Array<SMDPadData | TraceData>;
}

export class SceneManager {
  scene: THREE.Scene;
  board: THREE.Mesh;
  topCopper: THREE.Group;
  bottomCopper: THREE.Group;
  smdPadsTop: SMDPadMesh | null = null;
  smdPadsBottom: SMDPadMesh | null = null;
  traces: THREE.Group | null = null;
  throughHoles: THREE.Group | null = null;
  allGeometries: THREE.BufferGeometry[] = [];
  allMaterials: THREE.Material[] = [];

  constructor(scene: THREE.Scene, pcbData?: PCBData) {
    this.scene = scene;
    console.log("SceneManager: Creating board and layers...");

    // Create board
    const boardData = pcbData?.board || { width: 100, height: 80, thickness: 1.6 };
    this.board = createBoard(
      boardData.width,
      boardData.height,
      boardData.thickness
    );
    this.scene.add(this.board);
    console.log("Board added to scene:", this.board);
    this.allGeometries.push(this.board.geometry as THREE.BufferGeometry);
    this.allMaterials.push(this.board.material as THREE.Material);

    // Create layer groups with Z-spacing to prevent Z-fighting
    this.topCopper = new THREE.Group();
    this.topCopper.name = "TOP_COPPER";
    this.topCopper.position.y = boardData.thickness / 2 + 0.05; // Slight offset above board
    this.scene.add(this.topCopper);

    this.bottomCopper = new THREE.Group();
    this.bottomCopper.name = "BOTTOM_COPPER";
    this.bottomCopper.position.y = -boardData.thickness / 2 - 0.05; // Slight offset below board
    this.scene.add(this.bottomCopper);

    // Add lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(50, 50, 50);
    this.scene.add(directionalLight);
    
    // Add a test cube to verify rendering works
    const testGeometry = new THREE.BoxGeometry(5, 5, 5);
    const testMaterial = new THREE.MeshStandardMaterial({ color: 0xff0000 });
    const testCube = new THREE.Mesh(testGeometry, testMaterial);
    testCube.position.set(0, 5, 0);
    testCube.name = "TEST_CUBE";
    this.scene.add(testCube);
    console.log("Test cube added at position:", testCube.position);

    // Add primitives
    this.loadPrimitives(pcbData);
  }

  loadPrimitives(pcbData?: PCBData) {
    if (pcbData) {
      // Load from data
      const topPads = pcbData.components.filter(
        (c) => c.type === "smd_rect" && c.layer === "top"
      ) as SMDPadData[];
      const bottomPads = pcbData.components.filter(
        (c) => c.type === "smd_rect" && c.layer === "bottom"
      ) as SMDPadData[];
      const traces = pcbData.components.filter(
        (c) => c.type === "path"
      ) as TraceData[];

      if (topPads.length > 0) {
        this.smdPadsTop = createSMDPads(topPads, "top");
        this.topCopper.add(this.smdPadsTop);
        this.allGeometries.push(this.smdPadsTop.geometry);
        this.allMaterials.push(this.smdPadsTop.material as THREE.Material);
      }

      if (bottomPads.length > 0) {
        this.smdPadsBottom = createSMDPads(bottomPads, "bottom");
        this.bottomCopper.add(this.smdPadsBottom);
        this.allGeometries.push(this.smdPadsBottom.geometry);
        this.allMaterials.push(this.smdPadsBottom.material as THREE.Material);
      }

      if (traces.length > 0) {
        this.traces = createTraces(traces);
        this.topCopper.add(this.traces);
        EdgeRenderer.addEdgesToGroup(this.traces);
      }
    } else {
      // Create default demo primitives
      try {
        const defaultPads = createDefaultSMDPads(20); // Reduced from 100 for testing
        this.smdPadsTop = createSMDPads(defaultPads, "top");
        this.topCopper.add(this.smdPadsTop);
        this.allGeometries.push(this.smdPadsTop.geometry);
        this.allMaterials.push(this.smdPadsTop.material as THREE.Material);
        console.log("SMD pads created:", defaultPads.length);
      } catch (error) {
        console.error("Error creating SMD pads:", error);
      }

      try {
        this.traces = createTraces();
        this.topCopper.add(this.traces);
        EdgeRenderer.addEdgesToGroup(this.traces);
        console.log("Traces created");
      } catch (error) {
        console.error("Error creating traces:", error);
      }
    }

    // Through holes
    try {
      this.throughHoles = createThroughHoles(10);
      this.scene.add(this.throughHoles);
      console.log("Through holes created");
    } catch (error) {
      console.error("Error creating through holes:", error);
    }
    
    console.log("SceneManager: All primitives loaded. Scene children:", this.scene.children.length);
  }

  toggleLayer(layer: number, visible: boolean) {
    switch (layer) {
      case LAYERS.TOP_COPPER:
        this.topCopper.visible = visible;
        break;
      case LAYERS.BOTTOM_COPPER:
        this.bottomCopper.visible = visible;
        break;
      case LAYERS.BOARD:
        this.board.visible = visible;
        break;
    }
  }

  getAllSelectableObjects(): THREE.Object3D[] {
    const objects: THREE.Object3D[] = [];
    this.topCopper.traverse((child) => {
      if (child instanceof THREE.Mesh && child.material !== edgeMaterial) {
        objects.push(child);
      }
    });
    this.bottomCopper.traverse((child) => {
      if (child instanceof THREE.Mesh && child.material !== edgeMaterial) {
        objects.push(child);
      }
    });
    return objects;
  }

  dispose() {
    // Dispose all geometries
    this.allGeometries.forEach((geo) => geo.dispose());
    this.allGeometries = [];

    // Dispose all materials
    this.allMaterials.forEach((mat) => {
      if (mat instanceof THREE.Material) {
        mat.dispose();
      }
    });
    this.allMaterials = [];

    // Clear scene
    this.scene.clear();
  }
}

