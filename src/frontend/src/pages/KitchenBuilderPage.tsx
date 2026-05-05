import { createActor } from "@/backend";
import type {
  CreateLayoutArgs,
  KitchenLayout,
  UpdateLayoutArgs,
} from "@/backend";
import { Button } from "@/components/ui/button";
import { useActor } from "@caffeineai/core-infrastructure";
import { useParams } from "@tanstack/react-router";
import { CheckCircle, Loader2, Save } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { KitchenCanvas } from "../components/KitchenCanvas";
import { Layout } from "../components/Layout";
import {
  StationToolbar,
  type ToolbarStation,
} from "../components/StationToolbar";
import type { Station } from "../types";
import { STATION_TYPE_ICONS } from "../types";

function generateId() {
  return `s-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function stationFromToolbar(tb: ToolbarStation, x: number, y: number): Station {
  return {
    id: generateId(),
    stationLabel: tb.label,
    type: tb.type,
    x: Math.max(0, x - 80),
    y: Math.max(0, y - 50),
    width: 160,
    height: 100,
    color: tb.color,
    icon: STATION_TYPE_ICONS[tb.type],
  };
}

function toBackendStation(s: Station) {
  return {
    id: s.id,
    stationLabel: s.stationLabel,
    stationType: s.type,
    icon: STATION_TYPE_ICONS[s.type],
    x: s.x,
    y: s.y,
    width: s.width,
    height: s.height,
  };
}

function fromBackendStation(s: {
  id: string;
  stationLabel: string;
  stationType: string;
  icon: string;
  x: number;
  y: number;
  width: number;
  height: number;
}): Station {
  const type = s.stationType as Station["type"];
  return {
    id: s.id,
    stationLabel: s.stationLabel,
    type,
    x: s.x,
    y: s.y,
    width: s.width,
    height: s.height,
    color: undefined,
    icon: s.icon,
  };
}

type SaveState = "idle" | "saving" | "saved" | "error";

interface GhostState {
  station: ToolbarStation;
  x: number;
  y: number;
}

export default function KitchenBuilderPage() {
  const params = useParams({ from: "/kitchen/$restaurantId" });
  const restaurantId = BigInt(params.restaurantId);

  const { actor, isFetching } = useActor(createActor);
  const [layoutId, setLayoutId] = useState<bigint | null>(null);
  const [layoutName, setLayoutName] = useState("My Kitchen Layout");
  const [editingName, setEditingName] = useState(false);
  const [stations, setStations] = useState<Station[]>([]);
  const [bgImageUrl, setBgImageUrl] = useState<string | undefined>(undefined);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [isUploadingBg, setIsUploadingBg] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // Toolbar-drag ghost state
  const [ghost, setGhost] = useState<GhostState | null>(null);
  const toolbarDragRef = useRef<{
    station: ToolbarStation;
    pointerId: number;
  } | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  // Auto-save timer
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* ─── Load existing layout ─────────────────────── */
  useEffect(() => {
    if (!actor || isFetching || loaded) return;
    setLoaded(true);
    (async () => {
      try {
        const layouts = await actor.listLayouts(restaurantId);
        if (layouts.length > 0) {
          const l: KitchenLayout = layouts[0];
          setLayoutId(l.id);
          setLayoutName(l.name);
          setBgImageUrl(l.backgroundImageUrl ?? undefined);
          setStations(l.stations.map(fromBackendStation));
        }
      } catch (e) {
        console.error("Failed to load layout", e);
      }
    })();
  }, [actor, isFetching, loaded, restaurantId]);

  /* ─── Save to backend ───────────────────────── */
  const saveLayout = useCallback(
    async (name: string, stationsToSave: Station[], bg?: string) => {
      if (!actor) return;
      setSaveState("saving");
      try {
        const backendStations = stationsToSave.map(toBackendStation);
        if (layoutId !== null) {
          const args: UpdateLayoutArgs = {
            id: layoutId,
            name,
            stations: backendStations,
            backgroundImageUrl: bg,
          };
          await actor.updateLayout(args);
        } else {
          const args: CreateLayoutArgs = {
            restaurantId,
            name,
            stations: backendStations,
            backgroundImageUrl: bg,
          };
          const newLayout = await actor.createLayout(args);
          setLayoutId(newLayout.id);
        }
        setSaveState("saved");
        setTimeout(() => setSaveState("idle"), 2000);
      } catch (e) {
        console.error("Save failed", e);
        setSaveState("error");
        toast.error("Failed to save layout");
        setTimeout(() => setSaveState("idle"), 3000);
      }
    },
    [actor, layoutId, restaurantId],
  );

  /* ─── Auto-save on stations / name change ──────── */
  useEffect(() => {
    if (!loaded) return;
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(() => {
      saveLayout(layoutName, stations, bgImageUrl);
    }, 2000);
    return () => {
      if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    };
  }, [stations, layoutName, bgImageUrl, loaded, saveLayout]);

  /* ─── Floorplan upload ────────────────────── */
  const handleFloorplanUpload = async (file: File) => {
    setIsUploadingBg(true);
    try {
      // Convert to data URL for immediate preview; persist on save
      const reader = new FileReader();
      reader.onload = (e) => {
        const url = e.target?.result as string;
        setBgImageUrl(url);
        setIsUploadingBg(false);
        toast.success("Floorplan set as background");
      };
      reader.onerror = () => {
        setIsUploadingBg(false);
        toast.error("Failed to read image");
      };
      reader.readAsDataURL(file);
    } catch {
      setIsUploadingBg(false);
      toast.error("Upload failed");
    }
  };

  /* ─── Toolbar drag-drop onto canvas ─────────── */
  const handleToolbarPointerDown = (
    e: React.PointerEvent,
    station: ToolbarStation,
  ) => {
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    toolbarDragRef.current = { station, pointerId: e.pointerId };
    setGhost({ station, x: e.clientX, y: e.clientY });
  };

  const handleGlobalPointerMove = useCallback((e: React.PointerEvent) => {
    if (!toolbarDragRef.current) return;
    setGhost({
      station: toolbarDragRef.current.station,
      x: e.clientX,
      y: e.clientY,
    });
  }, []);

  const handleGlobalPointerUp = useCallback((e: React.PointerEvent) => {
    if (!toolbarDragRef.current) return;
    const canvas = document.getElementById("kitchen-canvas-inner");
    if (canvas) {
      const rect = canvas.getBoundingClientRect();
      const insideCanvas =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      if (insideCanvas) {
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const newStation = stationFromToolbar(
          toolbarDragRef.current.station,
          x,
          y,
        );
        setStations((prev) => [...prev, newStation]);
      }
    }
    toolbarDragRef.current = null;
    setGhost(null);
  }, []);

  const saveStateMeta = {
    idle: {
      label: "Save Layout",
      icon: <Save className="w-4 h-4" />,
      variant: "outline" as const,
    },
    saving: {
      label: "Saving…",
      icon: <Loader2 className="w-4 h-4 animate-spin" />,
      variant: "outline" as const,
    },
    saved: {
      label: "Saved",
      icon: <CheckCircle className="w-4 h-4" />,
      variant: "outline" as const,
    },
    error: {
      label: "Retry Save",
      icon: <Save className="w-4 h-4" />,
      variant: "destructive" as const,
    },
  }[saveState];

  return (
    <Layout>
      <div
        className="flex-1 flex flex-col h-[calc(100vh-56px)]"
        onPointerMove={handleGlobalPointerMove}
        onPointerUp={handleGlobalPointerUp}
      >
        {/* Toolbar bar */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-card shrink-0">
          {/* Layout name */}
          <div className="flex items-center gap-2 min-w-0">
            {editingName ? (
              <input
                className="text-sm font-display font-semibold text-foreground bg-transparent border-b border-primary outline-none px-1 min-w-0 max-w-xs"
                value={layoutName}
                onChange={(e) => setLayoutName(e.target.value)}
                onBlur={() => setEditingName(false)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === "Escape")
                    setEditingName(false);
                }}
                data-ocid="kitchen.layout_name.input"
              />
            ) : (
              <button
                type="button"
                className="text-sm font-display font-semibold text-foreground hover:text-primary transition-colors truncate max-w-xs"
                onClick={() => setEditingName(true)}
                data-ocid="kitchen.layout_name.button"
              >
                {layoutName}
              </button>
            )}
            {saveState === "saved" && (
              <span className="text-[10px] text-success font-medium">
                Auto-saved
              </span>
            )}
            {saveState === "saving" && (
              <span className="text-[10px] text-muted-foreground">Saving…</span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-muted-foreground hidden sm:inline">
              {stations.length} station{stations.length !== 1 ? "s" : ""}
            </span>
            <Button
              variant={saveStateMeta.variant}
              size="sm"
              className="gap-1.5"
              onClick={() => saveLayout(layoutName, stations, bgImageUrl)}
              disabled={saveState === "saving"}
              data-ocid="kitchen.save.button"
            >
              {saveStateMeta.icon}
              {saveStateMeta.label}
            </Button>
            {bgImageUrl && (
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground"
                onClick={() => setBgImageUrl(undefined)}
                data-ocid="kitchen.clear_bg.button"
              >
                Clear BG
              </Button>
            )}
          </div>
        </div>

        {/* Builder area */}
        <div className="flex flex-1 min-h-0 overflow-hidden">
          <StationToolbar
            onPointerDown={handleToolbarPointerDown}
            onFloorplanUpload={handleFloorplanUpload}
            isUploading={isUploadingBg}
          />

          {/* Canvas wrapper */}
          <div
            id="kitchen-canvas-inner"
            ref={canvasRef}
            className="flex-1 p-3 overflow-hidden"
            data-ocid="kitchen.canvas_wrapper"
          >
            <KitchenCanvas
              stations={stations}
              backgroundImageUrl={bgImageUrl}
              onStationsChange={setStations}
              onToolbarDrop={() => {}}
              toolbarGhost={
                ghost
                  ? (() => {
                      const canvas = document.getElementById(
                        "kitchen-canvas-inner",
                      );
                      if (!canvas) return null;
                      const rect = canvas.getBoundingClientRect();
                      return {
                        station: ghost.station,
                        x: ghost.x - rect.left,
                        y: ghost.y - rect.top,
                      };
                    })()
                  : null
              }
            />
          </div>
        </div>

        {/* Ghost cursor overlay (follows cursor globally during toolbar drag) */}
        {ghost && (
          <div
            className="fixed pointer-events-none z-50 flex flex-col items-center justify-center rounded-lg border-2 border-primary bg-primary/20 backdrop-blur-sm shadow-elevated"
            style={{
              left: ghost.x - 48,
              top: ghost.y - 40,
              width: 96,
              height: 80,
              transform: "scale(0.85)",
              opacity: 0.9,
            }}
          >
            <span className="text-2xl">{ghost.station.icon}</span>
            <span className="text-[10px] text-primary font-semibold mt-0.5">
              {ghost.station.label}
            </span>
          </div>
        )}
      </div>
    </Layout>
  );
}
