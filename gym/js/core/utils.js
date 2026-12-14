(function (global) {
  'use strict';
  global.FitTrack = global.FitTrack || {};

  const Utils = {
    getTodayStr() {
      const now = new Date();
      return Utils.formatDateStr(now);
    },

    formatDateStr(date) {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, '0');
      const d = String(date.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    },

    shiftDateStr(dateStr, deltaDays) {
      const [y, m, d] = dateStr.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      dt.setDate(dt.getDate() + deltaDays);
      return Utils.formatDateStr(dt);
    },

    getFriendlyDateLabel(dateStr) {
      const today = Utils.getTodayStr();
      if (dateStr === today) return 'Hôm nay';
      if (dateStr === Utils.shiftDateStr(today, -1)) return 'Hôm qua';
      if (dateStr === Utils.shiftDateStr(today, 1)) return 'Ngày mai';
      const [y, m, d] = dateStr.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      const weekdays = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
      return `${weekdays[dt.getDay()]}, ${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`;
    },

    formatShortDate(dateStr) {
      const [, m, d] = dateStr.split('-');
      return `${d}/${m}`;
    },

    uid(prefix = 'id') {
      return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    },

    round1(num) {
      return Math.round((Number(num) || 0) * 10) / 10;
    },

    round0(num) {
      return Math.round(Number(num) || 0);
    },

    escapeHtml(str) {
      return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    },

    formatSeconds(sec) {
      const s = Math.max(0, Math.floor(sec));
      const mm = String(Math.floor(s / 60)).padStart(2, '0');
      const ss = String(s % 60).padStart(2, '0');
      return `${mm}:${ss}`;
    },

    showToast(message, type = 'success') {
      const container = document.getElementById('toast-container');
      if (!container) return;
      const el = document.createElement('div');
      const styleMap = {
        success: 'bg-zinc-900 border-lime-400/60 text-zinc-100',
        error: 'bg-rose-950/95 border-rose-500/70 text-rose-100',
        info: 'bg-zinc-900 border-zinc-700 text-zinc-100'
      };
      el.className = `pointer-events-auto border rounded-xl px-4 py-2.5 text-xs font-semibold shadow-xl backdrop-blur-md transition-all duration-200 ${styleMap[type] || styleMap.info}`;
      el.textContent = message;
      container.appendChild(el);
      setTimeout(() => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(-6px)';
        setTimeout(() => el.remove(), 220);
      }, 2400);
    },

    openModal(title, htmlContent, onMount) {
      const backdrop = document.getElementById('modal-backdrop');
      const titleEl = document.getElementById('modal-title');
      const bodyEl = document.getElementById('modal-body');
      if (!backdrop || !titleEl || !bodyEl) return;

      titleEl.textContent = title;
      bodyEl.innerHTML = htmlContent;
      backdrop.classList.remove('hidden');
      document.body.classList.add('overflow-hidden');
      if (typeof onMount === 'function') {
        onMount(bodyEl);
      }
    },

    closeModal() {
      const backdrop = document.getElementById('modal-backdrop');
      const bodyEl = document.getElementById('modal-body');
      if (!backdrop) return;
      backdrop.classList.add('hidden');
      if (bodyEl) bodyEl.innerHTML = '';
      document.body.classList.remove('overflow-hidden');
    },

    // Phát âm thanh bíp ngắn qua Web Audio API khi hết giờ nghỉ
    playBeep() {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const playTone = (startOffset, freq) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);
          gain.gain.setValueAtTime(0.18, ctx.currentTime + startOffset);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startOffset + 0.18);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(ctx.currentTime + startOffset);
          osc.stop(ctx.currentTime + startOffset + 0.2);
        };
        playTone(0, 880);
        playTone(0.24, 880);
        playTone(0.48, 1174);
        if (navigator.vibrate) {
          navigator.vibrate([180, 100, 180]);
        }
      } catch (e) {
        // Bỏ qua nếu trình duyệt chặn audio
      }
    },

    // Nén ảnh trên trình duyệt qua Canvas và chuyển sang Base64 JPEG
    compressImageToBase64(file, maxDimension = 1024, quality = 0.78) {
      return new Promise((resolve, reject) => {
        if (!file || !file.type.startsWith('image/')) {
          reject(new Error('Vui lòng chọn một tệp hình ảnh hợp lệ.'));
          return;
        }
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh.'));
        reader.onload = (ev) => {
          const img = new Image();
          img.onerror = () => reject(new Error('Không thể giải mã hình ảnh.'));
          img.onload = () => {
            let { width, height } = img;
            if (width > maxDimension || height > maxDimension) {
              if (width >= height) {
                height = Math.round((height * maxDimension) / width);
                width = maxDimension;
              } else {
                width = Math.round((width * maxDimension) / height);
                height = maxDimension;
              }
            }
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);
            const dataUrl = canvas.toDataURL('image/jpeg', quality);
            const base64 = dataUrl.split(',')[1];
            resolve({
              dataUrl,
              base64,
              mimeType: 'image/jpeg',
              width,
              height
            });
          };
          img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
      });
    }
  };

  global.FitTrack.Utils = Utils;
})(window);
