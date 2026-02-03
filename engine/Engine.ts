import * as THREE from "three";
import { SceneManager } from "./SceneManager";
import { RaycastManager } from "./RaycastManager";
import { TransformControlsManager } from "./TransformControlsManager";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export class Engine {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  clock = new THREE.Clock();
  sceneManager!: SceneManager;
  raycastManager!: RaycastManager;
  transformControls!: TransformControlsManager;
  orbitControls!: OrbitControls;
  canvas: HTMLCanvasElement;

  private onLayerToggle?: (layer: number, visible: boolean) => void;
  private onSelectionChange?: (object: THREE.Object3D | null) => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    console.log("Creating renderer with canvas:", canvas);
    console.log("Canvas client dimensions:", canvas.clientWidth, canvas.clientHeight);

    // Renderer
    let width: number;
    let height: number;
    try {
      this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      console.log(`Setting renderer size to ${width}x${height}`);
      this.renderer.setSize(width, height);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      console.log("Renderer created successfully");
    } catch (error) {
      console.error("Failed to create WebGL renderer:", error);
      throw error;
    }

    // Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color("#1e1e1e");
    console.log("Scene created with background:", this.scene.background.getHexString());

    // Camera
    const aspect = width / height;
    this.camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 1000);
    this.camera.position.set(0, 40, 60);
    this.camera.lookAt(0, 0, 0);
    console.log("Camera created at position:", this.camera.position);

    // Add a simple test cube first to verify rendering
    const testGeo = new THREE.BoxGeometry(10, 10, 10);
    const testMat = new THREE.MeshStandardMaterial({ color: 0x00ff00 });
    const testCube = new THREE.Mesh(testGeo, testMat);
    testCube.position.set(0, 5, 0);
    this.scene.add(testCube);
    console.log("Test cube added to verify rendering");

    // Managers - always initialize these
    this.raycastManager = new RaycastManager();

    // OrbitControls handle rotate / pan / zoom
    this.orbitControls = new OrbitControls(this.camera, this.renderer.domElement);
    this.orbitControls.enableDamping = true;
    this.orbitControls.dampingFactor = 0.1;
    this.orbitControls.enablePan = true;
    this.orbitControls.enableZoom = true;

    // Initialize scene manager
    try {
      this.sceneManager = new SceneManager(this.scene);
      console.log("SceneManager created, scene has", this.scene.children.length, "children");
    } catch (error) {
      console.error("Failed to initialize SceneManager:", error);
      // Create a minimal scene manager fallback
      const fallbackBoard = new THREE.Mesh(
        new THREE.BoxGeometry(100, 1.6, 80),
        new THREE.MeshStandardMaterial({ color: "#2a2a2a" })
      );
      this.sceneManager = {
        scene: this.scene,
        board: fallbackBoard,
        topCopper: new THREE.Group(),
        bottomCopper: new THREE.Group(),
        smdPadsTop: null,
        smdPadsBottom: null,
        traces: null,
        throughHoles: null,
        allGeometries: [],
        allMaterials: [],
        loadPrimitives: () => {},
        toggleLayer: () => {},
        getAllSelectableObjects: () => [],
        dispose: () => {},
      } as unknown as SceneManager;
    }
    
    // Initialize transform controls
    try {
      this.transformControls = new TransformControlsManager(
        this.camera,
        this.renderer
      );
      console.log("TransformControls initialized");
    } catch (tcError) {
      console.warn("TransformControls failed, continuing without it:", tcError);
      // Create a dummy transform controls manager with proper typing
      const dummyControls = {
        controls: {
          object: undefined,
          dispose: () => {},
        } as unknown as TransformControls,
        selectedObject: null,
        attach: () => {},
        detach: () => {},
        dispose: () => {},
        onTransformChange: undefined,
      };
      this.transformControls = dummyControls as unknown as TransformControlsManager;
    }

    // Setup transform controls callback
    this.transformControls.onTransformChange = (object) => {
      if (this.onSelectionChange) {
        this.onSelectionChange(object);
      }
    };

    // Event listeners
    this.setupEventListeners();

    // Handle window resize
    window.addEventListener("resize", () => this.handleResize());
  }

  private setupEventListeners() {
    // Pointer move: hover feedback only (OrbitControls handles motion)
    this.canvas.addEventListener("pointermove", (e) => {
      this.raycastManager.updateMouse(e, this.canvas);
      const selectableObjects = this.sceneManager.getAllSelectableObjects();
      const intersections = this.raycastManager.intersect(
        this.camera,
        selectableObjects
      );
      this.raycastManager.handleHover(intersections);

      // Update cursor when hovering selectable objects
      this.canvas.style.cursor =
        intersections.length > 0 ? "pointer" : "default";
    });

    // Click: select / clear selection
    this.canvas.addEventListener("click", (e: MouseEvent) => {
      // Update raycaster from this click
      this.raycastManager.updateMouse(e, this.canvas);
      const selectableObjects = this.sceneManager.getAllSelectableObjects();
      const intersections = this.raycastManager.intersect(
        this.camera,
        selectableObjects
      );

      if (intersections.length > 0) {
        const selected = intersections[0].object;
        this.raycastManager.handleClick(intersections);
        this.transformControls.attach(selected, this.scene);
        if (this.onSelectionChange) {
          this.onSelectionChange(selected);
        }
      } else {
        this.transformControls.detach();
        if (this.onSelectionChange) {
          this.onSelectionChange(null);
        }
      }
    });

    this.canvas.addEventListener("contextmenu", (e) => {
      e.preventDefault();
    });
  }

  handleResize(width?: number, height?: number) {
    const w = width ?? window.innerWidth;
    const h = height ?? window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  setLayerToggleCallback(callback: (layer: number, visible: boolean) => void) {
    this.onLayerToggle = callback;
  }

  toggleLayer(layer: number, visible: boolean) {
    this.sceneManager.toggleLayer(layer, visible);
  }

  setSelectionChangeCallback(callback: (object: THREE.Object3D | null) => void) {
    this.onSelectionChange = callback;
  }

  getSelectedObject(): THREE.Object3D | null {
    return this.transformControls.selectedObject;
  }

  render() {
    // Advance clock and update any time-based shader uniforms
    const time = this.clock.getElapsedTime();
    this.scene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        const material = child.material;
        if (
          material instanceof THREE.ShaderMaterial &&
          material.uniforms?.uTime
        ) {
          material.uniforms.uTime.value = time;
        }
      }
    });

    // Update orbit controls (smooth motion)
    this.orbitControls.update();

    // Single, stable render call
    this.renderer.render(this.scene, this.camera);
  }


  dispose() {
    // Controls & scene resources
    this.orbitControls.dispose();
    this.transformControls.dispose();
    this.sceneManager.dispose();
    this.renderer.dispose();
  }
}
