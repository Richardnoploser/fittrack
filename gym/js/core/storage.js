(function (global) {
  'use strict';
  global.FitTrack = global.FitTrack || {};

  const STORAGE_KEY = 'fittrack_vn_data_v1';

  function createDefaultData() {
    return {
      schemaVersion: 1,
      settings: {
        accentColor: 'neon', // 'neon' | 'orange'
        geminiApiKey: '',
        goals: {
          calories: 2200,
          protein: 150,
          carbs: 230,
          fat: 70,
          waterMl: 2500
        },
        waterStepMl: 250
      },
      customFoods: [],
      customExercises: [],
      dailyLogs: {}
    };
  }

  function createEmptyDayLog() {
    return {
      nutrition: {
        waterMl: 0,
        meals: {
          breakfast: [],
          lunch: [],
          dinner: [],
          snack: []
        }
      },
      workout: {
        exercises: []
      },
      body: {
        weightKg: null,
        bodyFatPct: null,
        note: ''
      }
    };
  }

  function normalizeData(raw) {
    const base = createDefaultData();
    if (!raw || typeof raw !== 'object') return base;

    const merged = {
      schemaVersion: 1,
      settings: {
        accentColor: raw.settings && raw.settings.accentColor === 'orange' ? 'orange' : 'neon',
        geminiApiKey: (raw.settings && typeof raw.settings.geminiApiKey === 'string') ? raw.settings.geminiApiKey : '',
        goals: {
          calories: Number(raw.settings?.goals?.calories) || base.settings.goals.calories,
          protein: Number(raw.settings?.goals?.protein) || base.settings.goals.protein,
          carbs: Number(raw.settings?.goals?.carbs) || base.settings.goals.carbs,
          fat: Number(raw.settings?.goals?.fat) || base.settings.goals.fat,
          waterMl: Number(raw.settings?.goals?.waterMl) || base.settings.goals.waterMl
        },
        waterStepMl: Number(raw.settings?.waterStepMl) || 250
      },
      customFoods: Array.isArray(raw.customFoods) ? raw.customFoods : [],
      customExercises: Array.isArray(raw.customExercises) ? raw.customExercises : [],
      dailyLogs: (raw.dailyLogs && typeof raw.dailyLogs === 'object') ? raw.dailyLogs : {}
    };
    return merged;
  }

  const Storage = {
    STORAGE_KEY,

    load() {
      try {
        const rawText = global.localStorage.getItem(STORAGE_KEY);
        if (!rawText) return createDefaultData();
        return normalizeData(JSON.parse(rawText));
      } catch (err) {
        console.error('Lỗi đọc localStorage:', err);
        return createDefaultData();
      }
    },

    save(data) {
      try {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        return true;
      } catch (err) {
        console.error('Lỗi lưu localStorage:', err);
        global.FitTrack.Utils.showToast('Không thể lưu dữ liệu vào bộ nhớ trình duyệt!', 'error');
        return false;
      }
    },

    ensureDayLog(data, dateStr) {
      if (!data.dailyLogs[dateStr]) {
        data.dailyLogs[dateStr] = createEmptyDayLog();
      } else {
        const d = data.dailyLogs[dateStr];
        if (!d.nutrition) d.nutrition = createEmptyDayLog().nutrition;
        if (!d.nutrition.meals) d.nutrition.meals = createEmptyDayLog().nutrition.meals;
        ['breakfast', 'lunch', 'dinner', 'snack'].forEach((k) => {
          if (!Array.isArray(d.nutrition.meals[k])) d.nutrition.meals[k] = [];
        });
        if (typeof d.nutrition.waterMl !== 'number') d.nutrition.waterMl = 0;
        if (!d.workout) d.workout = { exercises: [] };
        if (!Array.isArray(d.workout.exercises)) d.workout.exercises = [];
        if (!d.body) d.body = { weightKg: null, bodyFatPct: null, note: '' };
      }
      return data.dailyLogs[dateStr];
    },

    exportBackupJson(data) {
      const payload = {
        ...data,
        exportedAt: new Date().toISOString(),
        app: 'FitTrack VN'
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `fittrack-backup-${global.FitTrack.Utils.getTodayStr()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    },

    validateBackupObject(obj) {
      if (!obj || typeof obj !== 'object') {
        throw new Error('File JSON không hợp lệ.');
      }
      if (!obj.dailyLogs || typeof obj.dailyLogs !== 'object' || !obj.settings) {
        throw new Error('File JSON không đúng định dạng sao lưu của FitTrack VN.');
      }
      return normalizeData(obj);
    },

    resetAll() {
      const fresh = createDefaultData();
      Storage.save(fresh);
      return fresh;
    }
  };

  global.FitTrack.Storage = Storage;
})(window);
