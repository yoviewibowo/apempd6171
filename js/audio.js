/* =====================================================================
   APEM PD 6171 — SOFT WEB AUDIO ENGINE
   Calm 8-bit Lo-Fi BGM + Gentle Universal SFX
   ===================================================================== */
const AudioEngine = (() => {
  let ctx = null;
  let sfxEnabled = true;
  let bgmEnabled = false;
  let bgmTimer = null;
  let stepIdx = 0;

  // Melodi pentatonik santai (~86 BPM, nada lembut)
  const melody = [
    261.63, 329.63, 392.00, 329.63,
    293.66, 349.23, 440.00, 349.23,
    261.63, 329.63, 392.00, 523.25,
    440.00, 392.00, 329.63, 293.66,
  ];
  const bass = [
    130.81, null, 130.81, null,
    146.83, null, 146.83, null,
    110.00, null, 130.81, null,
    174.61, null, 146.83, null,
  ];

  function ensureCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function playTone(freq, duration, type = 'triangle', volume = 0.04, cutoff = 1400) {
    const c = ensureCtx();
    if (!c || !freq) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const filter = c.createBiquadFilter();
    const gain = c.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function sfxClick() {
    if (!sfxEnabled) return;
    playTone(540, 0.055, 'triangle', 0.032, 1600);
  }

  function sfxSuccess() {
    if (!sfxEnabled) return;
    playTone(440, 0.08, 'triangle', 0.04, 1800);
    setTimeout(() => playTone(587.33, 0.11, 'triangle', 0.04, 1800), 70);
  }

  function sfxError() {
    if (!sfxEnabled) return;
    playTone(220, 0.12, 'sine', 0.045, 900);
    setTimeout(() => playTone(185, 0.14, 'sine', 0.045, 900), 90);
  }

  function startBgm() {
    if (bgmTimer) return;
    bgmEnabled = true;
    // ~86 BPM (step = 348ms)
    bgmTimer = setInterval(() => {
      if (!bgmEnabled) return;
      const mNote = melody[stepIdx % melody.length];
      const bNote = bass[stepIdx % bass.length];
      playTone(mNote, 0.26, 'triangle', 0.018, 950);
      if (bNote) playTone(bNote, 0.34, 'sine', 0.02, 500);
      stepIdx++;
    }, 348);
  }

  function stopBgm() {
    bgmEnabled = false;
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  return {
    isSfxOn: () => sfxEnabled,
    isBgmOn: () => bgmEnabled,
    toggleSfx: () => { sfxEnabled = !sfxEnabled; if (sfxEnabled) sfxClick(); return sfxEnabled; },
    toggleBgm: () => {
      if (bgmEnabled) stopBgm();
      else startBgm();
      return bgmEnabled;
    },
    click: sfxClick,
    success: sfxSuccess,
    error: sfxError,
  };
})();

// Universal gentle SFX on buttons, tabs, selects, checkboxes, tiles
document.addEventListener('click', (e) => {
  if (e.target.closest('button, .team-pill, .px-tile, .nav-tab')) {
    AudioEngine.click();
  }
});
document.addEventListener('change', (e) => {
  if (e.target.matches('select, input[type="checkbox"], input[type="date"]')) {
    AudioEngine.click();
  }
});
