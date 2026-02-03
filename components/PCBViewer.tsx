import { useEffect, useRef } from "react";
import { Engine } from "../engine/Engine";

interface PCBViewerProps {
  onEngineReady?: (engine: Engine) => void;
}

export default function PCBViewer({ onEngineReady }: PCBViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<Engine | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      console.error("Canvas ref is null");
      return;
    }

    // Create engine once for this canvas
    const engine = new Engine(canvas);
    engineRef.current = engine;
    onEngineReady?.(engine);

    // Handle resize based on canvas size
    const handleResize = () => {
      const width = canvas.clientWidth || window.innerWidth;
      const height = canvas.clientHeight || window.innerHeight;
      engine.handleResize(width, height);
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    // Stable render loop
    let frameId: number;
    const loop = () => {
      engine.render();
      frameId = requestAnimationFrame(loop);
    };
    loop();

    // Cleanup on unmount
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", handleResize);
      engine.dispose();
      engineRef.current = null;
    };
  }, [onEngineReady]);

  return (
    <div style={{ flex: 1, minWidth: 0, position: 'relative', width: '100%', height: '100%', backgroundColor: '#000' }}>
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
        }}
      />
    </div>
  );
}
