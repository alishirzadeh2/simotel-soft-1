import React, { useState, useEffect, useRef } from 'react';
import { ActiveCall, CallLog } from '../types';
import { playDTMF, startRingingTone, stopRingingTone, playConnectionChime, playBusyTone } from '../utils/audio';
import { Phone, PhoneOff, Mic, MicOff, Play, Pause, Delete, Plus, ChevronDown, Check, UserPlus, Info } from 'lucide-react';

interface DialerProps {
  activeCall: ActiveCall | null;
  onInitiateCall: (number: string) => void;
  onEndCall: () => void;
  onMuteToggle: () => void;
  onHoldToggle: () => void;
  onAddCallLog: (log: Omit<CallLog, 'id' | 'timestamp'>) => void;
}

export default function Dialer({
  activeCall,
  onInitiateCall,
  onEndCall,
  onMuteToggle,
  onHoldToggle,
  onAddCallLog,
}: DialerProps) {
  const [dialNumber, setDialNumber] = useState('');
  const [callNotes, setCallNotes] = useState('');
  const [callTimer, setCallTimer] = useState('00:00');
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const secondsRef = useRef(0);

  // Focus input on dialer mount
  const inputRef = useRef<HTMLInputElement>(null);

  // Handle call timer
  useEffect(() => {
    if (activeCall && activeCall.status === 'active') {
      // Start duration counter
      secondsRef.current = activeCall.duration || 0;
      timerRef.current = setInterval(() => {
        secondsRef.current += 1;
        const mins = Math.floor(secondsRef.current / 60).toString().padStart(2, '0');
        const secs = (secondsRef.current % 60).toString().padStart(2, '0');
        setCallTimer(`${mins}:${secs}`);
      }, 1000);
    } else {
      // Reset timer
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      setCallTimer('00:00');
      secondsRef.current = 0;
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [activeCall?.status]);

  // Handle dial button presses
  const handleKeyPress = (char: string) => {
    playDTMF(char);
    setDialNumber(prev => prev + char);
  };

  const handleBackspace = () => {
    setDialNumber(prev => prev.slice(0, -1));
  };

  const handleDialSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!dialNumber) return;
    onInitiateCall(dialNumber);
  };

  const handleHangup = () => {
    // Record call log notes if written
    if (activeCall && callNotes.trim()) {
      onAddCallLog({
        phoneNumber: activeCall.phoneNumber,
        type: activeCall.direction === 'incoming' ? 'incoming' : 'outgoing',
        duration: secondsRef.current,
        status: 'completed',
        notes: callNotes,
      });
    }
    setCallNotes('');
    onEndCall();
  };

  // Keyboard support for dialing
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeCall) return; // Ignore if in call
      const key = e.key;
      if (/[0-9*#]/.test(key)) {
        playDTMF(key);
        setDialNumber(prev => prev + key);
      } else if (key === 'Backspace') {
        setDialNumber(prev => prev.slice(0, -1));
      } else if (key === 'Enter') {
        if (dialNumber) onInitiateCall(dialNumber);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dialNumber, activeCall]);

  const keypadButtons = [
    { label: '1', letters: ' ' },
    { label: '2', letters: 'ABC' },
    { label: '3', letters: 'DEF' },
    { label: '4', letters: 'GHI' },
    { label: '5', letters: 'JKL' },
    { label: '6', letters: 'MNO' },
    { label: '7', letters: 'PQRS' },
    { label: '8', letters: 'TUV' },
    { label: '9', letters: 'WXYZ' },
    { label: '*', letters: '' },
    { label: '0', letters: '+' },
    { label: '#', letters: '' },
  ];

  return (
    <div id="dialer-container" className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans">
      
      {/* 1. ACTIVE CALL SCREEN MODE */}
      {activeCall ? (
        <div id="active-call-screen" className="flex-1 flex flex-col items-center justify-between p-6 bg-slate-900 text-white rounded-t-xl transition-all relative overflow-hidden">
          
          {/* Pulsating background ring */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full border border-indigo-500/10 animate-ping pointer-events-none" />
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full border border-indigo-500/5 animate-pulse pointer-events-none" />

          {/* Callee Info */}
          <div className="z-10 text-center space-y-2 mt-4">
            <div className="w-16 h-16 bg-gradient-to-tr from-indigo-500 to-purple-600 rounded-full flex items-center justify-center font-bold text-2xl shadow-lg shadow-indigo-500/20 mx-auto">
              {activeCall.phoneNumber.substring(0, 2) || 'S'}
            </div>
            <h2 className="text-xl font-bold tracking-tight select-all">{activeCall.phoneNumber}</h2>
            <p className="text-xs text-indigo-400 font-medium">
              {activeCall.status === 'ringing' && 'در حال زنگ خوردن... (Ringing)'}
              {activeCall.status === 'connecting' && 'در حال اتصال... (Connecting)'}
              {activeCall.status === 'active' && 'مکالمه برقرار است (Active Call)'}
              {activeCall.status === 'held' && 'تماس در پشت خط (Held)'}
            </p>
            {activeCall.status === 'active' && (
              <span className="inline-block px-3 py-0.5 rounded-full bg-indigo-950 border border-indigo-500/30 text-xs font-mono tracking-widest text-indigo-300">
                {callTimer}
              </span>
            )}
          </div>

          {/* CRM Notes Input Panel */}
          <div className="z-10 w-full bg-slate-950/60 p-3 rounded-lg border border-slate-800 space-y-1.5 my-4">
            <label className="block text-[10px] text-right text-slate-400 font-medium">
              یادداشت تماس CRM (ذخیره همزمان در تاریخچه)
            </label>
            <textarea
              placeholder="مثال: مشتری خواهان دریافت پیش‌فاکتور شد..."
              value={callNotes}
              onChange={(e) => setCallNotes(e.target.value)}
              className="w-full text-right bg-slate-950 border border-slate-800 text-xs p-2 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-300 placeholder-slate-600 resize-none h-14"
            />
          </div>

          {/* Call Controls */}
          <div className="z-10 w-full space-y-4">
            <div className="flex justify-center items-center space-x-6 space-x-reverse">
              {/* Mute Button */}
              <button
                type="button"
                onClick={onMuteToggle}
                disabled={activeCall.status !== 'active'}
                className={`p-3.5 rounded-full transition flex items-center justify-center border ${
                  activeCall.isMuted
                    ? 'bg-rose-500 border-rose-500 text-white'
                    : 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-300'
                } disabled:opacity-40 disabled:cursor-not-allowed`}
              >
                {activeCall.isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>

              {/* Hangup Button */}
              <button
                type="button"
                onClick={handleHangup}
                className="p-5 bg-rose-600 hover:bg-rose-700 active:scale-95 text-white rounded-full transition shadow-lg shadow-rose-600/30 flex items-center justify-center cursor-pointer"
              >
                <PhoneOff className="w-6 h-6" />
              </button>

              {/* Hold Button */}
              <button
                type="button"
                onClick={onHoldToggle}
                disabled={activeCall.status !== 'active'}
                className={`p-3.5 rounded-full transition flex items-center justify-center border ${
                  activeCall.isHeld
                    ? 'bg-amber-500 border-amber-500 text-white animate-pulse'
                    : 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-300'
                } disabled:opacity-40 disabled:cursor-not-allowed`}
              >
                {activeCall.isHeld ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      ) : (
        
        /* 2. STANDBY DIALER MODE */
        <div id="standby-dialer" className="flex-1 flex flex-col p-4 space-y-4 justify-between">
          
          {/* Live Output Number Display */}
          <form onSubmit={handleDialSubmit} className="space-y-1">
            <div className="relative flex items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 shadow-inner">
              {dialNumber && (
                <button
                  type="button"
                  onClick={handleBackspace}
                  className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-400 hover:text-slate-600 transition"
                >
                  <Delete className="w-4 h-4" />
                </button>
              )}
              <input
                ref={inputRef}
                type="text"
                placeholder="شماره‌گیری..."
                value={dialNumber}
                onChange={(e) => setDialNumber(e.target.value.replace(/[^0-9*#+]/g, ''))}
                className="flex-1 text-center font-bold text-2xl tracking-widest text-slate-800 dark:text-slate-100 placeholder-slate-300 bg-transparent focus:outline-none"
                dir="ltr"
              />
            </div>
          </form>

          {/* Keypad Grid */}
          <div className="grid grid-cols-3 gap-2 px-2">
            {keypadButtons.map((btn) => (
              <button
                key={btn.label}
                type="button"
                onClick={() => handleKeyPress(btn.label)}
                className="h-14 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl border border-slate-150 dark:border-slate-800 transition active:scale-95 shadow-sm flex flex-col items-center justify-center cursor-pointer select-none"
              >
                <span className="font-bold text-lg text-slate-800 dark:text-slate-100 font-mono leading-none">
                  {btn.label}
                </span>
                {btn.letters && (
                  <span className="text-[9px] text-slate-400 dark:text-slate-500 font-medium tracking-wider mt-0.5 leading-none">
                    {btn.letters}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Call Trigger Bar */}
          <div className="px-2 flex gap-2">
            <button
              type="button"
              onClick={() => onInitiateCall(dialNumber)}
              disabled={!dialNumber}
              className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 dark:disabled:bg-slate-800 text-white font-bold text-sm rounded-xl transition shadow-lg shadow-emerald-600/10 active:scale-95 disabled:scale-100 flex items-center justify-center space-x-2 space-x-reverse cursor-pointer disabled:cursor-not-allowed"
            >
              <Phone className="w-5 h-5" />
              <span>برقراری تماس (Call)</span>
            </button>
          </div>

          {/* Persian Instructions Tip box */}
          <div className="bg-slate-100/50 dark:bg-slate-900/30 p-2.5 rounded-lg border border-slate-200/50 dark:border-slate-800/80 flex items-start space-x-2 space-x-reverse">
            <Info className="w-4 h-4 text-indigo-500 mt-0.5 shrink-0" />
            <div className="text-right">
              <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed">
                می‌توانید با کیبورد کامپیوتر خود نیز تایپ کنید. هر کلید صدای <b>DTMF</b> واقعی تولید می‌کند که سیموتل برای جابجایی در منوهای منشی گویا (IVR) از آن استفاده می‌کند.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
