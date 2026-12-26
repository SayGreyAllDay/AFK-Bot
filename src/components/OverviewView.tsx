import { useState } from 'react';
import { Check, Copy, ArrowRight } from 'lucide-react';
import { BUG_FINDINGS, FILE_SUMMARIES, REPO_META } from '../data/workbenchData';

interface OverviewViewProps {
  onNavigate: (tab: 'overview' | 'physics' | 'patch' | 'api') => void;
  onDownloadPatch: () => void;
}

const APPLY_CMD = `git clone https://github.com/SayGreyAllDay/MCafk-bot-android.git
cd MCafk-bot-android
git apply mcafk-play-and-mod-api-v2.patch
desktop/run.sh movement
git add -A && git commit -m "Fix water/bubble elevators, iron doors, steering lock, and Mod API v2"
git push`;

export function OverviewView({ onNavigate, onDownloadPatch }: OverviewViewProps) {
  const [areaFilter, setAreaFilter] = useState<string>('All');
  const [copiedCmd, setCopiedCmd] = useState(false);

  const areas = ['All', 'Water & Bubbles', 'Iron Doors & Stairs', 'Steering Lock', 'Mod API & Docs'];
  const visible = areaFilter === 'All' ? BUG_FINDINGS : BUG_FINDINGS.filter((b) => b.area === areaFilter);

  const copyCommand = async () => {
    try {
      await navigator.clipboard.writeText(APPLY_CMD);
      setCopiedCmd(true);
      setTimeout(() => setCopiedCmd(false), 1800);
    } catch {
      setCopiedCmd(false);
    }
  };

  return (
    <div className="space-y-10">
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-slate-800">
        <div className="max-w-3xl space-y-3">
          <p className="text-sm text-sky-400 font-medium">
            {REPO_META.repo} · base commit {REPO_META.baseCommit}
          </p>
          <h1 className="font-[var(--font-display)] text-3xl lg:text-4xl font-bold tracking-tight text-slate-50 leading-tight [text-wrap:balance]">
            Root-cause fixes for water elevators, iron doors, and Mod API v2
          </h1>
          <p className="text-base text-slate-300 leading-relaxed max-w-2xl">
            Inspected the live Android source at <code className="text-slate-100">{REPO_META.baseCommit}</code> (after PRs #2, #3, and #4).
            Every reported failure traces directly to exact lines in Java — including why open iron doors remained blocked, why Play controls got locked, why bubble elevators stalled below the ledge, and why the in-app mod instructions never changed.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onDownloadPatch}
            className="px-5 py-2.5 text-sm font-semibold text-slate-950 bg-sky-400 rounded-md hover:bg-sky-300 transition-colors cursor-pointer whitespace-nowrap"
          >
            Download verified .patch
          </button>
          <button
            type="button"
            onClick={() => onNavigate('physics')}
            className="px-4 py-2.5 text-sm font-medium text-slate-200 border border-slate-700 rounded-md hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-2"
          >
            Compare physics
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-slate-800 border border-slate-800 rounded-lg overflow-hidden">
        <div className="bg-[#111827] p-5">
          <p className="text-xs text-slate-400">Root causes fixed</p>
          <p className="mt-1.5 text-2xl font-semibold text-slate-50 font-mono tabular-nums">{BUG_FINDINGS.length}</p>
        </div>
        <div className="bg-[#111827] p-5">
          <p className="text-xs text-slate-400">Files patched</p>
          <p className="mt-1.5 text-2xl font-semibold text-slate-50 font-mono tabular-nums">{REPO_META.filesChanged}</p>
        </div>
        <div className="bg-[#111827] p-5">
          <p className="text-xs text-slate-400">Diff lines added / removed</p>
          <p className="mt-1.5 text-2xl font-semibold font-mono tabular-nums">
            <span className="text-emerald-400">+{REPO_META.totalAdded}</span>
            <span className="text-slate-500 mx-1.5">/</span>
            <span className="text-rose-400">-{REPO_META.totalRemoved}</span>
          </p>
        </div>
        <div className="bg-[#111827] p-5">
          <p className="text-xs text-slate-400">Patch check against main</p>
          <p className="mt-1.5 text-2xl font-semibold text-emerald-400 font-mono">Clean</p>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="font-[var(--font-display)] text-xl font-semibold text-slate-50">
            Verified bugs and fixes
          </h2>
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-md" role="tablist" aria-label="Filter bugs by area">
            {areas.map((area) => (
              <button
                key={area}
                type="button"
                role="tab"
                aria-selected={areaFilter === area}
                onClick={() => setAreaFilter(area)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  areaFilter === area
                    ? 'bg-slate-800 text-slate-50'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {area}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-800 border border-slate-800 rounded-lg bg-[#111827] overflow-hidden">
          {visible.map((bug) => (
            <article key={bug.id} className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-4 space-y-1">
                <p className="text-xs text-slate-400">
                  {bug.area} <span aria-hidden="true">·</span> <code className="text-slate-300">{bug.file}:{bug.lines}</code>
                </p>
                <h3 className="text-base font-semibold text-slate-50">{bug.title}</h3>
              </div>
              <div className="lg:col-span-4">
                <p className="text-xs text-rose-400 mb-1 font-medium">Cause on {REPO_META.baseCommit}</p>
                <p className="text-sm text-slate-300 leading-relaxed">{bug.rootCause}</p>
              </div>
              <div className="lg:col-span-4">
                <p className="text-xs text-emerald-400 mb-1 font-medium">Patched behavior</p>
                <p className="text-sm text-slate-200 leading-relaxed">{bug.fix}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-[var(--font-display)] text-xl font-semibold text-slate-50">Files modified</h2>
            <button
              type="button"
              onClick={() => onNavigate('patch')}
              className="text-sm text-sky-400 hover:text-sky-300 cursor-pointer whitespace-nowrap"
            >
              Inspect full diff
            </button>
          </div>
          <div className="border border-slate-800 rounded-lg bg-[#111827] overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-800 text-xs text-slate-400">
                  <th className="py-3 px-4 font-medium">Path</th>
                  <th className="py-3 px-3 font-medium text-right">Changes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {FILE_SUMMARIES.map((f) => (
                  <tr key={f.path} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4">
                      <p className="font-mono text-xs text-slate-100">{f.path}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{f.purpose}</p>
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-xs tabular-nums whitespace-nowrap align-top">
                      <span className="text-emerald-400">+{f.added}</span>{' '}
                      <span className="text-rose-400">-{f.removed}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-[var(--font-display)] text-xl font-semibold text-slate-50">Apply to Android repo</h2>
            <button
              type="button"
              onClick={copyCommand}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200 border border-slate-700 px-3 py-1.5 rounded-md hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              {copiedCmd ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedCmd ? 'Copied commands' : 'Copy commands'}
            </button>
          </div>
          <div className="border border-slate-800 rounded-lg bg-[#111827] p-5 space-y-4">
            <p className="text-sm text-slate-300 leading-relaxed">
              The complete patched Android project (<code className="text-slate-100">app/</code>, <code className="text-slate-100">desktop/</code>, <code className="text-slate-100">build.gradle</code>, <code className="text-slate-100">MODS.md</code>, and <code className="text-slate-100">.github/workflows/build.yml</code> at v7.21) is now bundled directly inside this workspace. Push this project to <code className="text-slate-100">AFK-Bot</code> using the GitHub panel — GitHub Actions will automatically run <code className="text-slate-100">bash desktop/run.sh movement</code>, compile <code className="text-slate-100">AFKBot.apk</code>, and publish the <code className="text-slate-100">latest</code> release.
            </p>
            <p className="text-xs text-slate-400">
              Or apply the standalone patch to <code className="text-slate-300">SayGreyAllDay/MCafk-bot-android</code> manually:
            </p>
            <pre className="p-4 rounded-md bg-slate-950 border border-slate-800 text-xs text-slate-200 overflow-x-auto leading-relaxed">
              {APPLY_CMD}
            </pre>
            <p className="text-xs text-slate-400">
              Verified offline against {REPO_META.baseCommit}: clean <code className="text-slate-300">git apply --check</code>, balanced Java 8 syntax across all 8 Java files, and clean Node syntax check on the Rhino <code className="text-slate-300">PRELUDE</code>.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
