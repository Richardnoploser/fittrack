(function (global) {
  'use strict';
  global.FitTrack = global.FitTrack || {};

  const { State, Storage, Utils, MUSCLE_GROUPS } = global.FitTrack;

  const WorkoutUI = {
    render() {
      const container = document.getElementById('tab-workout');
      if (!container) return;

      const dateStr = State.selectedDate;
      const dayLog = State.getDayLog(dateStr);
      const exercises = dayLog.workout.exercises || [];
      const stats = State.getWorkoutStats(dateStr);

      container.innerHTML = `
        <!-- Workout Summary & Rest Timer Controls -->
        <div class="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-4 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <div>
              <h2 class="text-sm font-bold text-white">Buổi tập (${Utils.getFriendlyDateLabel(dateStr)})</h2>
              <p id="wk-summary-line" class="text-[11px] text-zinc-400 tnum mt-0.5">
                ${stats.exerciseCount} bài • ${stats.completedSets}/${stats.totalSets} hiệp xong • Volume: <strong class="text-zinc-200">${stats.totalVolumeKg.toLocaleString('vi-VN')} kg</strong>
              </p>
            </div>
            <button id="btn-open-ex-library" type="button" class="px-3.5 py-2 rounded-xl accent-bg text-xs font-extrabold active:scale-95 transition shrink-0">
              + Thêm bài tập
            </button>
          </div>

          <!-- Rest Timer Quick Presets -->
          <div class="pt-2.5 border-t border-zinc-800/80 flex items-center justify-between gap-2">
            <span class="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
              <svg class="w-4 h-4 accent-text" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Nghỉ giữa hiệp:
            </span>
            <div class="flex items-center gap-1.5">
              <button type="button" data-start-rest="60" class="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-200 tnum active:scale-95">60s</button>
              <button type="button" data-start-rest="90" class="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-200 tnum active:scale-95">90s</button>
              <button type="button" data-start-rest="120" class="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-200 tnum active:scale-95">120s</button>
            </div>
          </div>
        </div>

        <!-- Logged Exercises List -->
        ${exercises.length === 0 ? `
          <div class="bg-zinc-900/60 border border-dashed border-zinc-800 rounded-2xl p-6 text-center space-y-3">
            <div class="w-12 h-12 mx-auto rounded-2xl bg-zinc-800/90 flex items-center justify-center text-zinc-400">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11" />
              </svg>
            </div>
            <div>
              <h3 class="text-sm font-bold text-zinc-200">Chưa có bài tập nào</h3>
              <p class="text-xs text-zinc-500 mt-1">Chọn từ thư viện 20 bài tập chuẩn hoặc tự tạo bài mới để bắt đầu ghi nhận.</p>
            </div>
            <button type="button" id="btn-empty-add-ex" class="px-4 py-2 rounded-xl accent-soft-bg text-xs font-bold">
              + Chọn bài tập ngay
            </button>
          </div>
        ` : `
          <div class="space-y-3">
            ${exercises.map((ex) => WorkoutUI.renderExerciseCard(ex, dateStr)).join('')}
          </div>
        `}
      `;

      // Bind add exercise
      const openBtn = document.getElementById('btn-open-ex-library');
      if (openBtn) openBtn.addEventListener('click', () => WorkoutUI.openExerciseLibraryModal());
      const emptyBtn = document.getElementById('btn-empty-add-ex');
      if (emptyBtn) emptyBtn.addEventListener('click', () => WorkoutUI.openExerciseLibraryModal());

      // Bind rest timer presets
      container.querySelectorAll('[data-start-rest]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const sec = Number(btn.getAttribute('data-start-rest')) || 90;
          State.startRestTimer(sec);
          Utils.showToast(`Bắt đầu đếm giờ nghỉ ${sec}s`, 'info');
        });
      });

      // Bind exercise actions
      container.querySelectorAll('[data-del-ex]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const exEntryId = btn.getAttribute('data-del-ex');
          const log = State.getDayLog();
          log.workout.exercises = log.workout.exercises.filter((x) => x.id !== exEntryId);
          State.persist();
          Utils.showToast('Đã xóa bài tập', 'info');
        });
      });

      container.querySelectorAll('[data-add-set]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const exEntryId = btn.getAttribute('data-add-set');
          const log = State.getDayLog();
          const targetEx = log.workout.exercises.find((x) => x.id === exEntryId);
          if (!targetEx) return;
          const prevSet = targetEx.sets[targetEx.sets.length - 1];
          targetEx.sets.push({
            id: Utils.uid('set'),
            weight: prevSet ? prevSet.weight : 20,
            reps: prevSet ? prevSet.reps : 10,
            done: false
          });
          State.persist();
        });
      });

      container.querySelectorAll('[data-del-set]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const exEntryId = btn.getAttribute('data-ex-id');
          const setId = btn.getAttribute('data-del-set');
          const log = State.getDayLog();
          const targetEx = log.workout.exercises.find((x) => x.id === exEntryId);
          if (!targetEx) return;
          targetEx.sets = targetEx.sets.filter((s) => s.id !== setId);
          State.persist();
        });
      });

      container.querySelectorAll('[data-toggle-set]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const exEntryId = btn.getAttribute('data-ex-id');
          const setId = btn.getAttribute('data-toggle-set');
          const log = State.getDayLog();
          const targetEx = log.workout.exercises.find((x) => x.id === exEntryId);
          if (!targetEx) return;
          const targetSet = targetEx.sets.find((s) => s.id === setId);
          if (!targetSet) return;
          targetSet.done = !targetSet.done;
          State.persist();
        });
      });

      // Bind Set weight/reps inputs without re-rendering DOM mid-typing
      container.querySelectorAll('[data-set-field]').forEach((input) => {
        input.addEventListener('input', () => {
          const exEntryId = input.getAttribute('data-ex-id');
          const setId = input.getAttribute('data-set-id');
          const field = input.getAttribute('data-set-field');
          const log = State.getDayLog();
          const targetEx = log.workout.exercises.find((x) => x.id === exEntryId);
          if (!targetEx) return;
          const targetSet = targetEx.sets.find((s) => s.id === setId);
          if (!targetSet) return;
          const num = Math.max(0, Number(input.value) || 0);
          targetSet[field] = num;
          Storage.save(State.data);
          WorkoutUI.updateLiveSummaryHeader();
        });
      });
    },

    updateLiveSummaryHeader() {
      const el = document.getElementById('wk-summary-line');
      if (!el) return;
      const stats = State.getWorkoutStats();
      el.innerHTML = `${stats.exerciseCount} bài • ${stats.completedSets}/${stats.totalSets} hiệp xong • Volume: <strong class="text-zinc-200">${stats.totalVolumeKg.toLocaleString('vi-VN')} kg</strong>`;
    },

    renderExerciseCard(ex, dateStr) {
      const lastPerf = ex.exerciseId ? State.getLastExercisePerformance(ex.exerciseId, dateStr) : null;
      return `
        <div class="bg-zinc-900/90 border border-zinc-800 rounded-2xl overflow-hidden">
          <div class="px-4 py-3 border-b border-zinc-800/80 flex items-start justify-between gap-2">
            <div class="min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase accent-soft-bg">${Utils.escapeHtml(ex.muscleGroup)}</span>
                <h3 class="text-sm font-bold text-white truncate">${Utils.escapeHtml(ex.name)}</h3>
              </div>
              ${lastPerf ? `
                <p class="text-[11px] text-zinc-400 mt-1 tnum">
                  Lần trước (${Utils.formatShortDate(lastPerf.date)}): <span class="text-zinc-200 font-semibold">${lastPerf.weight}kg × ${lastPerf.reps} reps</span>
                </p>
              ` : ''}
            </div>
            <button type="button" data-del-ex="${ex.id}" aria-label="Xóa bài tập" class="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-zinc-800 transition shrink-0">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>

          <div class="p-3 space-y-2">
            <!-- Table Header -->
            <div class="grid grid-cols-12 gap-1.5 text-[10px] font-bold uppercase text-zinc-500 px-1 text-center">
              <div class="col-span-2">Hiệp</div>
              <div class="col-span-4">Tạ (kg)</div>
              <div class="col-span-3">Reps</div>
              <div class="col-span-3">Xong</div>
            </div>

            ${(ex.sets || []).map((s, idx) => `
              <div class="grid grid-cols-12 gap-1.5 items-center rounded-xl p-1 transition ${s.done ? 'bg-emerald-500/10 border border-emerald-500/25' : 'bg-zinc-950/60 border border-zinc-800/70'}">
                <div class="col-span-2 text-center text-xs font-bold tnum text-zinc-400">#${idx + 1}</div>
                <div class="col-span-4">
                  <input type="number" step="0.5" min="0" value="${s.weight}"
                    data-ex-id="${ex.id}" data-set-id="${s.id}" data-set-field="weight"
                    aria-label="Mức tạ hiệp ${idx + 1}"
                    class="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-1.5 px-2 text-center text-sm font-bold text-white tnum accent-ring" />
                </div>
                <div class="col-span-3">
                  <input type="number" step="1" min="0" value="${s.reps}"
                    data-ex-id="${ex.id}" data-set-id="${s.id}" data-set-field="reps"
                    aria-label="Số reps hiệp ${idx + 1}"
                    class="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-1.5 px-2 text-center text-sm font-bold text-white tnum accent-ring" />
                </div>
                <div class="col-span-3 flex items-center justify-center gap-1">
                  <button type="button" data-ex-id="${ex.id}" data-toggle-set="${s.id}" aria-label="Đánh dấu hoàn thành hiệp ${idx + 1}"
                    class="w-8 h-8 rounded-lg flex items-center justify-center transition active:scale-90 ${s.done ? 'accent-bg font-extrabold' : 'bg-zinc-800 text-zinc-400 hover:text-white'}">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.6" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </button>
                  <button type="button" data-ex-id="${ex.id}" data-del-set="${s.id}" aria-label="Xóa hiệp"
                    class="w-7 h-8 rounded-lg flex items-center justify-center text-zinc-600 hover:text-rose-400">
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            `).join('')}

            <button type="button" data-add-set="${ex.id}" class="w-full py-2 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-zinc-700 text-xs font-bold text-zinc-300 hover:text-white transition">
              + Thêm hiệp
            </button>
          </div>
        </div>
      `;
    },

    openExerciseLibraryModal() {
      let activeGroup = 'all';
      let searchQuery = '';
      let showCreateForm = false;

      const html = `
        <div class="space-y-3">
          <div class="flex gap-2">
            <input id="ex-search-input" type="search" placeholder="Tìm Bench Press, Squat, Deadlift..."
              class="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-sm text-white accent-ring" />
            <button id="btn-toggle-create-ex" type="button" class="px-3 py-2 rounded-xl bg-zinc-800 text-xs font-bold text-white hover:bg-zinc-700 shrink-0">
              + Tạo mới
            </button>
          </div>

          <!-- Form tạo bài tập mới -->
          <form id="create-custom-ex-form" class="hidden bg-zinc-950 border border-zinc-800 rounded-xl p-3 space-y-2.5">
            <div class="text-xs font-bold accent-text">Tạo bài tập mới vào thư viện</div>
            <input id="new-ex-name" type="text" required placeholder="Tên bài tập (VD: Chest Dip Machine)"
              class="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-sm text-white accent-ring" />
            <div class="flex gap-2">
              <select id="new-ex-group" class="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white accent-ring">
                ${MUSCLE_GROUPS.map((g) => `<option value="${g.id}">${g.label}</option>`).join('')}
              </select>
              <button type="submit" class="px-4 py-2 rounded-xl accent-bg text-xs font-extrabold">Lưu & Thêm</button>
            </div>
          </form>

          <!-- Filter by Muscle Group -->
          <div class="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <button type="button" data-ex-group="all" class="ex-chip shrink-0 px-2.5 py-1 rounded-lg text-xs font-semibold">Tất cả</button>
            ${MUSCLE_GROUPS.map((g) => `
              <button type="button" data-ex-group="${g.id}" class="ex-chip shrink-0 px-2.5 py-1 rounded-lg text-xs font-semibold">${g.id}</button>
            `).join('')}
          </div>

          <div id="ex-library-list" class="max-h-72 overflow-y-auto divide-y divide-zinc-800/70 border border-zinc-800 rounded-xl bg-zinc-950/60"></div>
        </div>
      `;

      Utils.openModal('Chọn bài tập Gym', html, (body) => {
        const listEl = body.querySelector('#ex-library-list');
        const createForm = body.querySelector('#create-custom-ex-form');

        const syncGroupChips = () => {
          body.querySelectorAll('[data-ex-group]').forEach((b) => {
            const active = b.getAttribute('data-ex-group') === activeGroup;
            b.className = `ex-chip shrink-0 px-2.5 py-1 rounded-lg text-xs font-semibold transition ${active ? 'accent-soft-bg border accent-border' : 'bg-zinc-900 border border-zinc-800 text-zinc-400'}`;
          });
        };

        const addExerciseToToday = (exObj) => {
          const log = State.getDayLog();
          const lastPerf = State.getLastExercisePerformance(exObj.id, State.selectedDate);
          log.workout.exercises.push({
            id: Utils.uid('wk'),
            exerciseId: exObj.id,
            name: exObj.name,
            muscleGroup: exObj.muscleGroup,
            sets: [
              {
                id: Utils.uid('set'),
                weight: lastPerf ? lastPerf.weight : 20,
                reps: lastPerf ? lastPerf.reps : 10,
                done: false
              }
            ]
          });
          State.persist();
          Utils.closeModal();
          Utils.showToast(`Đã thêm ${exObj.name}!`);
        };

        const renderList = () => {
          const q = searchQuery.trim().toLowerCase();
          const filtered = State.getAllExercises().filter((ex) => {
            const grpOk = activeGroup === 'all' || ex.muscleGroup === activeGroup;
            const searchOk = !q || ex.name.toLowerCase().includes(q) || ex.muscleGroup.toLowerCase().includes(q);
            return grpOk && searchOk;
          });

          if (filtered.length === 0) {
            listEl.innerHTML = `<div class="p-4 text-center text-xs text-zinc-500">Không tìm thấy bài tập. Nhấn "+ Tạo mới" ở trên để tự thêm.</div>`;
            return;
          }

          listEl.innerHTML = filtered.map((ex) => `
            <button type="button" data-pick-ex="${ex.id}" class="w-full text-left p-3 flex items-center justify-between gap-2 hover:bg-zinc-900 transition">
              <div class="min-w-0">
                <div class="text-sm font-semibold text-white truncate">${Utils.escapeHtml(ex.name)}</div>
                <div class="text-[11px] text-zinc-400">${Utils.escapeHtml(ex.muscleGroup)}</div>
              </div>
              <span class="px-2.5 py-1 rounded-lg accent-soft-bg text-xs font-bold shrink-0">+ Chọn</span>
            </button>
          `).join('');

          listEl.querySelectorAll('[data-pick-ex]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const id = btn.getAttribute('data-pick-ex');
              const exObj = State.getAllExercises().find((x) => x.id === id);
              if (exObj) addExerciseToToday(exObj);
            });
          });
        };

        body.querySelectorAll('[data-ex-group]').forEach((btn) => {
          btn.addEventListener('click', () => {
            activeGroup = btn.getAttribute('data-ex-group');
            syncGroupChips();
            renderList();
          });
        });

        body.querySelector('#ex-search-input').addEventListener('input', (e) => {
          searchQuery = e.target.value;
          renderList();
        });

        body.querySelector('#btn-toggle-create-ex').addEventListener('click', () => {
          showCreateForm = !showCreateForm;
          createForm.classList.toggle('hidden', !showCreateForm);
        });

        createForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const name = body.querySelector('#new-ex-name').value.trim();
          const muscleGroup = body.querySelector('#new-ex-group').value;
          if (!name) return;
          const newEx = {
            id: Utils.uid('ce'),
            name,
            muscleGroup
          };
          State.data.customExercises.unshift(newEx);
          addExerciseToToday(newEx);
        });

        syncGroupChips();
        renderList();
      });
    }
  };

  global.FitTrack.WorkoutUI = WorkoutUI;
})(window);
