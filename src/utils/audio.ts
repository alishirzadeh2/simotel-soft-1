// Dual-Tone Multi-Frequency (DTMF) mapping for standard keypad buttons
const DTMF_FREQS: Record<string, [number, number]> = {
  '1': [697, 1209],
  '2': [697, 1336],
  '3': [697, 1477],
  '4': [770, 1209],
  '5': [770, 1336],
  '6': [770, 1477],
  '7': [852, 1209],
  '8': [852, 1336],
  '9': [852, 1477],
  '*': [941, 1209],
  '0': [941, 1336],
  '#': [941, 1477],
};

let audioCtx: AudioContext | null = null;
let ringtoneInterval: NodeJS.Timeout | null = null;
let ringingOscillators: { osc1: OscillatorNode; osc2: OscillatorNode; gain: GainNode }[] = [];

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Plays a keypad DTMF tone.
 */
export function playDTMF(digit: string, durationMs: number = 150) {
  try {
    const freqs = DTMF_FREQS[digit];
    if (!freqs) return;

    const ctx = getAudioContext();
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc1.frequency.value = freqs[0];
    osc2.frequency.value = freqs[1];

    // Soft click-free envelope
    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.02);
    gainNode.gain.setValueAtTime(0.12, ctx.currentTime + (durationMs / 1000) - 0.02);
    gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + (durationMs / 1000));

    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc1.start();
    osc2.start();

    osc1.stop(ctx.currentTime + (durationMs / 1000));
    osc2.stop(ctx.currentTime + (durationMs / 1000));
  } catch (error) {
    console.warn('Failed to play DTMF audio tone:', error);
  }
}

/**
 * Starts a realistic SIP Ringing tone (simulating ringing state during outgoing call).
 */
export function startRingingTone() {
  try {
    stopRingingTone();
    const ctx = getAudioContext();

    const playRingCycle = () => {
      // European/Standard Ringing Tone: 400Hz + 450Hz mixed, 1 second on, 3 seconds off
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc1.frequency.value = 400;
      osc2.frequency.value = 450;

      gainNode.gain.setValueAtTime(0, ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 0.05);
      gainNode.gain.setValueAtTime(0.08, ctx.currentTime + 1.5);
      gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.6);

      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc1.start();
      osc2.start();

      osc1.stop(ctx.currentTime + 1.8);
      osc2.stop(ctx.currentTime + 1.8);

      const ringItem = { osc1, osc2, gain: gainNode };
      ringingOscillators.push(ringItem);

      // Clean reference after playing
      setTimeout(() => {
        ringingOscillators = ringingOscillators.filter(item => item !== ringItem);
      }, 2000);
    };

    // Immediate and then every 4 seconds
    playRingCycle();
    ringtoneInterval = setInterval(playRingCycle, 4000);
  } catch (error) {
    console.warn('Failed to start ringing tone:', error);
  }
}

/**
 * Stops any ongoing ringing tone.
 */
export function stopRingingTone() {
  if (ringtoneInterval) {
    clearInterval(ringtoneInterval);
    ringtoneInterval = null;
  }
  ringingOscillators.forEach(item => {
    try {
      item.gain.disconnect();
      item.osc1.stop();
      item.osc2.stop();
    } catch {}
  });
  ringingOscillators = [];
}

/**
 * Plays a pleasant connection chime.
 */
export function playConnectionChime() {
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
    osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.2); // G5

    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.05);
    gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.3);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.45);
  } catch {}
}

/**
 * Plays an error or busy signal.
 */
export function playBusyTone() {
  try {
    const ctx = getAudioContext();
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc1.frequency.value = 480;
    osc2.frequency.value = 620;

    // Standard North American busy signal: 480Hz + 620Hz, 0.5s on, 0.5s off
    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.1, ctx.currentTime + 0.02);
    gainNode.gain.setValueAtTime(0.1, ctx.currentTime + 0.4);
    gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.45);

    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc1.start();
    osc2.start();

    osc1.stop(ctx.currentTime + 0.5);
    osc2.stop(ctx.currentTime + 0.5);
  } catch {}
}
