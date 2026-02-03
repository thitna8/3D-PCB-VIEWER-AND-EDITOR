import { useRef, useState } from 'react'
import PCBViewer from '../components/PCBViewer'
import Sidebar from '../components/Sidebar'
import { Engine } from '../engine/Engine'
import { exportPCB } from '../serialization/exportPCB'
import { importPCB } from '../serialization/importPCB'
import { SceneManager } from '../engine/SceneManager'
import * as THREE from 'three'
import './App.css'

function App() {
  const engineRef = useRef<Engine | null>(null)
  const [selectedObject, setSelectedObject] = useState<THREE.Object3D | null>(null)

  const handleEngineReady = (engine: Engine) => {
    engineRef.current = engine
    engine.setSelectionChangeCallback((obj) => {
      setSelectedObject(obj)
    })
  }

  const handleLayerToggle = (layer: number, visible: boolean) => {
    engineRef.current?.toggleLayer(layer, visible)
  }

  const handleExport = () => {
    if (engineRef.current) {
      const json = exportPCB(engineRef.current.sceneManager)
      const blob = new Blob([json], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'pcb-layout.json'
      a.click()
      URL.revokeObjectURL(url)
    }
  }

  const handleImport = async (file: File) => {
    const text = await file.text()
    const pcbData = importPCB(text)
    if (pcbData && engineRef.current) {
      // Recreate scene with imported data
      engineRef.current.sceneManager.dispose()
      engineRef.current.sceneManager = new SceneManager(
        engineRef.current.scene,
        pcbData
      )
    }
  }

  return (
    <div className="app-container">
      <Sidebar
        onLayerToggle={handleLayerToggle}
        selectedObject={selectedObject}
        onExport={handleExport}
        onImport={handleImport}
      />
      <PCBViewer onEngineReady={handleEngineReady} />
      {/* Debug: Check if React is rendering */}
      <div style={{ position: 'fixed', top: 0, right: 0, padding: '10px', background: 'red', color: 'white', zIndex: 9999 }}>
        React is rendering
      </div>
    </div>
  )
}

export default App
