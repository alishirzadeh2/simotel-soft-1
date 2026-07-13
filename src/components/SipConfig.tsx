import React, { useState } from 'react';
import { SipConfig } from '../types';
import { Settings, Lock, User, Wifi, Globe, ShieldAlert, Key } from 'lucide-react';

interface SipConfigProps {
  config: SipConfig;
  onUpdateConfig: (config: SipConfig) => void;
  onRegister: () => void;
  onUnregister: () => void;
}

export default function SipConfigPanel({
  config,
  onUpdateConfig,
  onRegister,
  onUnregister,
}: SipConfigProps) {
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (field: keyof SipConfig, value: string) => {
    onUpdateConfig({
      ...config,
      [field]: value,
    });
  };

  const getStatusBadge = () => {
    switch (config.status) {
      case 'registered':
        return { text: 'ثبت شده (Registered)', className: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' };
      case 'connecting':
        return { text: 'در حال ثبت...', className: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 animate-pulse' };
      case 'failed':
        return { text: 'خطا در ثبت داخلی', className: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20' };
      default:
        return { text: 'غیر فعال', className: 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700' };
    }
  };

  const badge = getStatusBadge();

  return (
    <div id="sip-config-panel" className="flex flex-col h-full overflow-y-auto p-5 space-y-5 text-slate-800 dark:text-slate-100">
      
      {/* Header info */}
      <div className="text-right">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">راه‌اندازی تلفن داخلی تحت وب (WebRTC SIP)</h2>
        <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
          اتصال مستقیم مرورگر شما به مرکز تماس سیموتل به عنوان یک تلفن نرم‌افزاری (Softphone) جهت برقراری و دریافت مستقیم تماس‌ها.
        </p>
      </div>

      {/* Connection Status Card */}
      <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-950 p-3.5 rounded-xl border border-slate-150 dark:border-slate-800/80">
        <div className="flex items-center space-x-2 space-x-reverse">
          <Wifi className="w-4 h-4 text-indigo-500" />
          <span className="font-semibold text-xs">وضعیت اتصال داخلی:</span>
        </div>
        <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold border ${badge.className}`}>
          {badge.text}
        </span>
      </div>

      {config.error && (
        <div className="bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400 p-3 rounded-lg text-[10px] flex items-start space-x-2 space-x-reverse border border-rose-500/10">
          <ShieldAlert className="w-3.5 h-3.5 mt-0.5 shrink-0 text-rose-500" />
          <span className="text-right flex-1 leading-normal"><strong className="font-bold">خطای SIP:</strong> {config.error}</span>
        </div>
      )}

      {/* Form Fields */}
      <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-150 dark:border-slate-800/80 space-y-4">
        
        {/* WebSocket URL */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5 text-right">
            آدرس وب‌سوکت سیموتل (WebSocket wss)
          </label>
          <div className="relative">
            <input
              type="text"
              placeholder="wss://192.168.1.100:8089/ws"
              value={config.websocketUrl}
              onChange={(e) => handleChange('websocketUrl', e.target.value)}
              className="w-full text-left font-mono text-xs pl-3 pr-8 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-1.5 focus:ring-indigo-500/50"
              dir="ltr"
            />
            <Globe className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-2.5" />
          </div>
          <span className="block text-[9px] text-slate-400 mt-1 text-right font-mono" dir="ltr">
            WSS is required (e.g. wss://IP:8089/ws)
          </span>
        </div>

        {/* SIP URI */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5 text-right">
            آدرس داخلی SIP (SIP URI)
          </label>
          <div className="relative">
            <input
              type="text"
              placeholder="sip:101@192.168.1.100"
              value={config.sipUri}
              onChange={(e) => handleChange('sipUri', e.target.value)}
              className="w-full text-left font-mono text-xs pl-3 pr-8 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-1.5 focus:ring-indigo-500/50"
              dir="ltr"
            />
            <User className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-2.5" />
          </div>
        </div>

        {/* Password & Display Name Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5 text-right">
              کلمه عبور داخلی (SIP Password)
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••"
                value={config.password || ''}
                onChange={(e) => handleChange('password', e.target.value)}
                className="w-full text-left text-xs pl-3 pr-8 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-1.5 focus:ring-indigo-500/50"
                dir="ltr"
              />
              <Lock className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-2.5" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-2.5 top-2.5 text-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 text-[9px] font-bold cursor-pointer"
              >
                {showPassword ? 'پنهان' : 'نمایش'}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5 text-right">
              نام نمایشی (Display Name)
            </label>
            <input
              type="text"
              placeholder="داخلی ۱۰۱"
              value={config.displayName || ''}
              onChange={(e) => handleChange('displayName', e.target.value)}
              className="w-full text-right text-xs px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-1.5 focus:ring-indigo-500/50"
            />
          </div>
        </div>
      </div>

      {/* Control Action Buttons */}
      <div className="pt-2">
        {config.status === 'registered' ? (
          <button
            type="button"
            onClick={onUnregister}
            className="w-full py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-lg transition shadow-md shadow-rose-600/10 active:scale-98 cursor-pointer"
          >
            قطع اتصال و خروج از خط
          </button>
        ) : (
          <button
            type="button"
            onClick={onRegister}
            disabled={config.status === 'connecting' || !config.websocketUrl || !config.sipUri}
            className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-100 dark:disabled:bg-slate-800 disabled:text-slate-400 text-white font-bold text-xs rounded-lg transition shadow-md shadow-indigo-600/10 active:scale-98 disabled:scale-100 cursor-pointer disabled:cursor-not-allowed"
          >
            {config.status === 'connecting' ? 'در حال تلاش برای اتصال...' : 'اتصال و فعال‌سازی داخلی'}
          </button>
        )}
      </div>

      {/* Clean Security Info note */}
      <div className="p-3 bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/10 rounded-xl text-right text-[10px] text-amber-700 dark:text-amber-400 leading-relaxed">
        <strong>🔒 نکته اتصال امن (WSS):</strong> به دلیل قوانین مرورگرها، ارتباط وب‌سوکت برای تلفن نرم‌افزاری تحت وب حتماً نیاز به داشتن گواهی معتبر SSL دارد. اگر گواهی ندارید، به سادگی از زبانه <b>سیموتل API</b> با وارد کردن مشخصات و شماره داخلی خود، تماس‌ها را مدیریت کنید.
      </div>

    </div>
  );
}
