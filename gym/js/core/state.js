(function (global) {
  'use strict';
  global.FitTrack = global.FitTrack || {};

  const { Storage, Utils } = global.FitTrack;

  const State = {
    activeTab: 'overview', // 'overview' | 'nutrition' | 'workout' | 'settings'
    selectedDate: Utils.getTodayStr(),
    data: Storage.load(),
    restTimer: {
      totalSeconds: 90,
      remainingSeconds: 0,
      isRunning: false,
      intervalId: null
    },
    listeners: [],

    subscribe(fn) {
      State.listeners.push(fn);
    },

    notify() {
      State.listeners.forEach((fn) => fn(State));
    },

    persist() {
      Storage.save(State.data);
      State.notify();
    },

    setTab(tabName) {
      State.activeTab = tabName;
      State.notify();
    },

    setDate(dateStr) {
      if (!dateStr) return;
      State.selectedDate = dateStr;
      State.notify();
    },

    getDayLog(dateStr = State.selectedDate) {
      return Storage.ensureDayLog(State.data, dateStr);
    },

    getAllFoods() {
      return [...(State.data.customFoods || []), ...global.FitTrack.FOOD_LIBRARY];
    },

    getAllExercises() {
      return [...(State.data.customExercises || []), ...global.FitTrack.EXERCISE_LIBRARY];
    },

    getNutritionTotals(dateStr = State.selectedDate) {
      const log = State.data.dailyLogs[dateStr];
      const totals = { calories: 0, protein: 0, carbs: 0, fat: 0, waterMl: 0, itemCount: 0 };
      if (!log || !log.nutrition) return totals;

      totals.waterMl = Number(log.nutrition.waterMl) || 0;
      const meals = log.nutrition.meals || {};
      ['breakfast', 'lunch', 'dinner', 'snack'].forEach((mealKey) => {
        const items = meals[mealKey] || [];
        items.forEach((item) => {
          totals.calories += Number(item.calories) || 0;
          totals.protein += Number(item.protein) || 0;
          totals.carbs += Number(item.carbs) || 0;
          totals.fat += Number(item.fat) || 0;
          totals.itemCount += 1;
        });
      });

      totals.calories = Utils.round0(totals.calories);
      totals.protein = Utils.round1(totals.protein);
      totals.carbs = Utils.round1(totals.carbs);
      totals.fat = Utils.round1(totals.fat);
      return totals;
    },

    getWorkoutStats(dateStr = State.selectedDate) {
      const log = State.data.dailyLogs[dateStr];
      const stats = { exerciseCount: 0, totalSets: 0, completedSets: 0, totalVolumeKg: 0 };
      if (!log || !log.workout || !Array.isArray(log.workout.exercises)) return stats;

      stats.exerciseCount = log.workout.exercises.length;
      log.workout.exercises.forEach((ex) => {
        (ex.sets || []).forEach((s) => {
          stats.totalSets += 1;
          if (s.done) stats.completedSets += 1;
          const w = Number(s.weight) || 0;
          const r = Number(s.reps) || 0;
          if (s.done && w > 0 && r > 0) {
            stats.totalVolumeKg += w * r;
          }
        });
      });
      stats.totalVolumeKg = Utils.round0(stats.totalVolumeKg);
      return stats;
    },

    // Tìm thành tích gần nhất của bài tập ở các ngày trước ngày đang chọn
    getLastExercisePerformance(exerciseId, beforeDateStr = State.selectedDate) {
      const dates = Object.keys(State.data.dailyLogs || {})
        .filter((d) => d < beforeDateStr)
        .sort()
        .reverse();

      for (const d of dates) {
        const exList = State.data.dailyLogs[d]?.workout?.exercises || [];
        const match = exList.find((ex) => ex.exerciseId === exerciseId);
        if (match && Array.isArray(match.sets) && match.sets.length > 0) {
          const bestSet = match.sets.reduce((best, cur) => {
            const curScore = (Number(cur.weight) || 0) * (Number(cur.reps) || 0);
            const bestScore = (Number(best.weight) || 0) * (Number(best.reps) || 0);
            return curScore >= bestScore ? cur : best;
          }, match.sets[0]);
          return {
            date: d,
            weight: Number(bestSet.weight) || 0,
            reps: Number(bestSet.reps) || 0,
            setsCount: match.sets.length
          };
        }
      }
      return null;
    },

    getLatestRecordedWeight(upToDateStr = State.selectedDate) {
      const dates = Object.keys(State.data.dailyLogs || {})
        .filter((d) => d <= upToDateStr)
        .sort()
        .reverse();
      for (const d of dates) {
        const w = State.data.dailyLogs[d]?.body?.weightKg;
        if (w !== null && w !== undefined && w !== '' && !Number.isNaN(Number(w))) {
          return { date: d, weightKg: Number(w) };
        }
      }
      return null;
    },

    get7DayTrend(endDateStr = State.selectedDate) {
      const days = [];
      for (let i = 6; i >= 0; i--) {
        const dStr = Utils.shiftDateStr(endDateStr, -i);
        const nut = State.getNutritionTotals(dStr);
        const w = State.data.dailyLogs[dStr]?.body?.weightKg;
        const wk = State.getWorkoutStats(dStr);
        days.push({
          date: dStr,
          label: Utils.formatShortDate(dStr),
          calories: nut.calories,
          weightKg: w ? Number(w) : null,
          hasWorkout: wk.exerciseCount > 0
        });
      }
      return days;
    },

    // Rest Timer Controller
    startRestTimer(seconds) {
      State.stopRestTimer(false);
      State.restTimer.totalSeconds = seconds;
      State.restTimer.remainingSeconds = seconds;
      State.restTimer.isRunning = true;
      State.restTimer.intervalId = setInterval(() => {
        if (!State.restTimer.isRunning) return;
        State.restTimer.remainingSeconds -= 1;
        if (State.restTimer.remainingSeconds <= 0) {
          State.restTimer.remainingSeconds = 0;
          State.stopRestTimer(true);
          Utils.playBeep();
          Utils.showToast('Hết giờ nghỉ! Sẵn sàng cho hiệp tiếp theo.', 'success');
        } else {
          State.renderTimerBanner();
        }
      }, 1000);
      State.renderTimerBanner();
    },

    toggleRestTimer() {
      if (State.restTimer.remainingSeconds <= 0) return;
      State.restTimer.isRunning = !State.restTimer.isRunning;
      State.renderTimerBanner();
    },

    adjustRestTimer(deltaSeconds) {
      if (State.restTimer.remainingSeconds <= 0 && deltaSeconds < 0) return;
      State.restTimer.remainingSeconds = Math.max(5, State.restTimer.remainingSeconds + deltaSeconds);
      State.renderTimerBanner();
    },

    stopRestTimer(notifyComplete = false) {
      if (State.restTimer.intervalId) {
        clearInterval(State.restTimer.intervalId);
        State.restTimer.intervalId = null;
      }
      State.restTimer.isRunning = false;
      if (!notifyComplete) {
        State.restTimer.remainingSeconds = 0;
      }
      State.renderTimerBanner();
    },

    renderTimerBanner() {
      const banner = document.getElementById('floating-rest-timer');
      const display = document.getElementById('floating-timer-display');
      const toggleBtn = document.getElementById('btn-timer-toggle');
      if (!banner || !display || !toggleBtn) return;

      if (State.restTimer.remainingSeconds > 0) {
        banner.classList.remove('hidden');
        display.textContent = Utils.formatSeconds(State.restTimer.remainingSeconds);
        toggleBtn.textContent = State.restTimer.isRunning ? 'Tạm dừng' : 'Tiếp tục';
      } else {
        banner.classList.add('hidden');
      }
    }
  };

  global.FitTrack.State = State;
})(window);
