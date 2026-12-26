import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { REPO_META } from '../data/workbenchData';

interface DiffSection {
  file: string;
  content: string;
  added: number;
  removed: number;
}

interface PatchViewProps {
  onDownloadPatch: () => void;
}

function parseUnifiedDiff(raw: string): DiffSection[] {
  const parts = raw.split(/^diff --git /m).filter(Boolean);
  return parts.map((chunk) => {
    const full = `diff --git ${chunk}`;
    const firstLine = chunk.split('\n')[0] || '';
    const match = firstLine.match(/b\/(.+)$/);
    const file = match ? match[1].trim() : firstLine.trim();
    const lines = full.split('\n');
    let added = 0;
    let removed = 0;
    for (const line of lines) {
      if (line.startsWith('+') && !line.startsWith('+++')) added++;
      else if (line.startsWith('-') && !line.startsWith('---')) removed++;
    }
    return { file, content: full.trimEnd(), added, removed };
  });
}

export function PatchView({ onDownloadPatch }: PatchViewProps) {
  const [rawDiff, setRawDiff] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<string>('ALL');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`/${REPO_META.patchFile}`)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load patch (${res.status})`);
        return res.text();
      })
      .then((text) => {
        if (!active) return;
        setRawDiff(text);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load patch file');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const sections = useMemo(() => (rawDiff ? parseUnifiedDiff(rawDiff) : []), [rawDiff]);
  const visibleContent =
    selectedFile === 'ALL'
      ? rawDiff
      : sections.find((s) => s.file === selectedFile)?.content ?? '';

  const copyDiff = async () => {
    try {
      await navigator.clipboard.writeText(visibleContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <h1 className="font-[var(--font-display)] text-2xl lg:text-3xl font-bold text-slate-50 tracking-tight">
            Unified git patch
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Generated cleanly via <code className="text-slate-300">git diff</code> against <code className="text-slate-300">{REPO_META.repo}@{REPO_META.baseCommit}</code>.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={copyDiff}
            disabled={!visibleContent}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-200 border border-slate-700 rounded-md hover:bg-slate-800 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : selectedFile === 'ALL' ? 'Copy full diff' : 'Copy file diff'}
          </button>
          <button
            type="button"
            onClick={onDownloadPatch}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-950 bg-sky-400 rounded-md hover:bg-sky-300 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Download .patch
          </button>
        </div>
      </div>

      {loading && (
        <div className="p-8 border border-slate-800 rounded-lg bg-[#111827] text-sm text-slate-400">
          Loading patch diff...
        </div>
      )}

      {error && (
        <div className="p-6 border border-rose-900/60 rounded-lg bg-rose-950/30 text-sm text-rose-200">
          {error}
        </div>
      )}

      {!loading && !error && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <aside className="lg:col-span-3 border border-slate-800 rounded-lg bg-[#111827] overflow-hidden" aria-label="Patch files">
            <button
              type="button"
              onClick={() => setSelectedFile('ALL')}
              className={`w-full text-left px-4 py-3 text-xs font-medium border-b border-slate-800 flex items-center justify-between cursor-pointer transition-colors ${
                selectedFile === 'ALL' ? 'bg-slate-800 text-slate-50' : 'text-slate-300 hover:bg-slate-800/50'
              }`}
            >
              <span>All files ({sections.length})</span>
              <span className="font-mono tabular-nums text-slate-400">+{REPO_META.totalAdded}</span>
            </button>
            <div className="divide-y divide-slate-800/70">
              {sections.map((s) => {
                const shortName = s.file.split('/').pop() || s.file;
                return (
                  <button
                    key={s.file}
                    type="button"
                    onClick={() => setSelectedFile(s.file)}
                    className={`w-full text-left px-4 py-2.5 text-xs flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                      selectedFile === s.file ? 'bg-slate-800 text-slate-50' : 'text-slate-300 hover:bg-slate-800/50'
                    }`}
                  >
                    <span className="font-mono truncate">{shortName}</span>
                    <span className="font-mono tabular-nums whitespace-nowrap shrink-0">
                      <span className="text-emerald-400">+{s.added}</span>{' '}
                      <span className="text-rose-400">-{s.removed}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          <div className="lg:col-span-9 border border-slate-800 rounded-lg bg-slate-950 overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-800 bg-[#111827] text-xs font-mono text-slate-300 truncate">
              {selectedFile === 'ALL' ? REPO_META.patchFile : selectedFile}
            </div>
            <pre className="p-0 m-0 text-xs font-mono leading-5 overflow-x-auto max-h-[68vh]">
              <div className="w-max min-w-full">
                {visibleContent.split('\n').map((line, idx) => {
                  let cls = 'text-slate-300 px-4 block whitespace-pre';
                  if (line.startsWith('diff --git')) cls = 'text-sky-300 bg-slate-900 font-semibold px-4 py-1 mt-2 first:mt-0 block whitespace-pre border-y border-slate-800';
                  else if (line.startsWith('@@')) cls = 'text-sky-400 bg-sky-950/30 px-4 block whitespace-pre';
                  else if (line.startsWith('+') && !line.startsWith('+++')) cls = 'text-emerald-300 bg-emerald-950/35 px-4 block whitespace-pre';
                  else if (line.startsWith('-') && !line.startsWith('---')) cls = 'text-rose-300 bg-rose-950/35 px-4 block whitespace-pre';
                  else if (line.startsWith('index ') || line.startsWith('--- ') || line.startsWith('+++ ')) cls = 'text-slate-500 px-4 block whitespace-pre';
                  return (
                    <span key={idx} className={cls}>
                      {line || ' '}
                    </span>
                  );
                })}
              </div>
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
