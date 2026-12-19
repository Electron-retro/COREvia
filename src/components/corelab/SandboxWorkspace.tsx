import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  ArrowDown,
  Play,
  RotateCcw,
  Trash2,
  Cable,
  MousePointer2,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  X,
  ArrowLeft,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Orbit,
  Hand,
  Magnet,
} from 'lucide-react';
import type { SandboxProject, CanvasComponent, CanvasWire, TrackId } from '@/lib/corelab-sandbox/types';
import { TRACK_COMPONENTS, compDefByType, type SandboxCompDef } from '@/lib/corelab-sandbox/component-catalog';
import { validateCircuit } from '@/lib/corelab-sandbox/validation';
import { Component3D } from './Component3D';

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

const GRID_SIZE = 20;

type PendingWire = { fromComp: string; fromPin: string } | null;

export function SandboxWorkspace({
  project,
  track,
  onBack,
  onValidated,
}: {
  project: SandboxProject;
  track: TrackId;
  onBack: () => void;
  onValidated?: (project: SandboxProject) => void;
}) {
  const [components, setComponents] = useState<CanvasComponent[]>(project.seedComponents);
  const [wires, setWires] = useState<CanvasWire[]>([]);
  const [pendingWire, setPendingWire] = useState<PendingWire>(null);
  const [tool, setTool] = useState<'select' | 'wire' | 'pan'>('wire');
  const [draggingComp, setDraggingComp] = useState<{ uid: string; offsetX: number; offsetY: number } | null>(null);
  const [draggingUid, setDraggingUid] = useState<string | null>(null);
  const [hoverUid, setHoverUid] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [rotateTick, setRotateTick] = useState(0);
  const [wireFlash, setWireFlash] = useState<string | null>(null);
  const [carouselDrag, setCarouselDrag] = useState<{ def: SandboxCompDef; x: number; y: number } | null>(null);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [validationResult, setValidationResult] = useState<{ passed: boolean; errors: { message: string; hint: string }[] } | null>(null);
  const [showErrorCard, setShowErrorCard] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [canvasError, setCanvasError] = useState(false);
  const [snapToGrid, setSnapToGrid] = useState(false);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  // 3D view state: orbit, tilt, zoom
  const [rotY, setRotY] = useState(0);
  const [rotX, setRotX] = useState(-8);
  const [zoom, setZoom] = useState(1);
  const [isOrbiting, setIsOrbiting] = useState(false);
  const orbitStartRef = useRef<{ x: number; y: number; rotY: number; rotX: number } | null>(null);
  const panStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  const canvasRef = useRef<HTMLDivElement>(null);
  const carouselPointerDownRef = useRef<{ def: SandboxCompDef; x: number; y: number } | null>(null);
  const draggingRef = useRef<typeof draggingComp>(null);
  const carouselDragRef = useRef<typeof carouselDrag>(null);
  draggingRef.current = draggingComp;
  carouselDragRef.current = carouselDrag;

  // Reset when project changes
  useEffect(() => {
    setComponents(project.seedComponents);
    setWires([]);
    setPendingWire(null);
    setValidationResult(null);
    setShowErrorCard(false);
    setShowHint(false);
    setCanvasError(false);
    setCarouselIndex(0);
    setRotY(0);
    setRotX(-8);
    setZoom(1);
    setSelectedUid(null);
  }, [project.id, project.seedComponents]);

  const compTypes = useMemo(() => {
    const types = new Set<string>();
    components.forEach((c) => types.add(c.type));
    return types;
  }, [components]);

  const carouselComponents = useMemo(() => {
    const types = TRACK_COMPONENTS[track] ?? [];
    return types.map((t) => compDefByType(t)).filter(Boolean) as SandboxCompDef[];
  }, [track]);

  const visibleCarouselComponents = useMemo(() => {
    return carouselComponents.slice(carouselIndex, carouselIndex + 4);
  }, [carouselComponents, carouselIndex]);

  // Snap to the grid only when the student turns grid snapping on
  const snap = useCallback(
    (v: number) => (snapToGrid ? Math.round(v / GRID_SIZE) * GRID_SIZE : Math.round(v)),
    [snapToGrid],
  );

  // Wheel zoom — non-passive so the page never scrolls while zooming the canvas
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setZoom((z) => Math.max(0.5, Math.min(1.8, z - e.deltaY * 0.0012)));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  // Global pointer handlers for drag-drop + orbit
  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      const pDown = carouselPointerDownRef.current;
      const pDrag = carouselDragRef.current;
      const drag = draggingRef.current;
      const orbit = orbitStartRef.current;

      if (pDown && !pDrag) {
        const dx = e.clientX - pDown.x;
        const dy = e.clientY - pDown.y;
        if (Math.hypot(dx, dy) > 5) {
          setCarouselDrag({ def: pDown.def, x: e.clientX, y: e.clientY });
        }
        return;
      }
      if (pDrag) {
        setCarouselDrag({ def: pDrag.def, x: e.clientX, y: e.clientY });
        return;
      }
      if (orbit) {
        const dx = e.clientX - orbit.x;
        const dy = e.clientY - orbit.y;
        setRotY(orbit.rotY + dx * 0.4);
        setRotX(Math.max(-60, Math.min(30, orbit.rotX + dy * 0.3)));
        return;
      }
      if (panStartRef.current) {
        const p0 = panStartRef.current;
        setPan({ x: p0.panX + (e.clientX - p0.x), y: p0.panY + (e.clientY - p0.y) });
        return;
      }
      if (drag && canvasRef.current) {
        const rect = canvasRef.current.getBoundingClientRect();
        // Pointer position in canvas units — dividing by zoom is what keeps the
        // component glued to the cursor at any zoom level
        const mx = (e.clientX - rect.left) / zoom;
        const my = (e.clientY - rect.top) / zoom;
        const def = compDefByType(components.find((c) => c.uid === drag.uid)?.type ?? '');
        const w = def?.width ?? 60;
        const h = def?.height ?? 60;
        setComponents((prev) =>
          prev.map((c) =>
            c.uid === drag.uid
              ? {
                  ...c,
                  x: snap(Math.max(0, Math.min(rect.width / zoom - w, mx - drag.offsetX))),
                  y: snap(Math.max(0, Math.min(rect.height / zoom - h, my - drag.offsetY))),
                }
              : c,
          ),
        );
      }
    };

    const handleUp = (e: PointerEvent) => {
      const pDrag = carouselDragRef.current;
      const pDown = carouselPointerDownRef.current;
      if (pDrag && canvasRef.current) {
        const rect = canvasRef.current.getBoundingClientRect();
        const mx = (e.clientX - rect.left) / zoom;
        const my = (e.clientY - rect.top) / zoom;
        if (mx >= 0 && mx <= rect.width / zoom && my >= 0 && my <= rect.height / zoom) {
          const def = pDrag.def;
          setComponents((prev) => [
            ...prev,
            {
              uid: uid(),
              type: def.type,
              x: snap(Math.max(0, mx - def.width / 2)),
              y: snap(Math.max(0, my - def.height / 2)),
            },
          ]);
        }
        setCarouselDrag(null);
      } else if (pDown && !pDrag && canvasRef.current) {
        // Tap-to-place: mobile users tap a component card, then tap the canvas —
        // here a simple tap on the card (no drag) drops it at the canvas center.
        const rect = canvasRef.current.getBoundingClientRect();
        const def = pDown.def;
        setComponents((prev) => [
          ...prev,
          {
            uid: uid(),
            type: def.type,
            x: snap(Math.max(0, rect.width / zoom / 2 - def.width / 2 + (Math.random() * 40 - 20))),
            y: snap(Math.max(0, rect.height / zoom / 2 - def.height / 2 + (Math.random() * 40 - 20))),
          },
        ]);
      }
      setDraggingComp(null);
      setDraggingUid(null);
      carouselPointerDownRef.current = null;
      orbitStartRef.current = null;
      panStartRef.current = null;
      setIsOrbiting(false);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [zoom, snap, components]);

  const handleCarouselPointerDown = useCallback((def: SandboxCompDef, e: React.PointerEvent) => {
    e.stopPropagation();
    carouselPointerDownRef.current = { def, x: e.clientX, y: e.clientY };
  }, []);

  const handleCompPointerDown = useCallback((e: React.PointerEvent, comp: CanvasComponent) => {
    e.stopPropagation();
    setSelectedUid(comp.uid);
    // Dragging works in every tool mode; wire-pin presses stop propagation,
    // so connecting wires never drags a component by accident.
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    setDraggingComp({
      uid: comp.uid,
      offsetX: (e.clientX - rect.left) / zoom - comp.x,
      offsetY: (e.clientY - rect.top) / zoom - comp.y,
    });
    setDraggingUid(comp.uid);
  }, [zoom]);

  const handleRotateSelected = useCallback(() => {
    if (!selectedUid) return;
    setRotateTick((t) => t + 1);
    setComponents((prev) =>
      prev.map((c) =>
        c.uid === selectedUid ? { ...c, rot: (((c.rot ?? 0) + 90) % 360 + 360) % 360 } : c,
      ),
    );
  }, [selectedUid]);

  const handleOrbitStart = useCallback((e: React.PointerEvent) => {
    if (e.target !== canvasRef.current) return;
    if (tool === 'pan') {
      panStartRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
      return;
    }
    orbitStartRef.current = { x: e.clientX, y: e.clientY, rotY, rotX };
    setIsOrbiting(true);
  }, [rotY, rotX, tool, pan]);

  const handlePinClick = useCallback((e: React.MouseEvent, compUid: string, pinId: string) => {
    e.stopPropagation();
    if (pendingWire) {
      if (pendingWire.fromComp === compUid && pendingWire.fromPin === pinId) {
        setPendingWire(null);
        return;
      }
      const newWire: CanvasWire = {
        uid: uid(),
        fromComp: pendingWire.fromComp,
        fromPin: pendingWire.fromPin,
        toComp: compUid,
        toPin: pinId,
      };
      setWires((prev) => [...prev, newWire]);
      setPendingWire(null);
      setWireFlash(newWire.uid);
      window.setTimeout(() => setWireFlash((w) => (w === newWire.uid ? null : w)), 900);
    } else {
      setPendingWire({ fromComp: compUid, fromPin: pinId });
    }
  }, [pendingWire]);

  const handleCanvasClick = useCallback(() => {
    if (pendingWire) setPendingWire(null);
    setSelectedUid(null);
  }, [pendingWire]);

  const handleCanvasPointerMove = useCallback((e: React.PointerEvent) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    setMousePos({ x: (e.clientX - rect.left - pan.x) / zoom, y: (e.clientY - rect.top - pan.y) / zoom });
  }, [zoom, pan]);

  const handleRemoveComp = useCallback((compUid: string) => {
    setComponents((prev) => prev.filter((c) => c.uid !== compUid));
    setWires((prev) => prev.filter((w) => w.fromComp !== compUid && w.toComp !== compUid));
    setSelectedUid((s) => (s === compUid ? null : s));
  }, []);

  const handleRemoveWire = useCallback((wireUid: string) => {
    setWires((prev) => prev.filter((w) => w.uid !== wireUid));
  }, []);

  const handleReset = useCallback(() => {
    setComponents(project.seedComponents);
    setWires([]);
    setPendingWire(null);
    setValidationResult(null);
    setShowErrorCard(false);
    setShowHint(false);
    setCanvasError(false);
    setSelectedUid(null);
  }, [project.seedComponents]);

  const handleClear = useCallback(() => {
    setComponents([]);
    setWires([]);
    setPendingWire(null);
    setValidationResult(null);
    setShowErrorCard(false);
    setShowHint(false);
    setCanvasError(false);
    setSelectedUid(null);
  }, []);

  const handleCheckOutput = useCallback(() => {
    const result = validateCircuit(project, wires, compTypes);
    setValidationResult(result);
    if (result.passed) {
      setShowErrorCard(false);
      setCanvasError(false);
      setShowHint(false);
      onValidated?.(project);
    } else {
      setShowErrorCard(true);
      setCanvasError(true);
      setShowHint(false);
    }
  }, [project, wires, compTypes, onValidated]);

  const handleZoomIn = useCallback(() => setZoom((z) => Math.min(1.8, z + 0.15)), []);
  const handleZoomOut = useCallback(() => setZoom((z) => Math.max(0.5, z - 0.15)), []);
  const handleResetView = useCallback(() => { setRotY(0); setRotX(-8); setZoom(1); setPan({ x: 0, y: 0 }); }, []);

  const canScrollUp = carouselIndex > 0;
  const canScrollDown = carouselIndex + 4 < carouselComponents.length;

  const planeTransform = `translate(${pan.x}px, ${pan.y}px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${zoom})`;

  return (
    <div className="flex flex-col gap-3">
      {/* Workspace header */}
      <div className="flex flex-col gap-3 rounded-xl border border-mist-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-navy-600 hover:bg-mist-100">
            <ArrowLeft className="h-4 w-4" /><span className="hidden sm:inline">Back</span>
          </button>
          <div>
            <h3 className="font-display text-base font-bold text-navy-900">{project.title}</h3>
            <p className="text-xs text-navy-400">{project.badge} · {project.level}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-mist-200 bg-mist-50 p-0.5">
            <button onClick={() => setTool('wire')} className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${tool === 'wire' ? 'bg-white text-navy-900 shadow-sm' : 'text-navy-500'}`}>
              <Cable className="h-3.5 w-3.5" /> Wire
            </button>
            <button onClick={() => setTool('select')} className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${tool === 'select' ? 'bg-white text-navy-900 shadow-sm' : 'text-navy-500'}`}>
              <MousePointer2 className="h-3.5 w-3.5" /> Move
            </button>
            <button onClick={() => setTool('pan')} className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${tool === 'pan' ? 'bg-white text-navy-900 shadow-sm' : 'text-navy-500'}`}>
              <Hand className="h-3.5 w-3.5" /> Pan
            </button>
          </div>
          <button
            onClick={() => setSnapToGrid((s) => !s)}
            title={snapToGrid ? 'Grid snapping on — click for free placement' : 'Free placement — click to snap to grid'}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors ${snapToGrid ? 'border-teal-300 bg-teal-50 text-teal-700' : 'border-mist-200 bg-white text-navy-500'}`}
          >
            <Magnet className="h-3.5 w-3.5" /> Snap
          </button>
          {/* View controls */}
          <div className="flex items-center gap-1 rounded-lg border border-mist-200 bg-mist-50 p-0.5">
            <button
              onClick={handleRotateSelected}
              disabled={!selectedUid}
              className="flex h-7 items-center gap-1 rounded-md px-2 text-navy-600 hover:bg-white disabled:opacity-30"
              title="Rotate selected component 90°"
            >
              <RotateCw className="h-3.5 w-3.5" />
              <span className="text-[10px] font-semibold text-navy-400">90°</span>
            </button>
            <button onClick={handleZoomIn} className="flex h-7 w-7 items-center justify-center rounded-md text-navy-600 hover:bg-white" title="Zoom in">
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <span className="text-[10px] font-semibold text-navy-400">{Math.round(zoom * 100)}%</span>
            <button onClick={handleZoomOut} className="flex h-7 w-7 items-center justify-center rounded-md text-navy-600 hover:bg-white" title="Zoom out">
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button onClick={handleResetView} className="flex h-7 w-7 items-center justify-center rounded-md text-navy-600 hover:bg-white" title="Reset view">
              <Orbit className="h-3.5 w-3.5" />
            </button>
          </div>
          <button onClick={handleReset} className="inline-flex items-center gap-1.5 rounded-lg border border-mist-200 px-3 py-2 text-xs font-medium text-navy-600 hover:bg-mist-100">
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
          <button onClick={handleClear} className="inline-flex items-center gap-1.5 rounded-lg border border-mist-200 px-3 py-2 text-xs font-medium text-navy-600 hover:bg-mist-100">
            <Trash2 className="h-3.5 w-3.5" /> Clear
          </button>
          <button onClick={handleCheckOutput} className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-teal-600 to-teal-700 px-4 py-2 text-sm font-bold text-white shadow-md transition-all hover:shadow-lg">
            <Play className="h-4 w-4" /> Check Output
          </button>
        </div>
      </div>

      {/* Split-screen layout */}
      <div className="flex flex-col gap-3 lg:flex-row">
        {/* LEFT: Component Carousel */}
        <div className="flex flex-col rounded-xl border-2 border-navy-200 bg-gradient-to-b from-navy-50 to-mist-50 lg:w-64 lg:shrink-0">
          <div className="border-b border-mist-200 px-3 py-2">
            <h4 className="text-xs font-bold uppercase tracking-wide text-navy-500">Components</h4>
          </div>
          <button onClick={() => setCarouselIndex((i) => Math.max(0, i - 2))} disabled={!canScrollUp}
            className="flex items-center justify-center py-2 text-navy-600 transition-colors hover:bg-mist-100 disabled:opacity-30" aria-label="Scroll up">
            <ArrowUp className="h-5 w-5" />
          </button>
          <div className="flex flex-1 flex-col gap-2 overflow-y-auto px-3 py-2" style={{ maxHeight: 380 }}>
            {visibleCarouselComponents.map((def) => (
              <div key={def.type} onPointerDown={(e) => handleCarouselPointerDown(def, e)}
                style={{ touchAction: 'none' }}
                className="group flex cursor-grab flex-col items-center gap-1 rounded-lg border border-mist-200 bg-white p-3 transition-all hover:border-teal-300 hover:shadow-md active:cursor-grabbing">
                <div className="component-3d-hover">
                  <Component3D def={def} size="small" spinning />
                </div>
                <span className="text-[10px] font-semibold text-navy-400">{def.category}</span>
              </div>
            ))}
          </div>
          <button onClick={() => setCarouselIndex((i) => Math.min(carouselComponents.length - 2, i + 2))} disabled={!canScrollDown}
            className="flex items-center justify-center py-2 text-navy-600 transition-colors hover:bg-mist-100 disabled:opacity-30" aria-label="Scroll down">
            <ArrowDown className="h-5 w-5" />
          </button>
        </div>

        {/* MIDDLE: 3D Canvas */}
        <div className="flex-1">
          <div
            ref={canvasRef}
            onClick={handleCanvasClick}
            onPointerDown={handleOrbitStart}
            onPointerMove={handleCanvasPointerMove}
            style={{ touchAction: 'none' }}
            className={`canvas-3d-stage relative min-h-[480px] overflow-hidden rounded-xl border-2 transition-colors duration-300 ${canvasError ? 'border-red-400 bg-red-50' : 'border-mist-200 bg-gradient-to-br from-gray-50 to-mist-100'} ${isOrbiting ? 'cursor-grabbing' : tool === 'pan' ? 'cursor-grab' : 'cursor-default'}`}
            style={{
              backgroundImage: `radial-gradient(circle at 50% 50%, rgba(255,255,255,0.5) 0%, transparent 70%), linear-gradient(rgba(16,27,53,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(16,27,53,0.04) 1px, transparent 1px)`,
              backgroundSize: `100% 100%, ${GRID_SIZE}px ${GRID_SIZE}px, ${GRID_SIZE}px ${GRID_SIZE}px`,
            }}
          >
            {/* 3D plane */}
            <div className="canvas-3d-plane absolute inset-0" style={{ transform: planeTransform }}>
              {/* Pending wire indicator */}
              {pendingWire && (
                <div className="pointer-events-none absolute left-1/2 top-3 z-30 -translate-x-1/2 rounded-full bg-teal-600 px-3 py-1 text-xs font-medium text-white shadow-md">
                  Click a pin to connect...
                </div>
              )}

                <div className="pointer-events-none absolute right-3 top-3 z-20 rounded-lg bg-white/80 px-2.5 py-1 text-[10px] font-medium text-navy-400 backdrop-blur-sm">
                  {tool === 'pan' ? 'Pan tool: drag canvas to move the view' : 'Scroll to zoom · Snap toggle in toolbar'}
                </div>

              {/* Components on canvas */}
              {components.map((comp) => {
                const def = compDefByType(comp.type);
                if (!def) return null;
                return (
                  <CanvasComponent3DView
                    key={comp.uid}
                    comp={comp}
                    def={def}
                    tool={tool}
                    isSelected={selectedUid === comp.uid}
                    isDragging={draggingUid === comp.uid}
                    isHover={hoverUid === comp.uid}
                    rotateTick={rotateTick}
                    onPointerDown={(e) => handleCompPointerDown(e, comp)}
                    onPinClick={(e, pinId) => handlePinClick(e, comp.uid, pinId)}
                    onRemove={() => handleRemoveComp(comp.uid)}
                    onHover={(h: boolean) => setHoverUid(h ? comp.uid : null)}
                    pendingPin={pendingWire?.fromComp === comp.uid ? pendingWire.fromPin : null}
                    zoom={zoom}
                  />
                );
              })}

              {/* Wires SVG overlay */}
              <svg className="pointer-events-none absolute inset-0 h-full w-full" style={{ overflow: 'visible' }}>
                {wires.map((wire) => (
                  <WireView3D
                    key={wire.uid}
                    wire={wire}
                    components={components}
                    flash={wireFlash === wire.uid}
                    onRemove={() => handleRemoveWire(wire.uid)}
                  />
                ))}
                {pendingWire && (() => {
                  const fromComp = components.find((c) => c.uid === pendingWire.fromComp);
                  const fromDef = fromComp ? compDefByType(fromComp.type) : null;
                  if (!fromComp || !fromDef) return null;
                  const port = fromDef.ports.find((p) => p.id === pendingWire.fromPin);
                  if (!port) return null;
                  const start = rotatedPortPoint(fromComp, fromDef, port);
                  const startX = start.x;
                  const startY = start.y;
                  return (
                    <path
                      d={`M ${startX} ${startY} C ${startX + 40} ${startY}, ${mousePos.x - 40} ${mousePos.y}, ${mousePos.x} ${mousePos.y}`}
                      stroke="#2563eb"
                      strokeWidth={2.5}
                      strokeDasharray="5 3"
                      fill="none"
                      strokeLinecap="round"
                      opacity={0.7}
                    />
                  );
                })()}
              </svg>

              {/* Empty state */}
              {components.length === 0 && (
                <div className="flex h-full min-h-[480px] items-center justify-center">
                  <p className="text-sm text-navy-300">Drag components from the left panel to start building</p>
                </div>
              )}
            </div>

            {/* Drag preview from carousel */}
            {carouselDrag && (
              <div className="pointer-events-none fixed z-50 opacity-70" style={{ left: carouselDrag.x - 30, top: carouselDrag.y - 20 }}>
                <Component3D def={carouselDrag.def} size="small" />
              </div>
            )}
          </div>

          {/* Error card */}
          {showErrorCard && validationResult && !validationResult.passed && (
            <div className="mt-3 rounded-xl border-2 border-red-300 bg-white p-4 shadow-lg animate-fade-up">
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-100">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-red-700">Wrong Connection Detected</p>
                  <button onClick={() => setShowHint(!showHint)} className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-teal-600 hover:text-teal-700">
                    <Lightbulb className="h-3.5 w-3.5" /> View Help Hint
                  </button>
                  {showHint && (
                    <div className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm leading-relaxed text-navy-700 animate-fade-in">
                      {validationResult.errors[0]?.hint}
                    </div>
                  )}
                </div>
                <button onClick={() => setShowErrorCard(false)} className="flex h-7 w-7 items-center justify-center rounded-lg text-navy-400 hover:bg-mist-100">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Success indicator */}
          {validationResult?.passed && (
            <div className="mt-3 flex items-center gap-2 rounded-xl border-2 border-teal-300 bg-teal-50 px-4 py-3 animate-fade-up">
              <CheckCircle2 className="h-5 w-5 text-teal-600" />
              <p className="text-sm font-semibold text-teal-700">Circuit verified successfully! All connections are correct.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** Helper to get port offset within a component */
function portSideOffset(
  side: 'left' | 'right' | 'top' | 'bottom',
  def: SandboxCompDef,
  axis: 'x' | 'y',
  allPorts: SandboxCompDef['ports'],
  port: SandboxCompDef['ports'][0],
): number {
  const sidePorts = allPorts.filter((p) => p.side === side);
  const idx = sidePorts.indexOf(port);
  if (side === 'left' || side === 'right') {
    const x = side === 'left' ? 0 : def.width;
    const y = sidePorts.length > 1 ? (def.height * (idx + 1)) / (sidePorts.length + 1) : def.height / 2;
    return axis === 'x' ? x : y;
  }
  const y = side === 'top' ? 0 : def.height;
  const x = sidePorts.length > 1 ? (def.width * (idx + 1)) / (sidePorts.length + 1) : def.width / 2;
  return axis === 'x' ? x : y;
}

/** Absolute canvas position of a port, accounting for component rotation */
function rotatedPortPoint(
  comp: CanvasComponent,
  def: SandboxCompDef,
  port: SandboxCompDef['ports'][0],
): { x: number; y: number } {
  const lx = portSideOffset(port.side, def, 'x', def.ports, port);
  const ly = portSideOffset(port.side, def, 'y', def.ports, port);
  const rot = comp.rot ?? 0;
  if (!rot) return { x: comp.x + lx, y: comp.y + ly };
  const cx = def.width / 2;
  const cy = def.height / 2;
  const rad = (rot * Math.PI) / 180;
  const dx = lx - cx;
  const dy = ly - cy;
  return {
    x: comp.x + cx + dx * Math.cos(rad) - dy * Math.sin(rad),
    y: comp.y + cy + dx * Math.sin(rad) + dy * Math.cos(rad),
  };
}

/** 3D canvas component with pins and hardware-realistic rendering */
function CanvasComponent3DView({
  comp,
  def,
  tool,
  isSelected,
  isDragging,
  isHover,
  rotateTick,
  onPointerDown,
  onPinClick,
  onRemove,
  onHover,
  pendingPin,
  zoom,
}: {
  comp: CanvasComponent;
  def: SandboxCompDef;
  tool: 'select' | 'wire';
  isSelected: boolean;
  isDragging: boolean;
  isHover: boolean;
  rotateTick: number;
  onPointerDown: (e: React.PointerEvent) => void;
  onPinClick: (e: React.MouseEvent, pinId: string) => void;
  onRemove: () => void;
  onHover: (hover: boolean) => void;
  pendingPin: string | null;
  zoom: number;
}) {
  const rot = comp.rot ?? 0;
  return (
    <div
      className={`canvas-comp-3d absolute ${isDragging ? 'dragging' : isHover ? 'hover-tilt' : ''} ${isSelected && !isDragging ? 'selected' : ''}`}
      style={{
        left: comp.x,
        top: comp.y,
        touchAction: 'none',
        transformOrigin: 'center',
        transform: `rotate(${rot}deg)`,
        transitionProperty: 'transform, box-shadow, filter',
      }}
      data-rotate-tick={rotateTick}
      onPointerDown={onPointerDown}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
    >
      {/* Component body — 3D model */}
      <div className={`relative ${tool === 'select' ? 'cursor-move' : 'cursor-default'}`} style={{ width: def.width, height: def.height }}>
        <Component3D def={def} size="large" />

        {/* Remove button */}
        <button
          onClick={(e) => { e.stopPropagation(); onRemove(); }}
          className="absolute -right-2 -top-2 z-20 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white shadow-md transition-opacity hover:bg-red-600"
          style={{ opacity: isHover || isDragging ? 1 : 0 }}
        >
          <X className="h-3 w-3" />
        </button>

        {/* Pins */}
        {def.ports.map((port) => {
          let px = 0, py = 0;
          if (port.side === 'left') { px = 0; py = def.height / 2; }
          if (port.side === 'right') { px = def.width; py = def.height / 2; }
          if (port.side === 'top') { px = def.width / 2; py = 0; }
          if (port.side === 'bottom') { px = def.width / 2; py = def.height; }

          const sidePorts = def.ports.filter((p) => p.side === port.side);
          if (sidePorts.length > 1) {
            const idx = sidePorts.indexOf(port);
            if (port.side === 'left' || port.side === 'right') {
              py = (def.height * (idx + 1)) / (sidePorts.length + 1);
            } else {
              px = (def.width * (idx + 1)) / (sidePorts.length + 1);
            }
          }

          const isActive = pendingPin === port.id;
          return (
            <button
              key={port.id}
              onClick={(e) => onPinClick(e, port.id)}
              onPointerDown={(e) => e.stopPropagation()}
              className={`pin-node-3d absolute z-10 flex h-4 w-4 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white ${isActive ? 'active' : ''}`}
              style={{ left: px, top: py }}
              title={port.label}
            >
              <span className="text-[7px] font-bold text-white">{port.label[0]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** 3D wire renderer with curved path that dynamically follows component positions */
function WireView3D({
  wire,
  components,
  flash,
  onRemove,
}: {
  wire: CanvasWire;
  components: CanvasComponent[];
  flash: boolean;
  onRemove: () => void;
}) {
  const fromComp = components.find((c) => c.uid === wire.fromComp);
  const toComp = components.find((c) => c.uid === wire.toComp);
  const fromDef = fromComp ? compDefByType(fromComp.type) : null;
  const toDef = toComp ? compDefByType(toComp.type) : null;
  if (!fromComp || !toComp || !fromDef || !toDef) return null;

  const fromPort = fromDef.ports.find((p) => p.id === wire.fromPin);
  const toPort = toDef.ports.find((p) => p.id === wire.toPin);
  if (!fromPort || !toPort) return null;

  const from = rotatedPortPoint(fromComp, fromDef, fromPort);
  const to = rotatedPortPoint(toComp, toDef, toPort);
  const fx = from.x;
  const fy = from.y;
  const tx = to.x;
  const ty = to.y;

  // Cubic bezier with control points for smooth curve
  const dx = tx - fx;
  const dy = ty - fy;
  const offset = Math.max(20, Math.abs(dx) * 0.3);
  const c1x = fx + (fromPort.side === 'left' || fromPort.side === 'right' ? (fromPort.side === 'right' ? offset : -offset) : 0);
  const c1y = fy + (fromPort.side === 'top' || fromPort.side === 'bottom' ? (fromPort.side === 'bottom' ? offset : -offset) : 0);
  const c2x = tx + (toPort.side === 'left' || toPort.side === 'right' ? (toPort.side === 'left' ? -offset : offset) : 0);
  const c2y = ty + (toPort.side === 'top' || toPort.side === 'bottom' ? (toPort.side === 'top' ? -offset : offset) : 0);

  const path = `M ${fx} ${fy} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${tx} ${ty}`;

  return (
    <g className="pointer-events-auto cursor-pointer" onClick={onRemove}>
      {/* Hit area */}
      <path d={path} stroke="transparent" strokeWidth={14} fill="none" />
      {/* Wire shadow (3D effect) */}
      <path d={path} stroke="rgba(0,0,0,0.1)" strokeWidth={5} fill="none" strokeLinecap="round" transform="translate(1, 2)" />
      {/* Wire body — gradient for 3D tube look */}
      <defs>
        <linearGradient id={`wire-grad-${wire.uid}`} x1={fx} y1={fy} x2={tx} y2={ty} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="50%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#1e40af" />
        </linearGradient>
      </defs>
      {flash && (
        <path
          d={path}
          stroke="#fbbf24"
          strokeWidth={7}
          fill="none"
          strokeLinecap="round"
          opacity={0.5}
          className="wire-flash-ring"
        />
      )}
      <path
        d={path}
        stroke={`url(#wire-grad-${wire.uid})`}
        strokeWidth={flash ? 4.5 : 3}
        fill="none"
        strokeLinecap="round"
        className={flash ? 'wire-just-connected' : 'wire-active'}
      />
      {/* Pin connection dots */}
      <circle cx={fx} cy={fy} r={3.5} fill={flash ? '#fbbf24' : '#2563eb'} stroke="white" strokeWidth={1} />
      <circle cx={tx} cy={ty} r={3.5} fill={flash ? '#fbbf24' : '#2563eb'} stroke="white" strokeWidth={1} />
    </g>
  );
}
