import { useMemo, useState } from 'react';
import { getAllScenarios, ScenarioId } from '../utils/physicsSim';

export function PhysicsCheckView() {
  const scenarios = useMemo(() => getAllScenarios(), []);
  const [selectedId, setSelectedId] = useState<ScenarioId>('bubble-up');
  const [cursor, setCursor] = useState<number>(24);

  const scenario = scenarios.find((s) => s.id === selectedId) ?? scenarios[0];
  const maxTick = Math.max(scenario.broken.length, scenario.patched.length) - 1;
  const clampedTick = Math.min(cursor, maxTick);

  const allValues = [
    ...scenario.broken.map((p) => p.y),
    ...scenario.patched.map((p) => p.y),
    scenario.targetLine,
  ];
  const minVal = Math.min(...allValues);
  const maxVal = Math.max(...allValues);
  const pad = Math.max(0.25, (maxVal - minVal) * 0.14);
  const yMin = minVal - pad;
  const yMax = maxVal + pad;

  const width = 760;
  const height = 290;
  const left = 54;
  const right = 22;
  const top = 22;
  const bottom = 36;
  const plotW = width - left - right;
  const plotH = height - top - bottom;

  const mapX = (tick: number) => left + (tick / maxTick) * plotW;
  const mapY = (val: number) => top + ((yMax - val) / (yMax - yMin || 1)) * plotH;

  const toPolyline = (pts: { tick: number; y: number }[]) =>
    pts
      .slice(0, clampedTick + 1)
      .map((p) => `${mapX(p.tick).toFixed(1)},${mapY(p.y).toFixed(1)}`)
      .join(' ');

  const brokenNow = scenario.broken[clampedTick];
  const patchedNow = scenario.patched[clampedTick];
  const gridTicks = [0, 0.25, 0.5, 0.75, 1].map((r) => yMin + r * (yMax - yMin));

  return (
    <div className="space-y-8">
      <div className="space-y-4 pb-6 border-b border-slate-800">
        <div>
          <h1 className="font-[var(--font-display)] text-2xl lg:text-3xl font-bold text-slate-50 tracking-tight">
            Physics and traversal check
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Side-by-side tick simulation comparing <code className="text-slate-300">eab27b5</code> against the patched movement, bubble column, and door logic.
          </p>
        </div>
        <div className="flex flex-wrap gap-1 p-1 bg-slate-900 border border-slate-800 rounded-md w-fit max-w-full" role="tablist" aria-label="Select physics scenario">
          {scenarios.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={s.id === selectedId}
              onClick={() => {
                setSelectedId(s.id);
                setCursor(Math.max(s.broken.length, s.patched.length) - 1);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                s.id === selectedId ? 'bg-slate-800 text-slate-50' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {s.title}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-lg border border-slate-800 bg-[#111827] space-y-1.5">
          <p className="text-xs font-medium text-rose-400">
            Broken eab27b5 · {scenario.brokenPassed ? 'Pass' : 'Fail'}
          </p>
          <p className="text-sm text-slate-200">{scenario.brokenOutcome}</p>
          <p className="text-xs text-slate-400 font-mono tabular-nums pt-1">
            Tick {clampedTick}: {scenario.metricLabel} = {brokenNow.y.toFixed(3)} · {brokenNow.status}
          </p>
        </div>
        <div className="p-5 rounded-lg border border-slate-800 bg-[#111827] space-y-1.5">
          <p className="text-xs font-medium text-emerald-400">
            Patched · {scenario.patchedPassed ? 'Pass' : 'Fail'}
          </p>
          <p className="text-sm text-slate-200">{scenario.patchedOutcome}</p>
          <p className="text-xs text-slate-400 font-mono tabular-nums pt-1">
            Tick {clampedTick}: {scenario.metricLabel} = {patchedNow.y.toFixed(3)} · {patchedNow.status}
          </p>
        </div>
      </div>

      <div className="p-5 rounded-lg border border-slate-800 bg-[#111827] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-100">{scenario.title}</h2>
            <p className="text-xs text-slate-400">{scenario.axisLabel} across ticks (20 ticks = 1 second)</p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-rose-400 inline-block" aria-hidden="true" />
              Broken eab27b5
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-emerald-400 inline-block" aria-hidden="true" />
              Patched
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 border-t border-dashed border-sky-400 inline-block" aria-hidden="true" />
              {scenario.targetLabel}
            </span>
          </div>
        </div>

        <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-h-[340px]" role="img" aria-label={`${scenario.title} comparison chart`}>
          {gridTicks.map((v) => (
            <g key={v}>
              <line x1={left} y1={mapY(v)} x2={width - right} y2={mapY(v)} stroke="#1e293b" strokeWidth="1" />
              <text x={left - 8} y={mapY(v) + 3} textAnchor="end" fontSize="10" fill="#94a3b8" className="font-mono">
                {v.toFixed(1)}
              </text>
            </g>
          ))}
          <line
            x1={left}
            y1={mapY(scenario.targetLine)}
            x2={width - right}
            y2={mapY(scenario.targetLine)}
            stroke="#38bdf8"
            strokeWidth="1.5"
            strokeDasharray="5 5"
          />
          <polyline fill="none" stroke="#fb7185" strokeWidth="2.25" points={toPolyline(scenario.broken)} />
          <polyline fill="none" stroke="#34d399" strokeWidth="2.25" points={toPolyline(scenario.patched)} />
          <circle cx={mapX(clampedTick)} cy={mapY(brokenNow.y)} r="4" fill="#fb7185" />
          <circle cx={mapX(clampedTick)} cy={mapY(patchedNow.y)} r="4" fill="#34d399" />
          <text x={left} y={height - 10} fontSize="10" fill="#94a3b8" className="font-mono">t=0</text>
          <text x={mapX(Math.floor(maxTick / 2))} y={height - 10} textAnchor="middle" fontSize="10" fill="#94a3b8" className="font-mono">
            t={Math.floor(maxTick / 2)}
          </text>
          <text x={width - right} y={height - 10} textAnchor="end" fontSize="10" fill="#94a3b8" className="font-mono">
            t={maxTick}
          </text>
        </svg>

        <div className="flex items-center gap-4 pt-2 border-t border-slate-800">
          <label htmlFor="tick-scrubber" className="text-xs font-medium text-slate-300 whitespace-nowrap">
            Scrub tick
          </label>
          <input
            id="tick-scrubber"
            type="range"
            min={0}
            max={maxTick}
            value={clampedTick}
            onChange={(e) => setCursor(Number(e.target.value))}
            className="flex-1 accent-sky-400 cursor-pointer"
          />
          <span className="text-xs font-mono tabular-nums text-slate-200 w-16 text-right">
            {clampedTick} / {maxTick}
          </span>
        </div>
      </div>
    </div>
  );
}
