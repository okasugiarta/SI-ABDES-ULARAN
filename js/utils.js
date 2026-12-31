/* SI-ABDES Ularan — Utilitas Umum, Format Tanggal WITA, Toast/Confirm & Web Audio API */
(function (S) {
  'use strict';

  function esc(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getWitaParts(dateObj = new Date()) {
    const fmtDate = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
    const fmtTime = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    const fmtReadable = new Intl.DateTimeFormat('id-ID', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const isoDate = fmtDate.format(dateObj);
    return {
      isoDate,
      year: Number(isoDate.slice(0, 4)),
      month: Number(isoDate.slice(5, 7)),
      timeStr: fmtTime.format(dateObj),
      hhmm: fmtTime.format(dateObj).slice(0, 5),
      readableDate: fmtReadable.format(dateObj)
    };
  }

  function pad2(n) { return String(n).padStart(2, '0'); }

  function colLetter(index1Based) {
    let n = index1Based;
    let s = '';
    while (n > 0) {
      const mod = (n - 1) % 26;
      s = String.fromCharCode(65 + mod) + s;
      n = Math.floor((n - mod) / 26);
    }
    return s;
  }

  function getDefaultLogoSVG() {
    return `<svg viewBox="0 0 64 64" class="w-10 h-10" aria-hidden="true">
      <path d="M32 4 L56 14 L52 40 C48 52 38 58 32 60 C26 58 16 52 12 40 L8 14 Z" fill="#065f46" stroke="#f59e0b" stroke-width="2.5"/>
      <path d="M32 10 L50 18 L47 39 C44 48 36 53 32 55 C28 53 20 48 17 39 L14 18 Z" fill="none" stroke="#fef3c7" stroke-width="1"/>
      <circle cx="32" cy="27" r="8" fill="#f59e0b"/>
      <path d="M22 42 Q32 34 42 42" fill="none" stroke="#fef3c7" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M26 47 L38 47" stroke="#f59e0b" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`;
  }

  function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const colors = {
      success: 'bg-emerald-800 text-white border-emerald-600',
      error: 'bg-red-700 text-white border-red-500',
      warning: 'bg-amber-600 text-white border-amber-400',
      info: 'bg-slate-900 text-white border-slate-700'
    };
    const el = document.createElement('div');
    el.className = `pointer-events-auto px-4 py-3 rounded-xl border shadow-lg text-xs font-semibold transition-all duration-300 ${colors[type] || colors.info}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      setTimeout(() => el.remove(), 300);
    }, 3200);
  }

  function showConfirm(title, message, onOk) {
    document.getElementById('confirm-title').textContent = title;
    document.getElementById('confirm-message').textContent = message;
    S.runtime.confirmCallback = onOk;
    document.getElementById('modal-confirm').classList.remove('hidden');
  }

  /* ================= WEB AUDIO ================= */
  let audioCtx = null;
  function playTone(freq, duration, startOffset = 0, type = 'sine', gainVal = 0.14) {
    if (S.state.settings.audioMuted) return;
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        audioCtx = new Ctx();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(gainVal, audioCtx.currentTime + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + startOffset + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(audioCtx.currentTime + startOffset);
      osc.stop(audioCtx.currentTime + startOffset + duration);
    } catch (e) {}
  }
  const S.utils.playSuccess = () => { S.utils.playTone(659.25, 0.12, 0); S.utils.playTone(880, 0.18, 0.13); };
  const S.utils.playLate = () => { S.utils.playTone(520, 0.16, 0, 'triangle'); S.utils.playTone(440, 0.22, 0.18, 'triangle'); };
  const S.utils.playError = () => { S.utils.playTone(220, 0.28, 0, 'sawtooth', 0.11); };

  S.utils = {
    esc,
    getWitaParts,
    pad2,
    colLetter,
    getDefaultLogoSVG,
    showToast,
    showConfirm,
    playTone,
    playSuccess,
    playLate,
    playError
  };
})(window.SIABDES = window.SIABDES || {});
