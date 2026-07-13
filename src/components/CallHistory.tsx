import React, { useState } from 'react';
import { CallLog } from '../types';
import { Phone, PhoneIncoming, PhoneOutgoing, PhoneMissed, Search, Trash2, Calendar, Clock, MessageSquare } from 'lucide-react';

interface CallHistoryProps {
  logs: CallLog[];
  onClearLogs: () => void;
  onDial: (number: string) => void;
}

export default function CallHistory({ logs, onClearLogs, onDial }: CallHistoryProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredLogs = logs.filter(log =>
    log.phoneNumber.includes(searchTerm) ||
    (log.notes && log.notes.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const formatDuration = (seconds: number) => {
    if (seconds === 0) return '---';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getLogIcon = (type: CallLog['type']) => {
    switch (type) {
      case 'incoming': return <PhoneIncoming className="w-4 h-4 text-emerald-500" />;
      case 'outgoing': return <PhoneOutgoing className="w-4 h-4 text-blue-500" />;
      case 'missed': return <PhoneMissed className="w-4 h-4 text-rose-500" />;
    }
  };

  const getLogTypeLabel = (type: CallLog['type']) => {
    switch (type) {
      case 'incoming': return 'ورودی';
      case 'outgoing': return 'خروجی';
      case 'missed': return 'موفق نشده (Missed)';
    }
  };

  return (
    <div id="call-history-panel" className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans p-4 space-y-3">
      {/* Search and Action Bar */}
      <div className="flex gap-2">
        {logs.length > 0 && (
          <button
            type="button"
            onClick={onClearLogs}
            className="p-2 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-500 rounded-lg transition"
            title="پاک کردن تاریخچه"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
        <div className="relative flex-1">
          <Search className="absolute right-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="جستجو در تاریخچه یا یادداشت‌ها..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-right text-xs pl-3 pr-9 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Logs Table / List */}
      <div className="flex-1 overflow-y-auto space-y-2">
        {filteredLogs.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 text-xs py-8">
            <Clock className="w-8 h-8 text-slate-300 dark:text-slate-700 mb-2" />
            <span>هیچ تماسی ثبت نشده است</span>
          </div>
        ) : (
          filteredLogs.map((log) => (
            <div
              key={log.id}
              className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 p-3 rounded-xl hover:border-indigo-400 dark:hover:border-indigo-600 transition shadow-sm relative group text-right"
            >
              {/* Top Row: Icon + Number + Redial Button */}
              <div className="flex items-center justify-between">
                {/* Redial Button */}
                <button
                  type="button"
                  onClick={() => onDial(log.phoneNumber)}
                  className="p-1.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 rounded-lg transition active:scale-95 cursor-pointer"
                  title="تماس مجدد"
                >
                  <Phone className="w-3.5 h-3.5" />
                </button>

                {/* Info and Type */}
                <div className="flex items-center space-x-2 space-x-reverse">
                  <div className="text-right">
                    <span className="font-semibold text-sm font-mono tracking-wide block text-slate-800 dark:text-slate-100 select-all">
                      {log.phoneNumber}
                    </span>
                    <div className="flex items-center justify-end space-x-1.5 space-x-reverse text-[10px] text-slate-400 dark:text-slate-500">
                      <span>مدت: {formatDuration(log.duration)}</span>
                      <span>•</span>
                      <span>{getLogTypeLabel(log.type)}</span>
                      <span>•</span>
                      <span>{log.timestamp}</span>
                    </div>
                  </div>
                  <div className="p-2 bg-slate-50 dark:bg-slate-950 rounded-lg shrink-0">
                    {getLogIcon(log.type)}
                  </div>
                </div>
              </div>

              {/* Call Notes indicator */}
              {log.notes && (
                <div className="mt-2 pt-2 border-t border-slate-50 dark:border-slate-850/50 flex items-start space-x-1.5 space-x-reverse text-xs text-slate-600 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-950/30 p-2 rounded-md">
                  <MessageSquare className="w-3.5 h-3.5 text-indigo-400 mt-0.5 shrink-0" />
                  <span className="text-right leading-relaxed select-text">{log.notes}</span>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
