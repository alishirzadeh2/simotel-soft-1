import React, { useState, useEffect } from 'react';
import { SimotelApiConfig } from '../types';
import { Send, Key, Lock, User, Server, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';

interface SimotelPanelProps {
  config: SimotelApiConfig;
  userExtension: string;
  onUpdateConfig: (config: SimotelApiConfig) => void;
  onUpdateExtension: (ext: string) => void;
  triggerClickToCall: (destination: string) => Promise<any>;
}

export default function SimotelPanel({
  config,
  userExtension,
  onUpdateConfig,
  onUpdateExtension,
  triggerClickToCall,
}: SimotelPanelProps) {
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'success' | 'failed'>('idle');
  const [testResult, setTestResult] = useState<string>('');
  const [quickDialNumber, setQuickDialNumber] = useState('');
  const [authMode, setAuthMode] = useState<'token' | 'basic'>(config.apiToken ? 'token' : 'basic');
  
  const [ipInput, setIpInput] = useState(() => {
    if (config.serverHost) return config.serverHost;
    try {
      const match = config.apiUrl.match(/https?:\/\/([^\/]+)/);
      return match ? match[1] : '192.168.1.100';
    } catch {
      return '192.168.1.100';
    }
  });

  // Keep apiUrl and serverHost synced
  useEffect(() => {
    const cleanIp = ipInput.trim().replace(/https?:\/\//, '');
    const newUrl = `http://${cleanIp}/api/v4`;
    onUpdateConfig({
      ...config,
      serverHost: cleanIp,
      apiUrl: newUrl,
    });
  }, [ipInput]);

  const handleTestConnection = async () => {
    if (!ipInput.trim()) {
      setTestStatus('failed');
      setTestResult('لطفاً آی‌پی یا دامنه سرور سیموتل را وارد کنید.');
      return;
    }

    setTestStatus('testing');
    const endpoint = `${config.apiUrl}/pbx/users/search`; 

    try {
      const response = await fetch('/api/simotel/proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: endpoint,
          method: 'POST',
          username: authMode === 'basic' ? config.apiUser : undefined,
          password: authMode === 'basic' ? config.apiPass : undefined,
          token: authMode === 'token' ? config.apiToken : undefined,
          data: { status: "all" },
        }),
      });

      const result = await response.json();
      if (result.success) {
        setTestStatus('success');
        setTestResult('اتصال وب‌سرویس با موفقیت برقرار شد!');
        onUpdateConfig({ ...config, status: 'success' });
      } else {
        setTestStatus('failed');
        setTestResult(result.error || 'خطا در اتصال. اطلاعات ورود یا آی‌پی سرور را بررسی کنید.');
        onUpdateConfig({ ...config, status: 'error', errorMessage: result.error });
      }
    } catch (err: any) {
      setTestStatus('failed');
      setTestResult(`خطای ارتباطی: ${err.message}`);
      onUpdateConfig({ ...config, status: 'error', errorMessage: err.message });
    }
  };

  const handleQuickCall = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickDialNumber) return;
    if (!userExtension) {
      alert('لطفاً ابتدا شماره داخلی خود را وارد کنید.');
      return;
    }

    try {
      const res = await triggerClickToCall(quickDialNumber);
      if (res && res.success) {
        setQuickDialNumber('');
      } else {
        alert(`خطا در تماس: ${res?.error || 'نامشخص'}`);
      }
    } catch (err: any) {
      console.error(err);
    }
  };

  return (
    <div id="simotel-panel" className="flex flex-col h-full overflow-y-auto p-5 space-y-5 text-slate-800 dark:text-slate-100">
      
      {/* Short, ultra-minimal tip */}
      <div className="text-right">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">اتصال به وب‌سرویس سیموتل</h2>
        <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
          اطلاعات دریافتی از پنل سیموتل (یوزر، پسورد یا توکن) را وارد کنید. از آنجا که سیموتل روی سرور محلی شماست، آی‌پی سرور را دقیق وارد کنید.
        </p>
      </div>

      {/* Main Connection Form */}
      <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-150 dark:border-slate-800/80 space-y-4">
        
        {/* Simotel Host IP */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5 text-right">
            آدرس آی‌پی سرور سیموتل (Simotel IP)
          </label>
          <div className="relative">
            <input
              type="text"
              placeholder="192.168.1.100"
              value={ipInput}
              onChange={(e) => setIpInput(e.target.value)}
              className="w-full text-left font-mono text-xs pl-3 pr-8 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-1.5 focus:ring-indigo-500/50"
              dir="ltr"
            />
            <Server className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-2.5" />
          </div>
        </div>

        {/* Auth Mode Toggle */}
        <div className="flex bg-slate-200/50 dark:bg-slate-900 p-0.5 rounded-lg text-[10px]">
          <button
            type="button"
            onClick={() => {
              setAuthMode('token');
              onUpdateConfig({ ...config, apiToken: config.apiToken || '' });
            }}
            className={`flex-1 py-1.5 rounded-md transition font-medium cursor-pointer ${authMode === 'token' ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}
          >
            احراز با توکن (Token)
          </button>
          <button
            type="button"
            onClick={() => setAuthMode('basic')}
            className={`flex-1 py-1.5 rounded-md transition font-medium cursor-pointer ${authMode === 'basic' ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}
          >
            احراز با یوزر و پسورد
          </button>
        </div>

        {/* Dynamic Auth Fields */}
        {authMode === 'token' ? (
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5 text-right">
              توکن وب‌سرویس سیموتل (API Token)
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="Simotel API Token"
                value={config.apiToken || ''}
                onChange={(e) => onUpdateConfig({ ...config, apiToken: e.target.value })}
                className="w-full text-left font-mono text-xs pl-3 pr-8 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-1.5 focus:ring-indigo-500/50"
                dir="ltr"
              />
              <Key className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-2.5" />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5 text-right">
                کلمه عبور
              </label>
              <div className="relative">
                <input
                  type="password"
                  placeholder="••••••••"
                  value={config.apiPass}
                  onChange={(e) => onUpdateConfig({ ...config, apiPass: e.target.value })}
                  className="w-full text-left font-mono text-xs pl-3 pr-8 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-1.5 focus:ring-indigo-500/50"
                  dir="ltr"
                />
                <Lock className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-2.5" />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5 text-right">
                نام کاربری
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="admin"
                  value={config.apiUser}
                  onChange={(e) => onUpdateConfig({ ...config, apiUser: e.target.value })}
                  className="w-full text-left font-mono text-xs pl-3 pr-8 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-1.5 focus:ring-indigo-500/50"
                  dir="ltr"
                />
                <User className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-2.5" />
              </div>
            </div>
          </div>
        )}

        {/* Extension & Test Action */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5 text-right">
              شماره داخلی شما (Extension)
            </label>
            <input
              type="text"
              placeholder="101"
              value={userExtension}
              onChange={(e) => onUpdateExtension(e.target.value)}
              className="w-full text-center font-mono text-xs px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-1.5 focus:ring-indigo-500/50"
              dir="ltr"
            />
          </div>
          <div className="flex items-end">
            <button
              type="button"
              onClick={handleTestConnection}
              disabled={testStatus === 'testing'}
              className="w-full py-2 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 font-bold text-xs rounded-lg transition flex items-center justify-center space-x-1 space-x-reverse cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${testStatus === 'testing' ? 'animate-spin' : ''}`} />
              <span>بررسی اتصال</span>
            </button>
          </div>
        </div>

        {/* Test Result Indicator */}
        {testStatus !== 'idle' && (
          <div className={`p-2.5 rounded-lg text-[10px] flex items-center space-x-2 space-x-reverse ${
            testStatus === 'success' ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-500/10' :
            testStatus === 'failed' ? 'bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400 border border-rose-500/10' :
            'bg-slate-100 dark:bg-slate-900 text-slate-500'
          }`}>
            {testStatus === 'success' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
            {testStatus === 'failed' && <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />}
            <span className="text-right leading-normal flex-1">{testResult}</span>
          </div>
        )}
      </div>

      {/* Instant Click-to-Call Tool */}
      <div className="bg-white dark:bg-slate-900/20 p-4 rounded-xl border border-slate-150 dark:border-slate-800/80 space-y-3">
        <div className="text-right">
          <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">شماره‌گیری سریع هوشمند (Click-to-Call)</h4>
          <p className="text-[10px] text-slate-400 mt-0.5">سیستم ابتدا داخلی شما را زنگ زده و سپس شما را به مقصد وصل می‌کند.</p>
        </div>

        <form onSubmit={handleQuickCall} className="flex gap-2">
          <input
            type="text"
            placeholder="شماره مقصد را وارد کنید..."
            value={quickDialNumber}
            onChange={(e) => setQuickDialNumber(e.target.value)}
            className="flex-1 text-right text-xs px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-1.5 focus:ring-indigo-500/50"
          />
          <button
            type="submit"
            disabled={!quickDialNumber || !userExtension}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-100 dark:disabled:bg-slate-800 disabled:text-slate-400 text-white font-bold text-xs rounded-lg transition shadow-md shadow-indigo-600/10 flex items-center space-x-1 space-x-reverse cursor-pointer disabled:cursor-not-allowed"
          >
            <Send className="w-3 h-3 rotate-180" />
            <span>تماس</span>
          </button>
        </form>
      </div>

      {/* Network Notice */}
      <div className="p-3 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-500/10 rounded-xl text-right text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed">
        <strong>⚠️ نکته مهم امنیتی:</strong> به دلیل مسدود بودن درخواست‌های ناامن در مرورگرها (Mixed Content)، اگر سرور سیموتل شما فاقد گواهی SSL (یعنی http) باشد، مرورگر اجازه ارتباط مستقیم را نمی‌دهد. اما برنامه ما با داشتن یک پروکسی سرور داخلی امن، تمام ترافیک وب‌سرویس سیموتل شما را به صورت خودکار و امن تونل می‌کند تا مشکل اتصال حل شود.
      </div>

    </div>
  );
}
