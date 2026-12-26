import { useMemo, useState } from 'react';
import { Check, Copy, Download, Search } from 'lucide-react';
import { API_ENTRIES, MOD_HELP_TEXT, SMART_DOOR_MOD_JS } from '../data/workbenchData';

type SubView = 'reference' | 'help-dialog' | 'starter-mod';
type GroupFilter = 'all' | 'meta' | 'events' | 'bot' | 'world' | 'ui' | 'nav' | 'inv';

export function ModApiView() {
  const [subView, setSubView] = useState<SubView>('reference');
  const [group, setGroup] = useState<GroupFilter>('all');
  const [query, setQuery] = useState('');
  const [onlyV2, setOnlyV2] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return API_ENTRIES.filter((entry) => {
      if (group !== 'all' && entry.group !== group) return false;
      if (onlyV2 && !entry.addedInV2) return false;
      if (!q) return true;
      return entry.signature.toLowerCase().includes(q) || entry.description.toLowerCase().includes(q) || entry.group.includes(q);
    });
  }, [group, query, onlyV2]);

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setCopiedKey(null);
    }
  };

  const downloadMod = () => {
    const blob = new Blob([SMART_DOOR_MOD_JS], { type: 'application/javascript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'smart-doors-and-water.js';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <h1 className="font-[var(--font-display)] text-2xl lg:text-3xl font-bold text-slate-50 tracking-tight">
            Mod API v2 reference
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Matches <code className="text-slate-300">ModEngine.java</code>, <code className="text-slate-300">ModBridge.java</code>, <code className="text-slate-300">MODS.md</code>, and the updated in-app <code className="text-slate-300">MOD_HELP</code> dialog in <code className="text-slate-300">MainActivity.java</code>.
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-md" role="tablist" aria-label="Mod API section">
          {([
            ['reference', 'API Table'],
            ['help-dialog', 'In-App MOD_HELP'],
            ['starter-mod', 'Helper Mod (.js)'],
          ] as [SubView, string][]).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={subView === id}
              onClick={() => setSubView(id)}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                subView === id ? 'bg-slate-800 text-slate-50' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {subView === 'reference' && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[270px] max-w-md">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  aria-label="Search Mod API"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search raycast, door, prompt..."
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-900 border border-slate-800 rounded-md text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer px-2 py-1.5 whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={onlyV2}
                  onChange={(e) => setOnlyV2(e.target.checked)}
                  className="accent-sky-400"
                />
                New in v2 only
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-md">
              {(['all', 'meta', 'events', 'bot', 'world', 'ui', 'nav', 'inv'] as GroupFilter[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGroup(g)}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                    group === g ? 'bg-slate-800 text-slate-50' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {g === 'ui' ? 'UI' : g === 'all' ? 'All' : g}
                </button>
              ))}
            </div>
          </div>

          <div className="border border-slate-800 rounded-lg bg-[#111827] overflow-x-auto">
            {filtered.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-400">
                No API entries match &ldquo;{query}&rdquo;.
              </div>
            ) : (
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-slate-800 text-xs text-slate-400">
                    <th className="py-3 px-4 font-medium w-24">Group</th>
                    <th className="py-3 px-4 font-medium">Signature</th>
                    <th className="py-3 px-4 font-medium">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {filtered.map((entry) => (
                    <tr key={entry.signature} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-4 text-xs text-slate-400 font-mono whitespace-nowrap align-top">
                        {entry.group}
                        {entry.addedInV2 ? ' · v2' : ''}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-sky-300 align-top whitespace-nowrap">
                        {entry.signature}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-300 leading-relaxed align-top">
                        {entry.description}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {subView === 'help-dialog' && (
        <div className="border border-slate-800 rounded-lg bg-[#111827] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">MainActivity.java — updated MOD_HELP dialog</h2>
              <p className="text-xs text-slate-400">This is the exact text users see when tapping &ldquo;How to write one&rdquo; inside the Android app.</p>
            </div>
            <button
              type="button"
              onClick={() => copyText('help', MOD_HELP_TEXT)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 border border-slate-700 rounded-md hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              {copiedKey === 'help' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedKey === 'help' ? 'Copied text' : 'Copy text'}
            </button>
          </div>
          <pre className="p-5 text-xs font-mono text-slate-200 bg-slate-950 overflow-x-auto leading-relaxed">
            {MOD_HELP_TEXT}
          </pre>
        </div>
      )}

      {subView === 'starter-mod' && (
        <div className="border border-slate-800 rounded-lg bg-[#111827] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">smart-doors-and-water.js</h2>
              <p className="text-xs text-slate-400">Ready-to-paste module using Mod API v2 door events, water events, blockInfo, nearestBlock, and one-tap unlock controls.</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => copyText('mod', SMART_DOOR_MOD_JS)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 border border-slate-700 rounded-md hover:bg-slate-800 cursor-pointer whitespace-nowrap"
              >
                {copiedKey === 'mod' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedKey === 'mod' ? 'Copied' : 'Copy script'}
              </button>
              <button
                type="button"
                onClick={downloadMod}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-950 bg-sky-400 rounded-md hover:bg-sky-300 cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                Download .js
              </button>
            </div>
          </div>
          <pre className="p-5 text-xs font-mono text-slate-200 bg-slate-950 overflow-x-auto leading-relaxed">
            {SMART_DOOR_MOD_JS}
          </pre>
        </div>
      )}
    </div>
  );
}
