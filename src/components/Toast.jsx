import React from 'react';
import { CheckCircle2 } from 'lucide-react';

export default function Toast({ message, visible }) {
  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="ui-toast fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-xl bg-slate-900/90 text-slate-100 border border-amberGold-500/40 shadow-2xl shadow-amberGold-500/10"
    >
      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amberGold-500/20 text-amberGold-400">
        <CheckCircle2 className="h-4 w-4" />
      </div>
      <span className="text-sm font-medium tracking-wide">{message}</span>
    </div>
  );
}
