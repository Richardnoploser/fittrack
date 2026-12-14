(function (global) {
  'use strict';
  global.FitTrack = global.FitTrack || {};

  const { State, Storage, Utils } = global.FitTrack;

  const SettingsUI = {
    isApiKeyVisible: false,

    render() {
      const container = document.getElementById('tab-settings');
      if (!container) return;

      const s = State.data.settings;
      const g = s.goals;
      const loggedDaysCount = Object.keys(State.data.dailyLogs || {}).length;

      container.innerHTML = `
        <!-- Gemini Vision API Key Card -->
        <div class="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-4 space-y-3">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-sm font-bold text-white flex items-center gap-1.5">
                <span class="px-1.5 py-0.5 rounded text-[10px] font-extrabold uppercase accent-bg">AI</span>
                Gemini API Key
              </h3>
              <p class="text-[11px] text-zinc-400 mt-0.5">Dùng model <code class="text-zinc-300">gemini-3.5-flash-lite</code> để phân tích ảnh món ăn. Key chỉ lưu cục bộ trong trình duyệt.</p>
            </div>
          </div>

          <form id="gemini-key-form" class="space-y-2.5">
            <div class="relative flex items-center">
              <input id="input-gemini-key"
                type="${SettingsUI.isApiKeyVisible ? 'text' : 'password'}"
                autocomplete="off"
                placeholder="Dán Gemini API Key (AIza...)"
                value="${Utils.escapeHtml(s.geminiApiKey || '')}"
                class="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-3 pr-20 py-2.5 text-xs font-mono text-white accent-ring" />
              <button id="btn-toggle-api-key" type="button"
                class="absolute right-1.5 px-2.5 py-1 rounded-lg bg-zinc-800 text-[11px] font-semibold text-zinc-300 hover:text-white">
                ${SettingsUI.isApiKeyVisible ? 'Ẩn' : 'Hiện'}
              </button>
            </div>
            <div class="flex gap-2">
              <button type="submit" class="flex-1 py-2 rounded-xl accent-bg text-xs font-extrabold active:scale-[0.99] transition">
                Lưu API Key
              </button>
              ${s.geminiApiKey ? `
                <button id="btn-clear-api-key" type="button" class="px-3 py-2 rounded-xl bg-zinc-800 text-xs font-semibold text-zinc-300 hover:text-rose-400">
                  Xóa Key
                </button>
              ` : ''}
            </div>
          </form>
        </div>

        <!-- Daily Nutrition & Water Goals -->
        <div class="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-4 space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-white">Mục tiêu hàng ngày</h3>
            <button id="btn-calc-cal-from-macro" type="button" class="text-[11px] font-semibold accent-text hover:underline">
              Tính Calo từ Macro
            </button>
          </div>
          <form id="goals-form" class="space-y-3">
            <div class="grid grid-cols-2 gap-2.5">
              <div>
                <label class="block text-[11px] text-zinc-400 mb-1">Mục tiêu Calo (kcal)</label>
                <input id="goal-calories" type="number" min="800" max="8000" required value="${g.calories}"
                  class="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-sm font-bold text-white tnum accent-ring" />
              </div>
              <div>
                <label class="block text-[11px] text-cyan-400 mb-1">Nước uống (ml)</label>
                <input id="goal-water" type="number" step="100" min="500" max="8000" required value="${g.waterMl}"
                  class="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-sm font-bold text-white tnum accent-ring" />
              </div>
            </div>

            <div class="grid grid-cols-3 gap-2">
              <div>
                <label class="block text-[11px] text-sky-400 mb-1">Protein (g)</label>
                <input id="goal-protein" type="number" min="10" max="500" required value="${g.protein}"
                  class="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-sm font-bold text-white tnum accent-ring" />
              </div>
              <div>
                <label class="block text-[11px] text-amber-400 mb-1">Carbs (g)</label>
                <input id="goal-carbs" type="number" min="0" max="1000" required value="${g.carbs}"
                  class="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-sm font-bold text-white tnum accent-ring" />
              </div>
              <div>
                <label class="block text-[11px] text-rose-400 mb-1">Fat (g)</label>
                <input id="goal-fat" type="number" min="10" max="400" required value="${g.fat}"
                  class="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-sm font-bold text-white tnum accent-ring" />
              </div>
            </div>

            <button type="submit" class="w-full py-2.5 rounded-xl accent-bg text-xs font-extrabold active:scale-[0.99] transition">
              Lưu mục tiêu
            </button>
          </form>
        </div>

        <!-- Theme Accent Selector -->
        <div class="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-4 space-y-3">
          <h3 class="text-sm font-bold text-white">Màu điểm nhấn giao diện (Dark Mode)</h3>
          <div class="grid grid-cols-2 gap-2.5">
            <button type="button" data-accent-pick="neon"
              class="p-3 rounded-xl border flex items-center gap-2.5 transition ${s.accentColor === 'neon' ? 'border-lime-400 bg-lime-400/10' : 'border-zinc-800 bg-zinc-950'}">
              <span class="w-5 h-5 rounded-full bg-lime-400 shrink-0"></span>
              <span class="text-xs font-bold text-white">Xanh Neon</span>
            </button>
            <button type="button" data-accent-pick="orange"
              class="p-3 rounded-xl border flex items-center gap-2.5 transition ${s.accentColor === 'orange' ? 'border-orange-500 bg-orange-500/10' : 'border-zinc-800 bg-zinc-950'}">
              <span class="w-5 h-5 rounded-full bg-orange-500 shrink-0"></span>
              <span class="text-xs font-bold text-white">Cam Thể Thao</span>
            </button>
          </div>
        </div>

        <!-- Backup & Restore JSON -->
        <div class="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-4 space-y-3">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-sm font-bold text-white">Sao lưu & Khôi phục dữ liệu</h3>
              <p class="text-[11px] text-zinc-400 mt-0.5 tnum">Đang lưu trữ <strong class="text-zinc-200">${loggedDaysCount}</strong> ngày nhật ký trên thiết bị này.</p>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button id="btn-export-json" type="button"
              class="py-2.5 px-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-xs font-bold text-white flex items-center justify-center gap-2 active:scale-[0.99] transition">
              <svg class="w-4 h-4 accent-text" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              <span>Xuất dữ liệu (Backup JSON)</span>
            </button>

            <label for="input-restore-json"
              class="cursor-pointer py-2.5 px-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-xs font-bold text-white flex items-center justify-center gap-2 active:scale-[0.99] transition">
              <svg class="w-4 h-4 text-sky-400" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              <span>Nhập dữ liệu (Restore JSON)</span>
            </label>
            <input id="input-restore-json" type="file" accept=".json,application/json" class="hidden" />
          </div>

          <div class="pt-2 border-t border-zinc-800/80">
            <button id="btn-reset-all" type="button" class="w-full py-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold hover:bg-rose-500/20 transition">
              Xóa toàn bộ dữ liệu trên trình duyệt
            </button>
          </div>
        </div>
      `;

      // Bind Gemini API Key
      const toggleBtn = document.getElementById('btn-toggle-api-key');
      if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
          SettingsUI.isApiKeyVisible = !SettingsUI.isApiKeyVisible;
          const inp = document.getElementById('input-gemini-key');
          if (inp) inp.type = SettingsUI.isApiKeyVisible ? 'text' : 'password';
          toggleBtn.textContent = SettingsUI.isApiKeyVisible ? 'Ẩn' : 'Hiện';
        });
      }

      const keyForm = document.getElementById('gemini-key-form');
      if (keyForm) {
        keyForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const val = document.getElementById('input-gemini-key').value.trim();
          State.data.settings.geminiApiKey = val;
          State.persist();
          Utils.showToast(val ? 'Đã lưu Gemini API Key!' : 'Đã xóa Gemini API Key!', 'success');
        });
      }

      const clearKeyBtn = document.getElementById('btn-clear-api-key');
      if (clearKeyBtn) {
        clearKeyBtn.addEventListener('click', () => {
          State.data.settings.geminiApiKey = '';
          State.persist();
          Utils.showToast('Đã xóa Gemini API Key', 'info');
        });
      }

      // Bind Calc Calo helper
      const calcBtn = document.getElementById('btn-calc-cal-from-macro');
      if (calcBtn) {
        calcBtn.addEventListener('click', () => {
          const p = Number(document.getElementById('goal-protein').value) || 0;
          const c = Number(document.getElementById('goal-carbs').value) || 0;
          const f = Number(document.getElementById('goal-fat').value) || 0;
          document.getElementById('goal-calories').value = Math.round(p * 4 + c * 4 + f * 9);
        });
      }

      // Bind Goals Form
      const goalsForm = document.getElementById('goals-form');
      if (goalsForm) {
        goalsForm.addEventListener('submit', (e) => {
          e.preventDefault();
          State.data.settings.goals = {
            calories: Math.max(800, Number(document.getElementById('goal-calories').value) || 2200),
            waterMl: Math.max(500, Number(document.getElementById('goal-water').value) || 2500),
            protein: Math.max(10, Number(document.getElementById('goal-protein').value) || 150),
            carbs: Math.max(0, Number(document.getElementById('goal-carbs').value) || 230),
            fat: Math.max(10, Number(document.getElementById('goal-fat').value) || 70)
          };
          State.persist();
          Utils.showToast('Đã cập nhật mục tiêu hàng ngày!');
        });
      }

      // Bind Accent color
      container.querySelectorAll('[data-accent-pick]').forEach((btn) => {
        btn.addEventListener('click', () => {
          State.data.settings.accentColor = btn.getAttribute('data-accent-pick');
          State.persist();
          Utils.showToast('Đã đổi màu giao diện!');
        });
      });

      // Bind Export JSON
      const exportBtn = document.getElementById('btn-export-json');
      if (exportBtn) {
        exportBtn.addEventListener('click', () => {
          Storage.exportBackupJson(State.data);
          Utils.showToast('Đã tải xuống file sao lưu JSON!');
        });
      }

      // Bind Restore JSON
      const restoreInput = document.getElementById('input-restore-json');
      if (restoreInput) {
        restoreInput.addEventListener('change', (e) => {
          const file = e.target.files && e.target.files[0];
          e.target.value = '';
          if (!file) return;

          const reader = new FileReader();
          reader.onload = (ev) => {
            try {
              const rawObj = JSON.parse(ev.target.result);
              const validated = Storage.validateBackupObject(rawObj);
              const dayCount = Object.keys(validated.dailyLogs || {}).length;
              const customFoodsCount = (validated.customFoods || []).length;
              const customExCount = (validated.customExercises || []).length;

              Utils.openModal('Xác nhận khôi phục dữ liệu', `
                <div class="space-y-3 text-xs text-zinc-300">
                  <p>File sao lưu hợp lệ. Dữ liệu hiện tại trên trình duyệt sẽ được thay thế bằng bản sao lưu này:</p>
                  <div class="bg-zinc-950 border border-zinc-800 rounded-xl p-3 space-y-1 tnum">
                    <div>• Số ngày nhật ký: <strong class="text-white">${dayCount} ngày</strong></div>
                    <div>• Món ăn tự tạo: <strong class="text-white">${customFoodsCount} món</strong></div>
                    <div>• Bài tập tự tạo: <strong class="text-white">${customExCount} bài</strong></div>
                  </div>
                  <div class="grid grid-cols-2 gap-2 pt-1">
                    <button type="button" id="restore-cancel" class="py-2.5 rounded-xl bg-zinc-800 font-bold text-white">Hủy</button>
                    <button type="button" id="restore-confirm" class="py-2.5 rounded-xl accent-bg font-extrabold">Khôi phục ngay</button>
                  </div>
                </div>
              `, (body) => {
                body.querySelector('#restore-cancel').addEventListener('click', () => Utils.closeModal());
                body.querySelector('#restore-confirm').addEventListener('click', () => {
                  State.data = validated;
                  State.persist();
                  Utils.closeModal();
                  Utils.showToast('Khôi phục dữ liệu thành công!');
                });
              });
            } catch (err) {
              Utils.showToast(err.message || 'File JSON không hợp lệ!', 'error');
            }
          };
          reader.readAsText(file);
        });
      }

      // Bind Reset All
      const resetBtn = document.getElementById('btn-reset-all');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          Utils.openModal('Xóa toàn bộ dữ liệu?', `
            <div class="space-y-3 text-xs text-zinc-300">
              <p class="text-rose-300">Hành động này sẽ xóa sạch toàn bộ nhật ký ăn uống, lịch tập, mục tiêu và API Key trên trình duyệt này. Hãy chắc chắn bạn đã Backup JSON trước nếu cần.</p>
              <div class="grid grid-cols-2 gap-2">
                <button type="button" id="reset-cancel" class="py-2.5 rounded-xl bg-zinc-800 font-bold text-white">Hủy</button>
                <button type="button" id="reset-confirm" class="py-2.5 rounded-xl bg-rose-600 font-extrabold text-white">Xóa vĩnh viễn</button>
              </div>
            </div>
          `, (body) => {
            body.querySelector('#reset-cancel').addEventListener('click', () => Utils.closeModal());
            body.querySelector('#reset-confirm').addEventListener('click', () => {
              State.data = Storage.resetAll();
              State.notify();
              Utils.closeModal();
              Utils.showToast('Đã đặt lại toàn bộ dữ liệu', 'info');
            });
          });
        });
      }
    }
  };

  global.FitTrack.SettingsUI = SettingsUI;
})(window);
