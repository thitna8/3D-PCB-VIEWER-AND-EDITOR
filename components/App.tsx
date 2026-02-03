import { useEffect } from "react";
import * as THREE from "three";

export default function App() {
  useEffect(() => {
    console.log("THREE version:", THREE.REVISION);
  }, []);

  return <h1>Three.js is working</h1>;
}
