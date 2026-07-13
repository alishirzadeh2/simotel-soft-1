import React from 'react';

interface WinDesktopFrameProps {
  children: React.ReactNode;
  userExtension: string;
}

export default function WinDesktopFrame({ children, userExtension }: WinDesktopFrameProps) {
  return (
    <div
      id="minimal-app-container"
      className="min-h-screen w-full bg-slate-900 dark:bg-slate-950 flex flex-col items-center justify-center p-4 md:p-6 text-slate-100 font-sans selection:bg-indigo-500/30 selection:text-white"
    >
      {/* Sleek, minimal background lighting effect */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-5xl h-[300px] pointer-events-none opacity-20 mix-blend-screen bg-radial-gradient from-indigo-500/20 to-transparent filter blur-[80px]" />

      <div className="w-full max-w-md flex flex-col space-y-4 z-10">
        {/* Softphone Brand/Status Header */}
        <div className="flex justify-between items-center px-2">
          <div className="text-right">
            <h1 className="text-base font-bold text-white tracking-tight flex items-center space-x-1.5 space-x-reverse">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
              <span>وب‌کلاینت سیموتل</span>
            </h1>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Simotel Softphone & CRM
            </p>
          </div>
          <div className="text-left font-mono text-[10px] bg-slate-800/80 border border-slate-700/60 px-2.5 py-1 rounded-full text-slate-300">
            داخلی فعلی: <span className="font-bold text-indigo-400">{userExtension || '---'}</span>
          </div>
        </div>

        {/* Main Softphone Card */}
        <div
          id="softphone-card"
          className="w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-2xl overflow-hidden flex flex-col min-h-[580px] transition duration-300"
        >
          {children}
        </div>

        {/* Minimal Footer */}
        <div className="flex justify-between items-center px-3 text-[9px] text-slate-500">
          <span>نسخه پایدار ۱.۰.۰ | CRM</span>
          <span>سامانه مدیریت تماس یکپارچه سیموتل</span>
        </div>
      </div>
    </div>
  );
}
