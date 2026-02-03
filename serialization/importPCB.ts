import type { PCBData } from "../engine/SceneManager";
import type { SMDPadData } from "../primitives/SMDPads";
import type { TraceData } from "../primitives/TracePath";

export function importPCB(jsonString: string): PCBData | null {
  try {
    const data = JSON.parse(jsonString) as PCBData;

    // Validate structure
    if (!data.board || !data.components) {
      throw new Error("Invalid PCB data structure");
    }

    // Validate board
    if (
      typeof data.board.width !== "number" ||
      typeof data.board.height !== "number" ||
      typeof data.board.thickness !== "number"
    ) {
      throw new Error("Invalid board dimensions");
    }

    // Validate components
    for (const component of data.components) {
      if (component.type === "smd_rect" || component.type === "smd_circle") {
        const pad = component as SMDPadData;
        if (
          !pad.id ||
          !pad.pos ||
          !pad.size ||
          !pad.layer ||
          pad.pos.length !== 3 ||
          pad.size.length !== 2
        ) {
          throw new Error(`Invalid SMD pad data: ${pad.id}`);
        }
      } else if (component.type === "path") {
        const trace = component as TraceData;
        if (
          !trace.id ||
          !trace.points ||
          !trace.width ||
          !trace.layer ||
          trace.points.length < 2
        ) {
          throw new Error(`Invalid trace data: ${trace.id}`);
        }
      }
    }

    return data;
  } catch (error) {
    console.error("Failed to import PCB:", error);
    return null;
  }
}
