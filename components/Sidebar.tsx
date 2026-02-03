import { useState, useEffect } from "react";
import { LAYERS } from "../engine/LayerManager";
import * as THREE from "three";

interface SidebarProps {
  onLayerToggle?: (layer: number, visible: boolean) => void;
  selectedObject?: THREE.Object3D | null;
  onExport?: () => void;
  onImport?: (file: File) => void;
}

export default function Sidebar({
  onLayerToggle,
  selectedObject,
  onExport,
  onImport,
}: SidebarProps) {
  const [layers, setLayers] = useState({
    [LAYERS.BOARD]: true,
    [LAYERS.TOP_COPPER]: true,
    [LAYERS.BOTTOM_COPPER]: true,
  });

  const [selectionData, setSelectionData] = useState<{
    position: [number, number, number];
    surfaceArea: number;
    name: string;
  } | null>(null);

  // Update selection info
  useEffect(() => {
    if (!(selectedObject instanceof THREE.Mesh)) {
      // Use setTimeout to defer setState and avoid React warning
      const timeoutId = setTimeout(() => {
        setSelectionData(null);
      }, 0);
      return () => clearTimeout(timeoutId);
    }

    // Defer setState to avoid React 18 warning
    const rafId = requestAnimationFrame(() => {
      const worldPos = new THREE.Vector3();
      selectedObject.getWorldPosition(worldPos);

      let area = 0;

      // Only calculate if BufferGeometry
      if (selectedObject.geometry instanceof THREE.BufferGeometry) {
        const geometry = selectedObject.geometry;

        // Try compute area via indexed triangles
        if (geometry.index && geometry.attributes.position) {
          const pos = geometry.attributes.position;
          const idx = geometry.index;
          for (let i = 0; i < idx.count; i += 3) {
            const a = new THREE.Vector3(
              pos.getX(idx.getX(i)),
              pos.getY(idx.getX(i)),
              pos.getZ(idx.getX(i))
            );
            const b = new THREE.Vector3(
              pos.getX(idx.getX(i + 1)),
              pos.getY(idx.getX(i + 1)),
              pos.getZ(idx.getX(i + 1))
            );
            const c = new THREE.Vector3(
              pos.getX(idx.getX(i + 2)),
              pos.getY(idx.getX(i + 2)),
              pos.getZ(idx.getX(i + 2))
            );

            // Triangle area via cross product
            const ab = new THREE.Vector3().subVectors(b, a);
            const ac = new THREE.Vector3().subVectors(c, a);
            area += ab.cross(ac).length() * 0.5;
          }
        } else if (geometry.attributes.position) {
          // Non-indexed geometry
          const pos = geometry.attributes.position;
          for (let i = 0; i < pos.count; i += 3) {
            const a = new THREE.Vector3(
              pos.getX(i),
              pos.getY(i),
              pos.getZ(i)
            );
            const b = new THREE.Vector3(
              pos.getX(i + 1),
              pos.getY(i + 1),
              pos.getZ(i + 1)
            );
            const c = new THREE.Vector3(
              pos.getX(i + 2),
              pos.getY(i + 2),
              pos.getZ(i + 2)
            );

            const ab = new THREE.Vector3().subVectors(b, a);
            const ac = new THREE.Vector3().subVectors(c, a);
            area += ab.cross(ac).length() * 0.5;
          }
        }
      }

      setSelectionData({
        position: [worldPos.x, worldPos.y, worldPos.z],
        surfaceArea: area,
        name: selectedObject.name || "Unnamed",
      });
    });

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [selectedObject]);

  // Toggle layer visibility
  const handleToggle = (layer: number) => {
    const newVisible = !layers[layer];
    setLayers((prev) => ({ ...prev, [layer]: newVisible }));
    onLayerToggle?.(layer, newVisible);
  };

  // File import
  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onImport) onImport(file);
  };

  return (
    <div
      style={{
        width: "250px",
        backgroundColor: "#2a2a2a",
        color: "#fff",
        padding: "20px",
        overflowY: "auto",
        borderRight: "1px solid #444",
      }}
    >
      <h2 style={{ marginTop: 0, marginBottom: "20px" }}>3D PCB Viewer</h2>

      {/* Layers */}
      <div style={{ marginBottom: "30px" }}>
        <h3 style={{ fontSize: "14px", marginBottom: "10px", color: "#aaa" }}>
          Layers
        </h3>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {[
            { label: "Board", layer: LAYERS.BOARD },
            { label: "Top Copper", layer: LAYERS.TOP_COPPER },
            { label: "Bottom Copper", layer: LAYERS.BOTTOM_COPPER },
          ].map(({ label, layer }) => (
            <label
              key={layer}
              style={{
                display: "flex",
                alignItems: "center",
                cursor: "pointer",
                padding: "8px",
                borderRadius: "4px",
                backgroundColor: layers[layer] ? "#333" : "transparent",
              }}
            >
              <input
                type="checkbox"
                checked={layers[layer]}
                onChange={() => handleToggle(layer)}
                style={{ marginRight: "10px" }}
              />
              {label}
            </label>
          ))}
        </div>
      </div>

      {/* Selected Object Info */}
      {selectionData && (
        <div style={{ marginTop: "30px", marginBottom: "30px" }}>
          <h3 style={{ fontSize: "14px", marginBottom: "10px", color: "#aaa" }}>
            Selected Component
          </h3>
          <div
            style={{
              backgroundColor: "#333",
              padding: "12px",
              borderRadius: "4px",
              fontSize: "12px",
            }}
          >
            <p style={{ margin: "5px 0", fontWeight: "bold" }}>
              {selectionData.name}
            </p>
            <p style={{ margin: "5px 0", color: "#aaa" }}>World Position:</p>
            <p style={{ margin: "2px 0", fontFamily: "monospace" }}>
              X: {selectionData.position[0].toFixed(2)}
            </p>
            <p style={{ margin: "2px 0", fontFamily: "monospace" }}>
              Y: {selectionData.position[1].toFixed(2)}
            </p>
            <p style={{ margin: "2px 0", fontFamily: "monospace" }}>
              Z: {selectionData.position[2].toFixed(2)}
            </p>
            <p style={{ margin: "8px 0 2px 0", color: "#aaa" }}>Surface Area:</p>
            <p style={{ margin: "2px 0", fontFamily: "monospace" }}>
              {selectionData.surfaceArea.toFixed(4)} units²
            </p>
          </div>
        </div>
      )}

      {/* Import / Export */}
      <div style={{ marginTop: "30px", marginBottom: "30px" }}>
        <h3 style={{ fontSize: "14px", marginBottom: "10px", color: "#aaa" }}>
          Import/Export
        </h3>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <button
            onClick={onExport}
            style={{
              padding: "8px",
              backgroundColor: "#444",
              color: "#fff",
              border: "1px solid #666",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            Export PCB
          </button>
          <label
            style={{
              padding: "8px",
              backgroundColor: "#444",
              color: "#fff",
              border: "1px solid #666",
              borderRadius: "4px",
              cursor: "pointer",
              textAlign: "center",
            }}
          >
            Import PCB
            <input
              type="file"
              accept=".json"
              onChange={handleFileImport}
              style={{ display: "none" }}
            />
          </label>
        </div>
      </div>

      {/* Controls */}
      <div style={{ marginTop: "30px", fontSize: "12px", color: "#888" }}>
        <p style={{ margin: "5px 0" }}>Controls:</p>
        <p style={{ margin: "5px 0" }}>• Left Click + Drag: Rotate</p>
        <p style={{ margin: "5px 0" }}>• Right Click + Drag: Pan</p>
        <p style={{ margin: "5px 0" }}>• Scroll: Zoom</p>
        <p style={{ margin: "5px 0" }}>• Click: Select</p>
        <p style={{ margin: "5px 0" }}>• Drag Gizmo: Move (XZ plane)</p>
      </div>
    </div>
  );
}
