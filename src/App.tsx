import { useState } from 'react';
import { REPO_META } from './data/workbenchData';
import { OverviewView } from './components/OverviewView';
import { PhysicsCheckView } from './components/PhysicsCheckView';
import { PatchView } from './components/PatchView';
import { ModApiView } from './components/ModApiView';

type Tab = 'overview' | 'physics' | 'patch' | 'api';

const NAV_ITEMS: { id: Tab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'physics', label: 'Physics Check' },
  { id: 'patch', label: 'Git Patch' },
  { id: 'api', label: 'Mod API' },
];

export default function App() {
  const [tab, setTab] = useState<Tab>('overview');

  const downloadPatch = () => {
    const a = document.createElement('a');
    a.href = `/${REPO_META.patchFile}`;
    a.download = REPO_META.patchFile;
    a.click();
  };

  return (
    <div className="min-h-screen bg-[#0b1120] text-slate-100">
      <header className="border-b border-slate-800 bg-[#0b1120]/95 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setTab('overview')}
            className="font-[var(--font-display)] text-base sm:text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            MCafk Fix Workbench
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === item.id
                    ? 'border-sky-400 text-slate-50'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={downloadPatch}
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 rounded-md hover:bg-sky-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Download .patch
          </button>
        </div>

        <nav className="md:hidden flex items-center gap-1 px-4 pb-2 overflow-x-auto" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 cursor-pointer ${
                tab === item.id ? 'bg-slate-800 text-slate-50' : 'text-slate-400'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {tab === 'overview' && <OverviewView onNavigate={setTab} onDownloadPatch={downloadPatch} />}
        {tab === 'physics' && <PhysicsCheckView />}
        {tab === 'patch' && <PatchView onDownloadPatch={downloadPatch} />}
        {tab === 'api' && <ModApiView />}
      </main>
    </div>
  );
}
