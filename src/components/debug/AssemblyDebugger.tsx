import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Layers,
  Sliders,
} from 'lucide-react';
import {
  detectAssemblyCollisions,
  evaluateAllComponentPoses,
} from '../../animations/deterministicAssembly';
import {
  setDebugOverride,
  subscribeDebugOverride,
  timelineState,
  type DebugOverrideState,
} from '../../animations/scrollController';
import {
  PRODUCT_ASSEMBLY_SPECS,
  type AssemblyProductModelType,
} from '../../config/productAssemblies';
import { getViewportInfo } from '../../config/responsiveLayout';
import { useScrollUI } from '../../hooks/useScrollProgress';

const PRODUCT_OPTIONS: { id: AssemblyProductModelType; label: string }[] = [
  { id: 'packaging-box', label: 'Packaging Box' },
  { id: 'industrial-crate', label: 'Industrial Crate' },
  { id: 'wooden-pallet', label: 'Wooden Pallet' },
  { id: 'door-frame', label: 'Door Frame (Chaukhat)' },
  { id: 'window-frame', label: 'Window Frame' },
  { id: 'custom-packaging', label: 'Custom Packaging' },
];

const PRODUCT_IDS = new Set<string>(PRODUCT_OPTIONS.map((o) => o.id));
const radToDeg = (r: number) => Math.round((r * 180) / Math.PI);

export function AssemblyDebugger() {
  const scrollUI = useScrollUI();
  const [open, setOpen] = useState(false);
  const [dbg, setDbg] = useState<DebugOverrideState>({
    active: false,
    scene: 'packaging-box',
    progress: 0,
    explodedView: false,
    showBounds: false,
  });
  const [selectedCompId, setSelectedCompId] = useState<string | null>(null);

  useEffect(() => {
    return subscribeDebugOverride(setDbg);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && (e.key === 'd' || e.key === 'D')) {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const inspectedProduct: AssemblyProductModelType = dbg.active
    ? ((PRODUCT_IDS.has(dbg.scene)
        ? dbg.scene
        : 'packaging-box') as AssemblyProductModelType)
    : ((PRODUCT_IDS.has(scrollUI.activeScene)
        ? scrollUI.activeScene
        : 'packaging-box') as AssemblyProductModelType);

  const inspectedProgress = dbg.active
    ? dbg.progress
    : PRODUCT_IDS.has(scrollUI.activeScene)
      ? scrollUI.activeSceneProgress
      : 0;

  const inspectedExploded = dbg.active ? (dbg.explodedView ? 1 : 0) : 0;
  const spreadScale = useMemo(() => {
    void open;
    return dbg.active ? getViewportInfo().explodeSpreadScale : timelineState.explodeSpreadScale;
  }, [dbg.active, open]);

  const specs = PRODUCT_ASSEMBLY_SPECS[inspectedProduct];

  const poses = useMemo(
    () =>
      evaluateAllComponentPoses(
        specs,
        inspectedProgress,
        inspectedExploded,
        spreadScale
      ),
    [specs, inspectedProgress, inspectedExploded, spreadScale]
  );

  const collisions = useMemo(
    () =>
      detectAssemblyCollisions(
        specs,
        inspectedProgress,
        inspectedExploded,
        spreadScale,
        0.0025
      ),
    [specs, inspectedProgress, inspectedExploded, spreadScale]
  );

  const selectedSpec = specs.find((s) => s.id === selectedCompId) ?? specs[0];
  const selectedPose = poses.find((p) => p.id === selectedSpec.id) ?? poses[0];

  const activateWith = (patch: Partial<DebugOverrideState>) => {
    const baseScene = PRODUCT_IDS.has(dbg.scene)
      ? dbg.scene
      : inspectedProduct;
    setDebugOverride({
      active: true,
      scene: baseScene,
      ...patch,
    });
  };

  if (!open) {
    return (
      <div className="fixed bottom-4 left-4 z-50">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-full border border-[#54351f]/25 bg-white/95 px-3.5 py-2 text-[11px] font-mono-tech uppercase tracking-[0.14em] text-[#54351f] shadow-lg backdrop-blur-md hover:border-[#54351f] cursor-pointer"
          title="Open Dev Assembly Debug Mode (Alt+D)"
        >
          <Sliders className="h-3.5 w-3.5 text-[#a67c52]" />
          <span>Assembly Debug · {Math.round(inspectedProgress * 100)}%</span>
          {collisions.length > 0 ? (
            <span className="rounded-full bg-red-600 px-1.5 py-0.5 text-[9px] text-white">
              {collisions.length}
            </span>
          ) : (
            <span className="h-2 w-2 rounded-full bg-emerald-600" />
          )}
        </button>
      </div>
    );
  }

  return (
    <aside className="fixed bottom-4 left-4 z-50 w-[345px] max-w-[calc(100vw-2rem)] max-h-[82dvh] flex flex-col rounded-2xl border border-[#1a1a1a]/15 bg-white/96 shadow-[0_24px_70px_rgba(26,26,26,0.18)] backdrop-blur-xl text-[#1a1a1a]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#1a1a1a]/10 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-[#a67c52]" />
          <div>
            <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.16em] text-[#54351f]">
              DEV ASSEMBLY DEBUGGER
            </p>
            <p className="text-[10px] text-[#5a544c]">
              Live scroll: {scrollUI.activeScene} ({Math.round(scrollUI.activeSceneProgress * 100)}%)
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-lg p-1 text-[#5a544c] hover:bg-[#f8f7f4] cursor-pointer"
          aria-label="Minimize Assembly Debugger"
        >
          <ChevronDown className="h-4 w-4" />
        </button>
      </div>

      <div className="overflow-y-auto p-3.5 space-y-3 text-xs">
        {/* Manual Override & Bounding Box Toggle */}
        <div className="flex items-center justify-between gap-2 rounded-xl bg-[#f8f7f4] px-3 py-2 border border-[#1a1a1a]/8">
          <label className="flex items-center gap-2 cursor-pointer select-none font-medium text-[11px]">
            <input
              type="checkbox"
              checked={dbg.active}
              onChange={(e) =>
                setDebugOverride({
                  active: e.target.checked,
                  scene: inspectedProduct,
                  progress: inspectedProgress,
                })
              }
              className="accent-[#54351f]"
            />
            <span>Manual Control Override</span>
          </label>

          <button
            type="button"
            onClick={() => activateWith({ showBounds: !dbg.showBounds })}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-mono-tech uppercase cursor-pointer border ${
              dbg.showBounds
                ? 'bg-[#54351f] text-white border-[#54351f]'
                : 'bg-white text-[#54351f] border-[#1a1a1a]/15'
            }`}
          >
            <Box className="h-3 w-3" />
            <span>Bounds</span>
          </button>
        </div>

        {/* Product Selector */}
        <div>
          <label className="block font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#5a544c] mb-1">
            Product Assembly
          </label>
          <select
            value={inspectedProduct}
            onChange={(e) => {
              setSelectedCompId(null);
              activateWith({
                scene: e.target.value as AssemblyProductModelType,
              });
            }}
            className="w-full rounded-lg border border-[#1a1a1a]/15 bg-white px-2.5 py-1.5 text-xs font-medium text-[#1a1a1a]"
          >
            {PRODUCT_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Progress Slider 0 -> 100% */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#5a544c]">
              Assembly Progress
            </span>
            <span className="font-mono-tech text-xs font-semibold text-[#54351f]">
              {Math.round(inspectedProgress * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={Math.round(inspectedProgress * 100)}
            onChange={(e) =>
              activateWith({
                progress: Number(e.target.value) / 100,
                explodedView: false,
              })
            }
            className="w-full accent-[#54351f] cursor-pointer"
          />

          {/* Quick State Buttons */}
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => activateWith({ progress: 0, explodedView: false })}
              className="rounded-lg border border-[#1a1a1a]/14 bg-[#f8f7f4] px-2 py-1.5 text-[10px] font-medium hover:border-[#54351f] cursor-pointer"
            >
              Raw (0%)
            </button>
            <button
              type="button"
              onClick={() => activateWith({ progress: 0.15, explodedView: true })}
              className={`rounded-lg border px-2 py-1.5 text-[10px] font-medium cursor-pointer ${
                dbg.active && dbg.explodedView
                  ? 'border-[#54351f] bg-[#54351f] text-white'
                  : 'border-[#1a1a1a]/14 bg-[#f8f7f4] hover:border-[#54351f]'
              }`}
            >
              Exploded
            </button>
            <button
              type="button"
              onClick={() => activateWith({ progress: 0.96, explodedView: false })}
              className="rounded-lg border border-[#1a1a1a]/14 bg-[#f8f7f4] px-2 py-1.5 text-[10px] font-medium hover:border-[#54351f] cursor-pointer"
            >
              Assembled
            </button>
          </div>
        </div>

        {/* Collision Status Banner */}
        <div
          className={`rounded-xl border px-3 py-2 text-[11px] ${
            collisions.length === 0
              ? 'border-emerald-600/25 bg-emerald-50 text-emerald-900'
              : 'border-red-600/30 bg-red-50 text-red-900'
          }`}
        >
          <div className="flex items-center gap-1.5 font-medium">
            {collisions.length === 0 ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span>OBB Collision Check: 0 Intersections</span>
              </>
            ) : (
              <>
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-red-600" />
                <span>{collisions.length} Overlap Warning(s)</span>
              </>
            )}
          </div>
          {collisions.length > 0 && (
            <ul className="mt-1 space-y-0.5 font-mono-tech text-[10px] text-red-800">
              {collisions.slice(0, 4).map((c) => (
                <li key={`${c.idA}-${c.idB}`}>
                  {c.idA} ↔ {c.idB} ({(c.penetrationDepth * 1000).toFixed(1)}mm)
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Component Selector & Transform Inspector */}
        <div className="rounded-xl border border-[#1a1a1a]/10 bg-[#f8f7f4]/80 p-2.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#54351f]">
              <Layers className="h-3 w-3 text-[#a67c52]" />
              Component ({specs.length})
            </span>
            <span className="font-mono-tech text-[10px] text-[#5a544c]">
              [{Math.round(selectedSpec.startProgress * 100)}–{Math.round(selectedSpec.endProgress * 100)}%]
            </span>
          </div>

          <select
            value={selectedSpec.id}
            onChange={(e) => setSelectedCompId(e.target.value)}
            className="w-full rounded-lg border border-[#1a1a1a]/14 bg-white px-2 py-1 text-[11px]"
          >
            {specs.map((s) => (
              <option key={s.id} value={s.id}>
                {s.id} · {s.label}
              </option>
            ))}
          </select>

          <div className="grid grid-cols-2 gap-1.5 font-mono-tech text-[10px] text-[#3d3832]">
            <div className="rounded-lg bg-white p-1.5 border border-[#1a1a1a]/6">
              <div className="text-[9px] uppercase text-[#a67c52]">Position (m)</div>
              <div>
                x:{selectedPose.position.x.toFixed(3)} y:{selectedPose.position.y.toFixed(3)} z:{selectedPose.position.z.toFixed(3)}
              </div>
            </div>
            <div className="rounded-lg bg-white p-1.5 border border-[#1a1a1a]/6">
              <div className="text-[9px] uppercase text-[#a67c52]">Rotation (°)</div>
              <div>
                {radToDeg(selectedPose.rotationEuler.x)}° / {radToDeg(selectedPose.rotationEuler.y)}° / {radToDeg(selectedPose.rotationEuler.z)}°
              </div>
            </div>
          </div>

          {dbg.active && (
            <button
              type="button"
              onClick={() => setDebugOverride({ active: false, explodedView: false, showBounds: false })}
              className="w-full flex items-center justify-center gap-1 rounded-lg border border-[#54351f]/20 bg-white py-1 text-[10px] font-medium text-[#54351f] hover:bg-[#54351f] hover:text-white transition cursor-pointer"
            >
              <ChevronUp className="h-3 w-3" />
              <span>Exit Manual Override (Return to Scroll)</span>
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
