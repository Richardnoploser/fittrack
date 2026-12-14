(function (global) {
  'use strict';
  global.FitTrack = global.FitTrack || {};

  const { State, Utils } = global.FitTrack;

  const OverviewUI = {
    render() {
      const container = document.getElementById('tab-overview');
      if (!container) return;

      const dateStr = State.selectedDate;
      const dayLog = State.getDayLog(dateStr);
      const goals = State.data.settings.goals;
      const nut = State.getNutritionTotals(dateStr);
      const wk = State.getWorkoutStats(dateStr);
      const latestWeight = State.getLatestRecordedWeight(dateStr);
      const trend = State.get7DayTrend(dateStr);

      const calPct = Math.min(100, Math.round((nut.calories / Math.max(1, goals.calories)) * 100));
      const waterPct = Math.min(100, Math.round((nut.waterMl / Math.max(1, goals.waterMl)) * 100));
      const remainingCal = goals.calories - nut.calories;

      const maxCalInTrend = Math.max(goals.calories, ...trend.map((d) => d.calories), 1);

      container.innerHTML = `
        <!-- Hero Quick Stats Grid -->
        <div class="grid grid-cols-2 gap-3">
          <!-- Calories Summary Card -->
          <div data-goto-tab="nutrition" class="cursor-pointer bg-zinc-900/90 border border-zinc-800 rounded-2xl p-3.5 hover:border-zinc-700 active:scale-[0.99] transition">
            <div class="flex items-center justify-between mb-1.5">
              <span class="text-xs font-medium text-zinc-400">Calo hôm nay</span>
              <span class="text-[11px] font-bold accent-text tnum">${calPct}%</span>
            </div>
            <div class="text-2xl font-extrabold tnum tracking-tight">${nut.calories} <span class="text-xs font-medium text-zinc-400">kcal</span></div>
            <div class="w-full h-1.5 bg-zinc-800 rounded-full mt-2 overflow-hidden">
              <div class="h-full accent-bg rounded-full transition-all" style="width:${calPct}%"></div>
            </div>
            <div class="text-[11px] text-zinc-400 mt-1.5 tnum">
              ${remainingCal >= 0 ? `Còn lại ${remainingCal} kcal` : `Vượt ${Math.abs(remainingCal)} kcal`}
            </div>
          </div>

          <!-- Workout Summary Card -->
          <div data-goto-tab="workout" class="cursor-pointer bg-zinc-900/90 border border-zinc-800 rounded-2xl p-3.5 hover:border-zinc-700 active:scale-[0.99] transition">
            <div class="flex items-center justify-between mb-1.5">
              <span class="text-xs font-medium text-zinc-400">Tập Gym</span>
              <span class="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 tnum">${wk.completedSets}/${wk.totalSets} hiệp</span>
            </div>
            <div class="text-2xl font-extrabold tnum tracking-tight">${wk.exerciseCount} <span class="text-xs font-medium text-zinc-400">bài</span></div>
            <div class="text-[11px] text-zinc-400 mt-2 tnum">
              Tổng tạ: <span class="text-zinc-200 font-semibold">${wk.totalVolumeKg.toLocaleString('vi-VN')} kg</span>
            </div>
            <div class="text-[11px] accent-text font-medium mt-0.5">
              ${wk.exerciseCount > 0 ? 'Xem chi tiết buổi tập →' : '+ Bắt đầu buổi tập →'}
            </div>
          </div>
        </div>

        <!-- Quick Macros & Water Strip -->
        <div class="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-4 space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-xs font-bold uppercase tracking-wider text-zinc-400">Chỉ số Macro & Nước</h3>
            <span class="text-[11px] text-zinc-400 tnum">Mục tiêu: P ${goals.protein}g • C ${goals.carbs}g • F ${goals.fat}g</span>
          </div>
          <div class="grid grid-cols-3 gap-2 text-center">
            <div class="bg-zinc-950/70 border border-zinc-800/80 rounded-xl py-2 px-1">
              <div class="text-[11px] text-sky-400 font-semibold">Protein</div>
              <div class="text-sm font-bold tnum mt-0.5">${nut.protein}<span class="text-[10px] text-zinc-500">/${goals.protein}g</span></div>
            </div>
            <div class="bg-zinc-950/70 border border-zinc-800/80 rounded-xl py-2 px-1">
              <div class="text-[11px] text-amber-400 font-semibold">Carbs</div>
              <div class="text-sm font-bold tnum mt-0.5">${nut.carbs}<span class="text-[10px] text-zinc-500">/${goals.carbs}g</span></div>
            </div>
            <div class="bg-zinc-950/70 border border-zinc-800/80 rounded-xl py-2 px-1">
              <div class="text-[11px] text-rose-400 font-semibold">Fat</div>
              <div class="text-sm font-bold tnum mt-0.5">${nut.fat}<span class="text-[10px] text-zinc-500">/${goals.fat}g</span></div>
            </div>
          </div>

          <!-- Quick Water Bar -->
          <div class="flex items-center justify-between pt-1 border-t border-zinc-800/70">
            <div>
              <div class="text-xs font-semibold text-cyan-400">Nước uống: <span class="tnum text-white">${nut.waterMl} ml</span> <span class="text-zinc-500 font-normal">/ ${goals.waterMl} ml (${waterPct}%)</span></div>
            </div>
            <button id="ov-quick-water" type="button" class="px-3 py-1.5 rounded-xl bg-cyan-500/15 border border-cyan-500/40 text-cyan-300 text-xs font-bold hover:bg-cyan-500/25 active:scale-95 transition">
              +${State.data.settings.waterStepMl}ml
            </button>
          </div>
        </div>

        <!-- Body Metrics Form -->
        <div class="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-4 space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-white">Chỉ số cơ thể (${Utils.getFriendlyDateLabel(dateStr)})</h3>
            ${latestWeight ? `<span class="text-[11px] text-zinc-400 tnum">Gần nhất: <strong class="text-zinc-200">${latestWeight.weightKg} kg</strong></span>` : ''}
          </div>
          <form id="body-metrics-form" class="space-y-2.5">
            <div class="grid grid-cols-2 gap-2.5">
              <div>
                <label class="block text-[11px] text-zinc-400 mb-1">Cân nặng (kg)</label>
                <input id="input-body-weight" type="number" step="0.1" min="20" max="300" placeholder="VD: 70.5"
                  value="${dayLog.body.weightKg !== null && dayLog.body.weightKg !== undefined ? dayLog.body.weightKg : ''}"
                  class="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-sm text-white tnum accent-ring" />
              </div>
              <div>
                <label class="block text-[11px] text-zinc-400 mb-1">% Mỡ cơ thể (tuỳ chọn)</label>
                <input id="input-body-fat" type="number" step="0.1" min="3" max="60" placeholder="VD: 16.5"
                  value="${dayLog.body.bodyFatPct !== null && dayLog.body.bodyFatPct !== undefined ? dayLog.body.bodyFatPct : ''}"
                  class="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-sm text-white tnum accent-ring" />
              </div>
            </div>
            <div>
              <label class="block text-[11px] text-zinc-400 mb-1">Ghi chú hôm nay</label>
              <input id="input-body-note" type="text" placeholder="Cảm giác tập luyện, giấc ngủ, năng lượng..."
                value="${Utils.escapeHtml(dayLog.body.note || '')}"
                class="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-sm text-white accent-ring" />
            </div>
            <button type="submit" class="w-full py-2.5 rounded-xl font-bold text-xs accent-bg active:scale-[0.99] transition">
              Lưu chỉ số cơ thể
            </button>
          </form>
        </div>

        <!-- 7-Day Calories Trend Chart -->
        <div class="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-4 space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-white">Xu hướng 7 ngày gần nhất</h3>
            <span class="text-[11px] text-zinc-400">Calo & Buổi tập</span>
          </div>
          <div class="grid grid-cols-7 gap-1.5 items-end h-28 pt-3">
            ${trend.map((d) => {
              const hPct = d.calories > 0 ? Math.max(8, Math.round((d.calories / maxCalInTrend) * 100)) : 4;
              const isSelected = d.date === dateStr;
              return `
                <button type="button" data-select-trend-date="${d.date}" class="flex flex-col items-center gap-1 h-full justify-end group">
                  <span class="text-[9px] text-zinc-400 tnum">${d.calories > 0 ? d.calories : ''}</span>
                  <div class="w-full max-w-[26px] rounded-t-md transition-all ${d.calories > 0 ? (isSelected ? 'accent-bg' : 'bg-zinc-700 group-hover:bg-zinc-600') : 'bg-zinc-800/70'}" style="height:${hPct}%"></div>
                  <div class="flex items-center gap-0.5">
                    <span class="text-[10px] tnum ${isSelected ? 'accent-text font-bold' : 'text-zinc-400'}">${d.label}</span>
                  </div>
                  <span class="w-1.5 h-1.5 rounded-full ${d.hasWorkout ? 'bg-emerald-400' : 'bg-transparent'}"></span>
                </button>
              `;
            }).join('')}
          </div>
          <div class="flex items-center justify-between text-[10px] text-zinc-500 pt-1 border-t border-zinc-800/70">
            <span>Nhấn vào cột để xem ngày đó</span>
            <span class="flex items-center gap-1"><span class="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block"></span> Có tập Gym</span>
          </div>
        </div>
      `;

      // Bind events
      container.querySelectorAll('[data-goto-tab]').forEach((el) => {
        el.addEventListener('click', () => State.setTab(el.getAttribute('data-goto-tab')));
      });

      const quickWaterBtn = document.getElementById('ov-quick-water');
      if (quickWaterBtn) {
        quickWaterBtn.addEventListener('click', () => {
          const log = State.getDayLog();
          log.nutrition.waterMl += State.data.settings.waterStepMl;
          State.persist();
          Utils.showToast(`Đã thêm +${State.data.settings.waterStepMl}ml nước!`);
        });
      }

      const bodyForm = document.getElementById('body-metrics-form');
      if (bodyForm) {
        bodyForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const wVal = document.getElementById('input-body-weight').value.trim();
          const bfVal = document.getElementById('input-body-fat').value.trim();
          const noteVal = document.getElementById('input-body-note').value.trim();
          const log = State.getDayLog();
          log.body.weightKg = wVal !== '' ? Number(wVal) : null;
          log.body.bodyFatPct = bfVal !== '' ? Number(bfVal) : null;
          log.body.note = noteVal;
          State.persist();
          Utils.showToast('Đã lưu chỉ số cơ thể!');
        });
      }

      container.querySelectorAll('[data-select-trend-date]').forEach((btn) => {
        btn.addEventListener('click', () => {
          State.setDate(btn.getAttribute('data-select-trend-date'));
        });
      });
    }
  };

  global.FitTrack.OverviewUI = OverviewUI;
})(window);
