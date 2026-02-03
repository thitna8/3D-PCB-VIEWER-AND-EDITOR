import * as THREE from "three";

// Base copper material - will be cloned for instances
const baseCopperMaterial = new THREE.ShaderMaterial({
  uniforms: {
    uHovered: { value: 0 },
    uSelected: { value: 0 },
    uTime: { value: 0 },
  },
  vertexShader: `
    varying vec3 vNormal;
    varying vec3 vPosition;
    varying vec3 vWorldPosition;
    void main() {
      vNormal = normalize(normalMatrix * normal);
      vPosition = position;
      vec4 worldPosition = modelMatrix * vec4(position, 1.0);
      vWorldPosition = worldPosition.xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform float uHovered;
    uniform float uSelected;
    uniform float uTime;
    varying vec3 vNormal;
    varying vec3 vPosition;
    varying vec3 vWorldPosition;

    // Brushed copper effect
    float brushedCopper(vec2 uv) {
      float brush = sin(uv.x * 50.0 + uTime * 0.5) * 0.5 + 0.5;
      return brush * 0.3 + 0.7;
    }

    void main() {
      vec2 uv = vWorldPosition.xz * 0.1;
      float brush = brushedCopper(uv);
      
      // Base copper color with brushed effect
      vec3 copper = vec3(0.72, 0.45, 0.2) * brush;
      
      // Add slight green tint (solder mask effect)
      copper = mix(copper, vec3(0.6, 0.7, 0.5), 0.1);
      
      // Hover effect - emissive pulse
      if (uHovered > 0.5) {
        float pulse = sin(uTime * 5.0) * 0.5 + 0.5;
        copper += vec3(0.3, 0.2, 0.1) * pulse;
      }
      
      // Selection effect - bright orange
      if (uSelected > 0.5) {
        copper = vec3(1.0, 0.6, 0.2);
      }
      
      gl_FragColor = vec4(copper, 1.0);
    }
  `,
});

// Export a function that returns a cloned material (for proper instance management)
export const copperMaterial = baseCopperMaterial.clone();

// Edge material for wireframe rendering
export const edgeMaterial = new THREE.LineBasicMaterial({
  color: 0x000000,
  linewidth: 2,
});
