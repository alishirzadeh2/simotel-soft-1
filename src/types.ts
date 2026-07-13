export interface SipConfig {
  websocketUrl: string;
  sipUri: string; // e.g. sip:101@192.168.1.10
  password?: string;
  authorizationUser?: string;
  displayName?: string;
  status: 'unregistered' | 'connecting' | 'registered' | 'failed';
  error?: string;
}

export interface SimotelApiConfig {
  apiUrl: string; // e.g. http://192.168.1.10/api/v4
  serverHost?: string; // e.g. 192.168.1.100
  authMode?: 'basic' | 'token'; // 'basic' or 'token'
  apiUser: string;
  apiPass: string;
  apiToken?: string;
  status: 'idle' | 'testing' | 'success' | 'error';
  errorMessage?: string;
}

export interface CallLog {
  id: string;
  phoneNumber: string;
  type: 'incoming' | 'outgoing' | 'missed';
  timestamp: string;
  duration: number; // in seconds
  status: 'completed' | 'busy' | 'no-answer' | 'failed';
  notes?: string;
}

export interface Contact {
  id: string;
  name: string;
  phoneNumber: string;
  email?: string;
  company?: string;
  notes?: string;
}

export interface ActiveCall {
  id: string;
  phoneNumber: string;
  direction: 'incoming' | 'outgoing';
  status: 'ringing' | 'connecting' | 'active' | 'held' | 'ended';
  startTime?: Date;
  duration: number; // in seconds
  isMuted: boolean;
  isHeld: boolean;
  session?: any; // JsSIP RTCSession reference
}
