import React from 'react';
import { Wifi, Network, Download } from 'lucide-react';

interface TitleBarProps {
  sipStatus: 'unregistered' | 'connecting' | 'registered' | 'failed';
  apiStatus: 'idle' | 'testing' | 'success' | 'error';
  onClose: () => void; // kept for compatibility in App.tsx
  deferredPrompt: any; // PWA prompt event
  onTriggerInstall: () => void;
}

export default function TitleBar({
  sipStatus,
  apiStatus,
  deferredPrompt,
  onTriggerInstall,
}: TitleBarProps) {
  
  const getSipBadge = () => {
    switch (sipStatus) {
      case 'registered':
        return { text: 'SIP: متصل', className: 'bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 border border-emerald-500/20' };
      case 'connecting':
        return { text: 'SIP: در حال اتصال', className: 'bg-amber-500/10 text-amber-500 dark:text-amber-400 border border-amber-500/20 animate-pulse' };
      case 'failed':
        return { text: 'SIP: خطا', className: 'bg-rose-500/10 text-rose-500 dark:text-rose-400 border border-rose-500/20' };
      default:
        return { text: 'SIP: غیرفعال', className: 'bg-slate-100 dark:bg-slate-800 text-slate-400 border border-slate-200 dark:border-slate-700' };
    }
  };

  const getApiBadge = () => {
    switch (apiStatus) {
      case 'success':
        return { text: 'API: متصل', className: 'bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 border border-emerald-500/20' };
      case 'testing':
        return { text: 'API: در حال تست', className: 'bg-amber-500/10 text-amber-500 dark:text-amber-400 border border-amber-500/20' };
      case 'error':
        return { text: 'API: خطا', className: 'bg-rose-500/10 text-rose-500 dark:text-rose-400 border border-rose-500/20' };
      default:
        return { text: 'API: غیرفعال', className: 'bg-slate-100 dark:bg-slate-800 text-slate-400 border border-slate-200 dark:border-slate-700' };
    }
  };

  const sipBadge = getSipBadge();
  const apiBadge = getApiBadge();

  return (
    <div
      id="desktop-titlebar"
      className="h-12 bg-slate-50 dark:bg-slate-900/40 border-b border-slate-150 dark:border-slate-800/80 flex items-center justify-between px-4 select-none text-slate-800 dark:text-slate-100"
    >
      {/* Left side: Dynamic status badges */}
      <div className="flex items-center space-x-2 space-x-reverse">
        <span className={`text-[9px] font-semibold px-2.5 py-0.5 rounded-full border ${sipBadge.className}`}>
          {sipBadge.text}
        </span>
        <span className={`text-[9px] font-semibold px-2.5 py-0.5 rounded-full border ${apiBadge.className}`}>
          {apiBadge.text}
        </span>
      </div>

      {/* Right side: PWA Install Button or simple card info */}
      <div className="flex items-center space-x-2 space-x-reverse">
        {deferredPrompt && (
          <button
            type="button"
            onClick={onTriggerInstall}
            className="flex items-center space-x-1.5 space-x-reverse px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px] rounded-lg transition duration-150 shadow-md shadow-indigo-600/10 active:scale-95 cursor-pointer"
          >
            <Download className="w-3 h-3" />
            <span>نصب کلاینت</span>
          </button>
        )}
        <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 font-sans">
          میزکار سیموتل
        </span>
      </div>
    </div>
  );
}
