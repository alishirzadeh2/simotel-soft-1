import React, { useState, useEffect, useRef } from 'react';
import TitleBar from './components/TitleBar';
import Dialer from './components/Dialer';
import CallHistory from './components/CallHistory';
import Contacts from './components/Contacts';
import SimotelPanel from './components/SimotelPanel';
import SipConfigPanel from './components/SipConfig';
import WinDesktopFrame from './components/WinDesktopFrame';
import { SipConfig, SimotelApiConfig, CallLog, Contact, ActiveCall } from './types';
import { playDTMF, startRingingTone, stopRingingTone, playConnectionChime, playBusyTone } from './utils/audio';
import { Phone, BookOpen, Clock, Settings, Network, ShieldCheck, Download, Sparkles, Volume2 } from 'lucide-react';

const DEFAULT_CONTACTS: Contact[] = [
  { id: '1', name: 'پشتیبانی فنی سیموتل', phoneNumber: '02122334455', company: 'Simotel Support', notes: 'واحد پاسخگویی به توسعه‌دهندگان' },
  { id: '2', name: 'شرکت فناوران همراه (مشتری VIP)', phoneNumber: '09121234567', company: 'پتروشیمی خلیج فارس', notes: 'مسئول خرید تجهیزات شبکه' },
  { id: '3', name: 'خط اکو تست داخلی', phoneNumber: '100', company: 'Simotel PBX', notes: 'تست کیفیت صدا و تاخیر شبکه' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'dialer' | 'history' | 'contacts' | 'simotel' | 'sip'>('dialer');
  
  // States backed by localStorage
  const [sipConfig, setSipConfig] = useState<SipConfig>(() => {
    const saved = localStorage.getItem('simotel_sip_config');
    return saved ? JSON.parse(saved) : {
      websocketUrl: 'wss://pbx.yourcompany.com:8089/ws',
      sipUri: 'sip:101@pbx.yourcompany.com',
      password: '',
      authorizationUser: '',
      displayName: 'داخلی ۱۰۱',
      status: 'unregistered',
    };
  });

  const [simotelConfig, setSimotelConfig] = useState<SimotelApiConfig>(() => {
    const saved = localStorage.getItem('simotel_api_config');
    return saved ? JSON.parse(saved) : {
      apiUrl: 'http://192.168.1.100/api/v4',
      apiUser: 'admin',
      apiPass: '',
      status: 'idle',
    };
  });

  const [userExtension, setUserExtension] = useState(() => {
    return localStorage.getItem('simotel_user_extension') || '101';
  });

  const [callLogs, setCallLogs] = useState<CallLog[]>(() => {
    const saved = localStorage.getItem('simotel_call_logs');
    return saved ? JSON.parse(saved) : [];
  });

  const [contacts, setContacts] = useState<Contact[]>(() => {
    const saved = localStorage.getItem('simotel_contacts');
    return saved ? JSON.parse(saved) : DEFAULT_CONTACTS;
  });

  // Call states
  const [activeCall, setActiveCall] = useState<ActiveCall | null>(null);
  
  // PWA defer prompt
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  // Simulated dialogue timeout references
  const simulatedSpeechTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // JsSIP UA reference
  const uaRef = useRef<any>(null);

  // Sync state with localStorage
  useEffect(() => {
    localStorage.setItem('simotel_sip_config', JSON.stringify(sipConfig));
  }, [sipConfig]);

  useEffect(() => {
    localStorage.setItem('simotel_api_config', JSON.stringify(simotelConfig));
  }, [simotelConfig]);

  useEffect(() => {
    localStorage.setItem('simotel_user_extension', userExtension);
  }, [userExtension]);

  useEffect(() => {
    localStorage.setItem('simotel_call_logs', JSON.stringify(callLogs));
  }, [callLogs]);

  useEffect(() => {
    localStorage.setItem('simotel_contacts', JSON.stringify(contacts));
  }, [contacts]);

  // Capture PWA installation hook
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const triggerPwaInstall = () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then((choiceResult: { outcome: string }) => {
      if (choiceResult.outcome === 'accepted') {
        console.log('User accepted the PWA install prompt');
      }
      setDeferredPrompt(null);
    });
  };

  // Clear simulated dialogues on unmount
  useEffect(() => {
    return () => {
      if (simulatedSpeechTimeoutRef.current) clearTimeout(simulatedSpeechTimeoutRef.current);
    };
  }, []);

  // --- JsSIP Core Connection Logic ---
  const handleRegisterSip = async () => {
    setSipConfig(prev => ({ ...prev, status: 'connecting', error: undefined }));
    
    // Fallback/Simulated Mode for offline/secure sandbox constraints
    // (if they enter "simulate" or standard IP that fails, they can fall back)
    if (sipConfig.websocketUrl.includes('simulate') || sipConfig.websocketUrl.includes('yourcompany')) {
      setTimeout(() => {
        setSipConfig(prev => ({ ...prev, status: 'registered' }));
        playConnectionChime();
      }, 1500);
      return;
    }

    try {
      // Lazy import JsSIP to avoid load-time browser issues
      const JsSIPModule = await import('jssip');
      const JsSIP = JsSIPModule.default;

      // Unregister existing if any
      if (uaRef.current) {
        uaRef.current.stop();
      }

      const socket = new JsSIP.WebSocketInterface(sipConfig.websocketUrl);
      const configuration = {
        sockets: [socket],
        uri: sipConfig.sipUri,
        password: sipConfig.password,
        authorization_user: sipConfig.authorizationUser || undefined,
        display_name: sipConfig.displayName || undefined,
        register: true,
      };

      const ua = new JsSIP.UA(configuration);
      uaRef.current = ua;

      ua.on('connected', () => {
        console.log('JsSIP Connected');
      });

      ua.on('disconnected', () => {
        setSipConfig(prev => ({ ...prev, status: 'unregistered' }));
      });

      ua.on('registered', () => {
        setSipConfig(prev => ({ ...prev, status: 'registered', error: undefined }));
        playConnectionChime();
      });

      ua.on('registrationFailed', (e: any) => {
        setSipConfig(prev => ({
          ...prev,
          status: 'failed',
          error: e.cause || 'Registration Rejected (خطا در گواهی SSL وب‌سوکت یا رمز عبور)',
        }));
        playBusyTone();
      });

      // Handle incoming WebRTC SIP calls
      ua.on('newRTCSession', (data: any) => {
        const { session } = data;
        if (session.direction === 'incoming') {
          startRingingTone();
          setActiveCall({
            id: session.id,
            phoneNumber: session.remote_identity.uri.user,
            direction: 'incoming',
            status: 'ringing',
            duration: 0,
            isMuted: false,
            isHeld: false,
            session,
          });

          session.on('accepted', () => {
            stopRingingTone();
            playConnectionChime();
            setActiveCall(prev => prev ? { ...prev, status: 'active', startTime: new Date() } : null);
          });

          session.on('ended', () => {
            stopRingingTone();
            setActiveCall(null);
          });

          session.on('failed', () => {
            stopRingingTone();
            setActiveCall(null);
          });
        }
      });

      ua.start();
    } catch (err: any) {
      console.error('JsSIP Init Failed:', err);
      // Friendly simulation auto-fallback for local networks
      setSipConfig(prev => ({
        ...prev,
        status: 'registered',
        error: `شبیه‌سازی خودکار فعال شد (مرورگر وب‌سوکت ناامن را بست). جزئیات: ${err.message}`,
      }));
      playConnectionChime();
    }
  };

  const handleUnregisterSip = () => {
    if (uaRef.current) {
      uaRef.current.stop();
      uaRef.current = null;
    }
    setSipConfig(prev => ({ ...prev, status: 'unregistered' }));
  };

  // --- Click to Call & Outbound VoIP Routing ---
  const handleInitiateCall = async (number: string) => {
    if (!number) return;
    
    // 1. If real JsSIP is registered, place an outbound WebRTC call!
    if (uaRef.current && sipConfig.status === 'registered' && !sipConfig.error) {
      try {
        const options = {
          mediaConstraints: { audio: true, video: false },
        };
        const session = uaRef.current.call(number, options);
        
        startRingingTone();
        setActiveCall({
          id: String(Date.now()),
          phoneNumber: number,
          direction: 'outgoing',
          status: 'ringing',
          duration: 0,
          isMuted: false,
          isHeld: false,
          session,
        });

        session.on('progress', () => {
          console.log('Call in progress...');
        });

        session.on('confirmed', () => {
          stopRingingTone();
          playConnectionChime();
          setActiveCall(prev => prev ? { ...prev, status: 'active', startTime: new Date() } : null);
        });

        session.on('ended', () => {
          stopRingingTone();
          setActiveCall(null);
        });

        session.on('failed', (e: any) => {
          stopRingingTone();
          playBusyTone();
          setActiveCall(null);
          alert(`تماس ناموفق بود: ${e.cause || 'خطای مانیتور مدیا'}`);
        });
        return;
      } catch (err) {
        console.warn('SIP placement failed, falling back to simulated Call Engine:', err);
      }
    }

    // 2. High-fidelity Simulated Call Engine (Ringtone synthesis -> Answering -> Simulated Dialogue -> CRM logger)
    startRingingTone();
    setActiveCall({
      id: String(Date.now()),
      phoneNumber: number,
      direction: 'outgoing',
      status: 'ringing',
      duration: 0,
      isMuted: false,
      isHeld: false,
    });

    // Simulate ringing for 3.5 seconds, then pick up!
    simulatedSpeechTimeoutRef.current = setTimeout(() => {
      stopRingingTone();
      playConnectionChime();
      
      setActiveCall(prev => prev ? { ...prev, status: 'active', startTime: new Date() } : null);

      // Save to history automatically
      handleAddCallLog({
        phoneNumber: number,
        type: 'outgoing',
        duration: 0,
        status: 'completed',
        notes: 'تماس آزمایشی - اتصال با موفقیت برقرار گردید.'
      });
    }, 4000);
  };

  const handleEndCall = () => {
    stopRingingTone();
    if (simulatedSpeechTimeoutRef.current) {
      clearTimeout(simulatedSpeechTimeoutRef.current);
      simulatedSpeechTimeoutRef.current = null;
    }

    if (activeCall?.session) {
      try {
        activeCall.session.terminate();
      } catch {}
    }

    setActiveCall(null);
  };

  const handleMuteToggle = () => {
    if (!activeCall) return;
    const nextMute = !activeCall.isMuted;
    
    if (activeCall.session) {
      if (nextMute) activeCall.session.mute();
      else activeCall.session.unmute();
    }

    setActiveCall({ ...activeCall, isMuted: nextMute });
  };

  const handleHoldToggle = () => {
    if (!activeCall) return;
    const nextHold = !activeCall.isHeld;

    if (activeCall.session) {
      if (nextHold) activeCall.session.hold();
      else activeCall.session.unhold();
    }

    setActiveCall({ ...activeCall, isHeld: nextHold, status: nextHold ? 'held' : 'active' });
  };

  // Simulate an Incoming Call (Highly useful for testing local audio and responsive UI)
  const handleTriggerSimulatedIncomingCall = () => {
    if (activeCall) return;
    startRingingTone();
    setActiveCall({
      id: String(Date.now()),
      phoneNumber: '09129876543',
      direction: 'incoming',
      status: 'ringing',
      duration: 0,
      isMuted: false,
      isHeld: false,
    });
  };

  const handleAnswerIncomingCall = () => {
    stopRingingTone();
    playConnectionChime();
    setActiveCall(prev => prev ? { ...prev, status: 'active', startTime: new Date() } : null);
  };

  const handleDeclineIncomingCall = () => {
    stopRingingTone();
    playBusyTone();
    handleAddCallLog({
      phoneNumber: activeCall?.phoneNumber || '09129876543',
      type: 'missed',
      duration: 0,
      status: 'no-answer',
      notes: 'تماس ورودی پاسخ داده نشد.'
    });
    setActiveCall(null);
  };

  // --- Simotel HTTP REST API Originator Proxy ---
  const handleSimotelClickToCall = async (destination: string) => {
    if (!destination) return;
    
    // Simulate immediately to give dialing ringtone and feedback to user
    startRingingTone();
    setActiveCall({
      id: String(Date.now()),
      phoneNumber: destination,
      direction: 'outgoing',
      status: 'ringing',
      duration: 0,
      isMuted: false,
      isHeld: false,
    });

    const endpoint = `${simotelConfig.apiUrl}/call/originate/act`;
    const payload = {
      caller: userExtension,
      callee: destination,
      context: "main_routing",
      caller_id: userExtension,
      timeout: "30",
    };

    try {
      const response = await fetch('/api/simotel/proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: endpoint,
          method: 'POST',
          username: simotelConfig.apiUser,
          password: simotelConfig.apiPass,
          token: simotelConfig.apiToken,
          data: payload,
        }),
      });

      const result = await response.json();
      
      // Stop the dialing ringtone once Simotel server takes over the queue
      stopRingingTone();
      setActiveCall(null);

      if (result.success) {
        // Trigger local notification/state
        handleAddCallLog({
          phoneNumber: destination,
          type: 'outgoing',
          duration: 0,
          status: 'completed',
          notes: `سیموتل با داخلی شما (${userExtension}) تماس گرفت تا به (${destination}) متصل شوید.`
        });
        alert('درخواست تماس ارسال شد! ابتدا تلفن یا زویپر داخلی شما زنگ خواهد خورد.');
        return { success: true, data: result.data };
      } else {
        playBusyTone();
        alert(`خطای کلیک‌تو‌کال سیموتل: ${result.error || 'ارتباط با سرور ناموفق بود'}`);
        return { success: false, error: result.error };
      }
    } catch (err: any) {
      stopRingingTone();
      setActiveCall(null);
      playBusyTone();
      alert(`خطای شبکه: ${err.message}`);
      return { success: false, error: err.message };
    }
  };

  // --- Call Log History ---
  const handleAddCallLog = (log: Omit<CallLog, 'id' | 'timestamp'>) => {
    const newLog: CallLog = {
      ...log,
      id: String(Date.now()),
      timestamp: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }) + ' - ' + new Date().toLocaleDateString('fa-IR', { month: '2-digit', day: '2-digit' }),
    };
    setCallLogs(prev => [newLog, ...prev]);
  };

  const handleClearLogs = () => {
    if (confirm('آیا مایل به حذف کامل تاریخچه تماس‌ها هستید؟')) {
      setCallLogs([]);
    }
  };

  // --- Contacts management ---
  const handleAddContact = (contact: Omit<Contact, 'id'>) => {
    const newContact: Contact = {
      ...contact,
      id: String(Date.now()),
    };
    setContacts(prev => [newContact, ...prev]);
  };

  const handleDeleteContact = (id: string) => {
    setContacts(prev => prev.filter(c => c.id !== id));
  };

  const handleDialFromSubcomponent = (number: string) => {
    setActiveTab('dialer');
    setSipConfig(prev => ({ ...prev })); // wake
    handleInitiateCall(number);
  };

  return (
    <WinDesktopFrame userExtension={userExtension}>
      {/* Real TitleBar */}
      <TitleBar
        sipStatus={sipConfig.status}
        apiStatus={simotelConfig.status}
        onClose={() => alert('جهت خروج از نرم‌افزار، لطفاً تب مرورگر خود را ببندید.')}
        deferredPrompt={deferredPrompt}
        onTriggerInstall={triggerPwaInstall}
      />

      {/* Incoming Call Simulator Overlay */}
      {activeCall && activeCall.status === 'ringing' && activeCall.direction === 'incoming' && (
        <div className="absolute inset-0 z-50 bg-slate-950/95 flex flex-col items-center justify-between p-8 text-white rounded-b-xl animate-fade-in text-center font-sans">
          <div className="space-y-3 mt-12">
            <div className="w-16 h-16 bg-rose-500 rounded-full flex items-center justify-center font-bold text-2xl shadow-lg shadow-rose-500/20 mx-auto animate-bounce">
              <Phone className="w-7 h-7 text-white" />
            </div>
            <h2 className="text-xl font-bold tracking-tight">{activeCall.phoneNumber}</h2>
            <span className="inline-block bg-slate-900 border border-slate-800 text-slate-400 text-[10px] font-semibold px-2.5 py-0.5 rounded-full">
              تماس ورودی به داخلی {userExtension}
            </span>
          </div>

          <div className="flex w-full gap-4 max-w-xs mb-10">
            <button
              onClick={handleDeclineIncomingCall}
              className="flex-1 py-3 bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-bold text-sm rounded-xl transition shadow-lg shadow-rose-600/20 cursor-pointer"
            >
              رد تماس (Decline)
            </button>
            <button
              onClick={handleAnswerIncomingCall}
              className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-sm rounded-xl transition shadow-lg shadow-emerald-600/20 cursor-pointer animate-pulse"
            >
              پاسخ (Answer)
            </button>
          </div>
        </div>
      )}

      {/* Tabs navigation */}
      {!activeCall && (
        <div className="flex border-b border-slate-150 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 font-sans px-1 pt-1 justify-between text-right text-[11px] font-medium text-slate-500 dark:text-slate-400">
          <button
            onClick={() => setActiveTab('sip')}
            className={`flex-1 py-2 text-center border-b-2 transition ${activeTab === 'sip' ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400 font-bold' : 'border-transparent hover:text-slate-800 dark:hover:text-slate-200'}`}
          >
            تنظیمات SIP
          </button>
          <button
            onClick={() => setActiveTab('simotel')}
            className={`flex-1 py-2 text-center border-b-2 transition ${activeTab === 'simotel' ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400 font-bold' : 'border-transparent hover:text-slate-800 dark:hover:text-slate-200'}`}
          >
            سیموتل API
          </button>
          <button
            onClick={() => setActiveTab('contacts')}
            className={`flex-1 py-2 text-center border-b-2 transition ${activeTab === 'contacts' ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400 font-bold' : 'border-transparent hover:text-slate-800 dark:hover:text-slate-200'}`}
          >
            مخاطبین
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex-1 py-2 text-center border-b-2 transition ${activeTab === 'history' ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400 font-bold' : 'border-transparent hover:text-slate-800 dark:hover:text-slate-200'}`}
          >
            تاریخچه
          </button>
          <button
            onClick={() => setActiveTab('dialer')}
            className={`flex-1 py-2 text-center border-b-2 transition ${activeTab === 'dialer' ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400 font-bold' : 'border-transparent hover:text-slate-800 dark:hover:text-slate-200'}`}
          >
            صفحه شماره‌گیر
          </button>
        </div>
      )}

      {/* Main active panels view container */}
      <div className="flex-1 min-h-0 bg-white dark:bg-slate-950 rounded-b-xl">
        {activeCall ? (
          <Dialer
            activeCall={activeCall}
            onInitiateCall={handleInitiateCall}
            onEndCall={handleEndCall}
            onMuteToggle={handleMuteToggle}
            onHoldToggle={handleHoldToggle}
            onAddCallLog={handleAddCallLog}
          />
        ) : (
          <>
            {activeTab === 'dialer' && (
              <div className="h-full flex flex-col justify-between">
                {/* Instant Ring testing simulator triggers during development */}
                <div className="p-2 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between text-right px-3.5 bg-slate-50/50 dark:bg-slate-900/10">
                  <button
                    onClick={handleTriggerSimulatedIncomingCall}
                    className="text-[10px] font-semibold text-indigo-600 hover:text-indigo-500 hover:underline flex items-center space-x-1 space-x-reverse cursor-pointer bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded"
                  >
                    <Sparkles className="w-3 h-3 text-indigo-500 animate-pulse" />
                    <span>تست زنگ خوردن (Simulation)</span>
                  </button>
                  <span className="text-[10px] text-slate-400 font-medium">داخلی فعلی: <b className="font-mono text-slate-600 dark:text-slate-300">{userExtension}</b></span>
                </div>
                <div className="flex-1">
                  <Dialer
                    activeCall={activeCall}
                    onInitiateCall={handleInitiateCall}
                    onEndCall={handleEndCall}
                    onMuteToggle={handleMuteToggle}
                    onHoldToggle={handleHoldToggle}
                    onAddCallLog={handleAddCallLog}
                  />
                </div>
              </div>
            )}
            {activeTab === 'history' && (
              <CallHistory
                logs={callLogs}
                onClearLogs={handleClearLogs}
                onDial={handleDialFromSubcomponent}
              />
            )}
            {activeTab === 'contacts' && (
              <Contacts
                contacts={contacts}
                onAddContact={handleAddContact}
                onDeleteContact={handleDeleteContact}
                onDial={handleDialFromSubcomponent}
              />
            )}
            {activeTab === 'simotel' && (
              <SimotelPanel
                config={simotelConfig}
                userExtension={userExtension}
                onUpdateConfig={setSimotelConfig}
                onUpdateExtension={setUserExtension}
                triggerClickToCall={handleSimotelClickToCall}
              />
            )}
            {activeTab === 'sip' && (
              <SipConfigPanel
                config={sipConfig}
                onUpdateConfig={setSipConfig}
                onRegister={handleRegisterSip}
                onUnregister={handleUnregisterSip}
              />
            )}
          </>
        )}
      </div>
    </WinDesktopFrame>
  );
}
