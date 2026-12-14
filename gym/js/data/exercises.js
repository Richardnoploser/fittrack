(function (global) {
  'use strict';
  global.FitTrack = global.FitTrack || {};

  global.FitTrack.MUSCLE_GROUPS = [
    { id: 'Ngực', label: 'Ngực (Chest)' },
    { id: 'Lưng', label: 'Lưng (Back)' },
    { id: 'Chân & Mông', label: 'Chân & Mông (Legs)' },
    { id: 'Vai', label: 'Vai (Shoulders)' },
    { id: 'Tay', label: 'Tay (Arms)' },
    { id: 'Bụng', label: 'Bụng (Core)' }
  ];

  // 20 bài tập Gym phổ biến nhất phân chia theo 6 nhóm cơ
  global.FitTrack.EXERCISE_LIBRARY = [
    // Ngực (Chest)
    { id: 'bench_press', name: 'Barbell Bench Press', muscleGroup: 'Ngực' },
    { id: 'incline_db_press', name: 'Incline Dumbbell Press', muscleGroup: 'Ngực' },
    { id: 'cable_flyes', name: 'Cable Flyes', muscleGroup: 'Ngực' },
    { id: 'dips', name: 'Dips', muscleGroup: 'Ngực' },

    // Lưng (Back)
    { id: 'deadlift', name: 'Deadlift', muscleGroup: 'Lưng' },
    { id: 'pullups_lat_pulldown', name: 'Pull-ups / Lat Pulldown', muscleGroup: 'Lưng' },
    { id: 'barbell_row', name: 'Barbell Row', muscleGroup: 'Lưng' },
    { id: 'seated_cable_row', name: 'Seated Cable Row', muscleGroup: 'Lưng' },

    // Chân & Mông (Legs)
    { id: 'barbell_squat', name: 'Barbell Squat', muscleGroup: 'Chân & Mông' },
    { id: 'rdl', name: 'Romanian Deadlift (RDL)', muscleGroup: 'Chân & Mông' },
    { id: 'leg_press', name: 'Leg Press', muscleGroup: 'Chân & Mông' },
    { id: 'bulgarian_split_squat', name: 'Bulgarian Split Squat', muscleGroup: 'Chân & Mông' },

    // Vai (Shoulders)
    { id: 'ohp', name: 'Overhead Press (OHP)', muscleGroup: 'Vai' },
    { id: 'db_lateral_raise', name: 'Dumbbell Lateral Raise', muscleGroup: 'Vai' },
    { id: 'face_pulls', name: 'Face Pulls', muscleGroup: 'Vai' },

    // Tay (Arms)
    { id: 'barbell_bicep_curl', name: 'Barbell Bicep Curl', muscleGroup: 'Tay' },
    { id: 'hammer_curl', name: 'Hammer Curl', muscleGroup: 'Tay' },
    { id: 'tricep_rope_pushdown', name: 'Tricep Rope Pushdown', muscleGroup: 'Tay' },

    // Bụng (Core)
    { id: 'hanging_leg_raise', name: 'Hanging Leg Raise', muscleGroup: 'Bụng' },
    { id: 'plank', name: 'Plank', muscleGroup: 'Bụng' }
  ];
})(window);
