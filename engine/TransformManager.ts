import * as THREE from "three";

export class TransformManager {
  private controls: {
    rotate: boolean;
    pan: boolean;
    zoom: boolean;
  } = {
    rotate: false,
    pan: false,
    zoom: false,
  };

  private mouseState = {
    isDown: false,
    lastX: 0,
    lastY: 0,
  };

  private camera: THREE.PerspectiveCamera;
  private target = new THREE.Vector3(0, 0, 0);
  private distance = 60;
  private spherical = new THREE.Spherical();
  private sphericalDelta = new THREE.Spherical();

  constructor(camera: THREE.PerspectiveCamera) {
    this.camera = camera;
    this.updateSpherical();
  }

  private updateSpherical() {
    const offset = new THREE.Vector3();
    offset.copy(this.camera.position).sub(this.target);
    this.distance = offset.length();
    this.spherical.setFromVector3(offset);
  }

  private updateCamera() {
    this.spherical.theta += this.sphericalDelta.theta;
    this.spherical.phi += this.sphericalDelta.phi;
    this.spherical.phi = Math.max(0.1, Math.min(Math.PI - 0.1, this.spherical.phi));
    this.sphericalDelta.set(0, 0, 0);

    const offset = new THREE.Vector3();
    offset.setFromSpherical(this.spherical);
    offset.multiplyScalar(this.distance);

    this.camera.position.copy(this.target).add(offset);
    this.camera.lookAt(this.target);
  }

  handleMouseDown(event: MouseEvent) {
    this.mouseState.isDown = true;
    this.mouseState.lastX = event.clientX;
    this.mouseState.lastY = event.clientY;

    if (event.button === 0) {
      this.controls.rotate = true;
    } else if (event.button === 2) {
      this.controls.pan = true;
    }
  }

  handleMouseUp() {
    this.mouseState.isDown = false;
    this.controls.rotate = false;
    this.controls.pan = false;
  }

  handleMouseMove(event: MouseEvent) {
    if (!this.mouseState.isDown) return;

    const deltaX = event.clientX - this.mouseState.lastX;
    const deltaY = event.clientY - this.mouseState.lastY;

    if (this.controls.rotate) {
      const rotateSpeed = 0.5;
      this.sphericalDelta.set(
        -deltaX * rotateSpeed * 0.01,
        -deltaY * rotateSpeed * 0.01,
        0
      );
      this.updateCamera();
    } else if (this.controls.pan) {
      const panSpeed = 0.5;
      const pan = new THREE.Vector3(
        -deltaX * panSpeed * 0.01,
        deltaY * panSpeed * 0.01,
        0
      );
      pan.applyQuaternion(this.camera.quaternion);
      this.target.add(pan);
      this.updateCamera();
    }

    this.mouseState.lastX = event.clientX;
    this.mouseState.lastY = event.clientY;
  }

  handleWheel(event: WheelEvent) {
    event.preventDefault();
    const zoomSpeed = 0.1;
    const zoomDelta = event.deltaY * zoomSpeed * 0.01;
    this.distance = Math.max(10, Math.min(200, this.distance + zoomDelta));
    
    const offset = new THREE.Vector3();
    offset.setFromSpherical(this.spherical);
    offset.multiplyScalar(this.distance);
    this.camera.position.copy(this.target).add(offset);
    this.camera.lookAt(this.target);
  }
}
