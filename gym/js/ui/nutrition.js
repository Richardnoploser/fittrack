(function (global) {
  'use strict';
  global.FitTrack = global.FitTrack || {};

  const { State, Utils } = global.FitTrack;

  const MEAL_META = [
    { key: 'breakfast', label: 'Bữa Sáng', icon: '🌅' },
    { key: 'lunch', label: 'Bữa Trưa', icon: '☀️' },
    { key: 'dinner', label: 'Bữa Tối', icon: '🌙' },
    { key: 'snack', label: 'Ăn Phụ / Pre-Post', icon: '⚡' }
  ];

  function getDefaultMealKeyByHour() {
    const h = new Date().getHours();
    if (h < 10) return 'breakfast';
    if (h < 14) return 'lunch';
    if (h >= 17 && h < 21) return 'dinner';
    return 'snack';
  }

  const NutritionUI = {
    render() {
      const container = document.getElementById('tab-nutrition');
      if (!container) return;

      const dateStr = State.selectedDate;
      const dayLog = State.getDayLog(dateStr);
      const goals = State.data.settings.goals;
      const totals = State.getNutritionTotals(dateStr);

      // SVG Ring Math
      const radius = 58;
      const circumference = 2 * Math.PI * radius;
      const rawRatio = totals.calories / Math.max(1, goals.calories);
      const clampedRatio = Math.min(1, Math.max(0, rawRatio));
      const dashOffset = circumference * (1 - clampedRatio);
      const isOver = totals.calories > goals.calories;
      const remaining = goals.calories - totals.calories;

      // Water glasses (250ml per glass)
      const stepMl = State.data.settings.waterStepMl || 250;
      const totalGlassesGoal = Math.max(4, Math.min(12, Math.ceil(goals.waterMl / stepMl)));
      const filledGlasses = Math.floor(totals.waterMl / stepMl);

      container.innerHTML = `
        <!-- Calorie Ring & Macros Dashboard -->
        <div class="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-4 space-y-4">
          <div class="flex items-center gap-4">
            <!-- SVG Ring -->
            <div class="relative w-32 h-32 shrink-0 flex items-center justify-center">
              <svg class="w-32 h-32 -rotate-90" viewBox="0 0 140 140">
                <circle cx="70" cy="70" r="${radius}" fill="none" stroke="#27272a" stroke-width="11" />
                <circle cx="70" cy="70" r="${radius}" fill="none"
                  stroke="${isOver ? '#fb7185' : 'var(--accent)'}"
                  stroke-width="11"
                  stroke-linecap="round"
                  stroke-dasharray="${circumference.toFixed(2)}"
                  stroke-dashoffset="${dashOffset.toFixed(2)}"
                  class="ring-progress" />
              </svg>
              <div class="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
                <span class="text-[10px] uppercase tracking-wider text-zinc-400 font-semibold">${isOver ? 'Vượt mức' : 'Còn lại'}</span>
                <span class="text-xl font-extrabold tnum ${isOver ? 'text-rose-400' : 'text-white'}">${Math.abs(remaining)}</span>
                <span class="text-[10px] text-zinc-400">kcal</span>
              </div>
            </div>

            <!-- Calorie Summary + 3 Macro Bars -->
            <div class="flex-1 space-y-2.5 min-w-0">
              <div class="flex items-baseline justify-between border-b border-zinc-800 pb-2">
                <div>
                  <div class="text-[11px] text-zinc-400">Đã nạp / Mục tiêu</div>
                  <div class="text-sm font-bold tnum text-white">${totals.calories} <span class="text-zinc-500 font-normal">/ ${goals.calories} kcal</span></div>
                </div>
              </div>

              ${NutritionUI.renderMacroBar('Protein', totals.protein, goals.protein, 'bg-sky-400', 'text-sky-400')}
              ${NutritionUI.renderMacroBar('Carbs', totals.carbs, goals.carbs, 'bg-amber-400', 'text-amber-400')}
              ${NutritionUI.renderMacroBar('Fat', totals.fat, goals.fat, 'bg-rose-400', 'text-rose-400')}
            </div>
          </div>
        </div>

        <!-- Water Tracker Card -->
        <div class="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-4 space-y-3">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-sm font-bold text-white flex items-center gap-1.5">
                <span class="text-cyan-400">💧</span> Lượng nước uống
              </h3>
              <p class="text-[11px] text-zinc-400 tnum mt-0.5">
                <strong class="text-cyan-300">${totals.waterMl} ml</strong> / ${goals.waterMl} ml (${filledGlasses} ly ${stepMl}ml)
              </p>
            </div>
            <div class="flex items-center gap-1.5">
              <button type="button" data-water-delta="-${stepMl}" class="px-2.5 py-1.5 rounded-xl bg-zinc-800 text-zinc-300 text-xs font-bold hover:bg-zinc-700 active:scale-95">-${stepMl}</button>
              <button type="button" data-water-delta="${stepMl}" class="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 text-xs font-bold hover:bg-cyan-500/30 active:scale-95">+${stepMl}</button>
              <button type="button" data-water-delta="500" class="px-2.5 py-1.5 rounded-xl bg-cyan-500 text-zinc-950 text-xs font-bold hover:bg-cyan-400 active:scale-95">+500ml</button>
            </div>
          </div>

          <div class="flex flex-wrap gap-1.5">
            ${Array.from({ length: totalGlassesGoal }, (_, i) => {
              const active = i < filledGlasses;
              return `
                <button type="button" data-set-glasses="${i + 1}" aria-label="Đặt ${i + 1} ly nước"
                  class="w-7 h-8 rounded-lg border flex items-center justify-center transition active:scale-90 ${active ? 'bg-cyan-500/25 border-cyan-400 text-cyan-300' : 'bg-zinc-950 border-zinc-800 text-zinc-600'}">
                  <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M5 3a1 1 0 00-.994 1.11l1.2 10.8A2 2 0 007.194 16.7h5.612a2 2 0 001.988-1.79l1.2-10.8A1 1 0 0015 3H5z" />
                  </svg>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- AI Food Scanner Card (Gemini 3.5 Flash Lite) -->
        <div class="bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-800/80 border border-zinc-700/80 rounded-2xl p-4">
          <div class="flex flex-col gap-3">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="px-1.5 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wide accent-bg">AI Vision</span>
                  <h3 class="text-sm font-bold text-white leading-snug">Nhận diện món ăn bằng ảnh</h3>
                </div>
                <p class="text-[11px] text-zinc-400 mt-1 leading-relaxed">
                  Dùng Gemini 3.5 Flash Lite ước lượng Calo & Macro tự động từ ảnh chụp món ăn.
                </p>
              </div>
            </div>
            <label for="ai-food-file-input" class="w-full cursor-pointer px-3.5 py-2.5 rounded-xl accent-bg text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-lg active:scale-[0.99] transition">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path stroke-linecap="round" stroke-linejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>Chụp ảnh / Tải ảnh món ăn</span>
            </label>
            <input id="ai-food-file-input" type="file" accept="image/*" capture="environment" class="hidden" />
          </div>
          ${!State.data.settings.geminiApiKey ? `
            <div class="mt-2.5 pt-2.5 border-t border-zinc-800 flex items-center justify-between text-[11px]">
              <span class="text-amber-400">Chưa có Gemini API Key</span>
              <button type="button" id="btn-go-settings-api" class="font-semibold underline text-zinc-200 hover:text-white">Cấu hình trong Cài đặt →</button>
            </div>
          ` : ''}
        </div>

        <!-- 4 Meals Log -->
        <div class="space-y-3">
          ${MEAL_META.map((meal) => NutritionUI.renderMealSection(meal, dayLog.nutrition.meals[meal.key] || [])).join('')}
        </div>
      `;

      // Bind Water buttons
      container.querySelectorAll('[data-water-delta]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const delta = Number(btn.getAttribute('data-water-delta'));
          const log = State.getDayLog();
          log.nutrition.waterMl = Math.max(0, (log.nutrition.waterMl || 0) + delta);
          State.persist();
        });
      });

      container.querySelectorAll('[data-set-glasses]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const count = Number(btn.getAttribute('data-set-glasses'));
          const log = State.getDayLog();
          log.nutrition.waterMl = count * stepMl;
          State.persist();
        });
      });

      // Bind Add Food to Meal
      container.querySelectorAll('[data-add-meal]').forEach((btn) => {
        btn.addEventListener('click', () => {
          NutritionUI.openAddFoodModal(btn.getAttribute('data-add-meal'));
        });
      });

      // Bind Delete Food Item
      container.querySelectorAll('[data-del-food]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const mealKey = btn.getAttribute('data-meal-key');
          const foodEntryId = btn.getAttribute('data-del-food');
          const log = State.getDayLog();
          log.nutrition.meals[mealKey] = (log.nutrition.meals[mealKey] || []).filter((item) => item.id !== foodEntryId);
          State.persist();
          Utils.showToast('Đã xóa món khỏi nhật ký', 'info');
        });
      });

      // Bind AI Food Scanner File Input
      const aiInput = document.getElementById('ai-food-file-input');
      if (aiInput) {
        aiInput.addEventListener('change', (e) => {
          const file = e.target.files && e.target.files[0];
          e.target.value = '';
          if (file) {
            NutritionUI.handleFoodImageUpload(file);
          }
        });
      }

      const goApiBtn = document.getElementById('btn-go-settings-api');
      if (goApiBtn) {
        goApiBtn.addEventListener('click', () => State.setTab('settings'));
      }
    },

    renderMacroBar(label, value, target, barClass, textClass) {
      const pct = Math.min(100, Math.round((value / Math.max(1, target)) * 100));
      return `
        <div>
          <div class="flex justify-between text-[11px] mb-1">
            <span class="font-semibold ${textClass}">${label}</span>
            <span class="tnum text-zinc-300 font-medium">${value}g <span class="text-zinc-500">/ ${target}g</span></span>
          </div>
          <div class="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
            <div class="h-full ${barClass} rounded-full transition-all" style="width:${pct}%"></div>
          </div>
        </div>
      `;
    },

    renderMealSection(meal, items) {
      const sumCal = Utils.round0(items.reduce((acc, x) => acc + (Number(x.calories) || 0), 0));
      const sumP = Utils.round1(items.reduce((acc, x) => acc + (Number(x.protein) || 0), 0));
      const sumC = Utils.round1(items.reduce((acc, x) => acc + (Number(x.carbs) || 0), 0));
      const sumF = Utils.round1(items.reduce((acc, x) => acc + (Number(x.fat) || 0), 0));

      return `
        <div class="bg-zinc-900/90 border border-zinc-800 rounded-2xl overflow-hidden">
          <div class="px-4 py-3 flex items-center justify-between border-b border-zinc-800/80">
            <div>
              <h4 class="text-sm font-bold text-white flex items-center gap-1.5">
                <span>${meal.icon}</span> ${meal.label}
              </h4>
              <p class="text-[11px] text-zinc-400 tnum mt-0.5">
                ${sumCal} kcal • P ${sumP}g • C ${sumC}g • F ${sumF}g
              </p>
            </div>
            <button type="button" data-add-meal="${meal.key}" class="px-3 py-1.5 rounded-xl accent-soft-bg text-xs font-bold active:scale-95 transition">
              + Thêm món
            </button>
          </div>

          ${items.length === 0 ? `
            <div class="px-4 py-3 text-xs text-zinc-500 italic">Chưa ghi nhận món ăn nào.</div>
          ` : `
            <div class="divide-y divide-zinc-800/70">
              ${items.map((item) => `
                <div class="px-4 py-2.5 flex items-center justify-between gap-2">
                  <div class="min-w-0">
                    <div class="text-sm font-medium text-zinc-100 truncate">
                      ${Utils.escapeHtml(item.name)}
                      ${item.servings && item.servings !== 1 ? `<span class="text-xs accent-text font-semibold">×${item.servings}</span>` : ''}
                    </div>
                    <div class="text-[11px] text-zinc-400 tnum">
                      ${Utils.escapeHtml(item.unit || '1 phần')} • P ${item.protein}g • C ${item.carbs}g • F ${item.fat}g
                    </div>
                  </div>
                  <div class="flex items-center gap-2 shrink-0">
                    <span class="text-sm font-bold tnum text-white">${Utils.round0(item.calories)} <span class="text-[10px] text-zinc-500 font-normal">kcal</span></span>
                    <button type="button" data-meal-key="${meal.key}" data-del-food="${item.id}" aria-label="Xóa món" class="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-zinc-800 transition">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      `;
    },

    // Gọi Gemini 3.5 Flash Lite Vision API để phân tích ảnh món ăn
    async analyzeFoodImageWithGemini(compressedImage, apiKey) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`;
      const prompt = [
        'Bạn là chuyên gia dinh dưỡng Việt Nam. Hãy phân tích món ăn trong bức ảnh này.',
        'Ước lượng tổng khối lượng khẩu phần hiển thị trong ảnh và giá trị dinh dưỡng của cả phần ăn đó.',
        'Trả về DUY NHẤT một đối tượng JSON hợp lệ với đúng các trường sau:',
        '{',
        '  "food_name": "Tên món ăn bằng tiếng Việt ngắn gọn, rõ ràng",',
        '  "weight_g": number (ước lượng tổng gram, ví dụ 350),',
        '  "calories": number (tổng kcal),',
        '  "protein_g": number (gram protein),',
        '  "carbs_g": number (gram carbohydrate),',
        '  "fat_g": number (gram chất béo)',
        '}'
      ].join('\n');

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inline_data: {
                    mime_type: compressedImage.mimeType,
                    data: compressedImage.base64
                  }
                }
              ]
            }
          ],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: 'application/json'
          }
        })
      });

      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        const apiMsg = payload?.error?.message || `HTTP ${response.status}`;
        throw new Error(`Gemini API lỗi: ${apiMsg}`);
      }

      const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) {
        throw new Error('Gemini không trả về kết quả phân tích.');
      }

      const cleaned = rawText.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
      const parsed = JSON.parse(cleaned);
      return {
        food_name: String(parsed.food_name || 'Món ăn từ AI').trim(),
        weight_g: Math.max(1, Math.round(Number(parsed.weight_g) || 100)),
        calories: Math.max(0, Math.round(Number(parsed.calories) || 0)),
        protein_g: Math.max(0, Utils.round1(parsed.protein_g || 0)),
        carbs_g: Math.max(0, Utils.round1(parsed.carbs_g || 0)),
        fat_g: Math.max(0, Utils.round1(parsed.fat_g || 0))
      };
    },

    async handleFoodImageUpload(file) {
      const apiKey = (State.data.settings.geminiApiKey || '').trim();
      let compressed;
      try {
        compressed = await Utils.compressImageToBase64(file, 1024, 0.78);
      } catch (err) {
        Utils.showToast(err.message || 'Lỗi xử lý ảnh', 'error');
        return;
      }

      if (!apiKey) {
        Utils.openModal('AI Food Scanner', `
          <div class="space-y-3">
            <img src="${compressed.dataUrl}" alt="Ảnh món ăn" class="w-full max-h-52 object-cover rounded-xl border border-zinc-800" />
            <div class="bg-amber-500/10 border border-amber-500/40 rounded-xl p-3 text-xs text-amber-200 space-y-1.5">
              <p class="font-bold">Chưa thiết lập Gemini API Key</p>
              <p class="text-amber-300/90">Hãy dán Gemini API Key trong tab Cài đặt để bật nhận diện ảnh tự động bằng Gemini 3.5 Flash Lite, hoặc nhập thủ công ngay bên dưới.</p>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <button type="button" id="ai-no-key-settings" class="py-2.5 rounded-xl accent-bg text-xs font-bold">Đi tới Cài đặt</button>
              <button type="button" id="ai-no-key-manual" class="py-2.5 rounded-xl bg-zinc-800 text-white text-xs font-bold">Tự nhập thủ công</button>
            </div>
          </div>
        `, (body) => {
          body.querySelector('#ai-no-key-settings').addEventListener('click', () => {
            Utils.closeModal();
            State.setTab('settings');
          });
          body.querySelector('#ai-no-key-manual').addEventListener('click', () => {
            NutritionUI.openAddFoodModal(getDefaultMealKeyByHour(), {
              mode: 'manual',
              previewUrl: compressed.dataUrl
            });
          });
        });
        return;
      }

      // Hiện modal loading khi gọi Gemini 3.5 Flash Lite
      Utils.openModal('Đang phân tích món ăn...', `
        <div class="space-y-4 text-center">
          <img src="${compressed.dataUrl}" alt="Ảnh món ăn" class="w-full max-h-52 object-cover rounded-xl border border-zinc-800" />
          <div class="flex flex-col items-center gap-2 py-2">
            <div class="w-8 h-8 border-2 border-zinc-700 border-t-lime-400 rounded-full animate-spin"></div>
            <p class="text-xs text-zinc-300 font-medium">Gemini 3.5 Flash Lite đang ước lượng Calo & Macro...</p>
            <p class="text-[11px] text-zinc-500">Ảnh đã nén tối ưu (${compressed.width}×${compressed.height}px)</p>
          </div>
        </div>
      `);

      try {
        const aiResult = await NutritionUI.analyzeFoodImageWithGemini(compressed, apiKey);
        NutritionUI.openAddFoodModal(getDefaultMealKeyByHour(), {
          mode: 'manual',
          previewUrl: compressed.dataUrl,
          prefill: {
            name: aiResult.food_name,
            unit: `${aiResult.weight_g}g (AI ước lượng)`,
            calories: aiResult.calories,
            protein: aiResult.protein_g,
            carbs: aiResult.carbs_g,
            fat: aiResult.fat_g
          }
        });
        Utils.showToast('AI đã phân tích xong! Hãy kiểm tra và bấm Lưu.');
      } catch (err) {
        console.error(err);
        Utils.openModal('Không thể phân tích ảnh', `
          <div class="space-y-3">
            <img src="${compressed.dataUrl}" alt="Ảnh món ăn" class="w-full max-h-44 object-cover rounded-xl border border-zinc-800" />
            <div class="bg-rose-500/10 border border-rose-500/40 rounded-xl p-3 text-xs text-rose-200">
              <p class="font-bold mb-1">Lỗi gọi Gemini Vision API</p>
              <p class="break-words text-rose-300/90">${Utils.escapeHtml(err.message || 'Vui lòng kiểm tra lại API Key hoặc kết nối mạng.')}</p>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <button type="button" id="ai-err-settings" class="py-2.5 rounded-xl bg-zinc-800 text-white text-xs font-bold">Kiểm tra API Key</button>
              <button type="button" id="ai-err-manual" class="py-2.5 rounded-xl accent-bg text-xs font-bold">Nhập thủ công</button>
            </div>
          </div>
        `, (body) => {
          body.querySelector('#ai-err-settings').addEventListener('click', () => {
            Utils.closeModal();
            State.setTab('settings');
          });
          body.querySelector('#ai-err-manual').addEventListener('click', () => {
            NutritionUI.openAddFoodModal(getDefaultMealKeyByHour(), {
              mode: 'manual',
              previewUrl: compressed.dataUrl
            });
          });
        });
      }
    },

    openAddFoodModal(mealKey = 'breakfast', options = {}) {
      const initialMode = options.mode === 'manual' ? 'manual' : 'library';
      const prefill = options.prefill || null;
      const previewUrl = options.previewUrl || null;
      const mealObj = MEAL_META.find((m) => m.key === mealKey) || MEAL_META[0];

      let activeMode = initialMode;
      let activeCategory = 'all';
      let searchQuery = '';
      let selectedMealKey = mealObj.key;

      const html = `
        <div class="space-y-3">
          ${previewUrl ? `
            <div class="relative">
              <img src="${previewUrl}" alt="Món ăn vừa quét" class="w-full max-h-36 object-cover rounded-xl border border-zinc-800" />
              ${prefill ? `<span class="absolute top-2 left-2 px-2 py-0.5 rounded-lg text-[10px] font-bold accent-bg shadow">AI đã điền sẵn</span>` : ''}
            </div>
          ` : ''}

          <!-- Chọn bữa ăn -->
          <div>
            <label class="block text-[11px] text-zinc-400 mb-1">Thêm vào bữa</label>
            <div id="modal-meal-selector" class="grid grid-cols-4 gap-1.5">
              ${MEAL_META.map((m) => `
                <button type="button" data-pick-meal="${m.key}"
                  class="py-1.5 px-1 rounded-xl text-[11px] font-semibold border transition ${m.key === selectedMealKey ? 'accent-bg border-transparent' : 'bg-zinc-950 border-zinc-800 text-zinc-300'}">
                  ${m.label.replace('Bữa ', '').replace(' / Pre-Post', '')}
                </button>
              `).join('')}
            </div>
          </div>

          <!-- Switch Library vs Manual -->
          <div class="grid grid-cols-2 bg-zinc-950 p-1 rounded-xl border border-zinc-800">
            <button type="button" data-food-mode="library" class="py-1.5 text-xs font-bold rounded-lg transition">Thư viện món</button>
            <button type="button" data-food-mode="manual" class="py-1.5 text-xs font-bold rounded-lg transition">Tự nhập chỉ số</button>
          </div>

          <!-- Library Pane -->
          <div id="pane-food-library" class="space-y-2.5">
            <input id="food-search-input" type="search" placeholder="Tìm Phở, Cơm tấm, Ức gà, Whey..."
              class="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-sm text-white accent-ring" />
            <div class="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              <button type="button" data-food-cat="all" class="cat-chip shrink-0 px-2.5 py-1 rounded-lg text-xs font-semibold">Tất cả</button>
              <button type="button" data-food-cat="viet" class="cat-chip shrink-0 px-2.5 py-1 rounded-lg text-xs font-semibold">Món Việt</button>
              <button type="button" data-food-cat="gym" class="cat-chip shrink-0 px-2.5 py-1 rounded-lg text-xs font-semibold">Đồ Gym</button>
              <button type="button" data-food-cat="custom" class="cat-chip shrink-0 px-2.5 py-1 rounded-lg text-xs font-semibold">Món của tôi</button>
            </div>
            <div id="food-library-list" class="max-h-64 overflow-y-auto divide-y divide-zinc-800/70 border border-zinc-800 rounded-xl bg-zinc-950/60"></div>
          </div>

          <!-- Manual Pane -->
          <form id="pane-food-manual" class="space-y-3 hidden">
            <div>
              <label class="block text-[11px] text-zinc-400 mb-1">Tên món ăn *</label>
              <input id="mf-name" type="text" required placeholder="VD: Cơm gà xé, Sinh tố bơ..."
                value="${prefill ? Utils.escapeHtml(prefill.name) : ''}"
                class="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-sm text-white accent-ring" />
            </div>
            <div class="grid grid-cols-2 gap-2.5">
              <div>
                <label class="block text-[11px] text-zinc-400 mb-1">Khẩu phần / Đơn vị</label>
                <input id="mf-unit" type="text" placeholder="1 phần / 200g"
                  value="${prefill ? Utils.escapeHtml(prefill.unit) : '1 phần'}"
                  class="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-sm text-white accent-ring" />
              </div>
              <div>
                <label class="block text-[11px] text-zinc-400 mb-1">Calo (kcal) *</label>
                <input id="mf-calories" type="number" step="1" min="0" required placeholder="350"
                  value="${prefill ? prefill.calories : ''}"
                  class="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-sm text-white tnum accent-ring" />
              </div>
            </div>
            <div class="grid grid-cols-3 gap-2">
              <div>
                <label class="block text-[11px] text-sky-400 mb-1">Protein (g)</label>
                <input id="mf-protein" type="number" step="0.1" min="0" placeholder="0"
                  value="${prefill ? prefill.protein : ''}"
                  class="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-sm text-white tnum accent-ring" />
              </div>
              <div>
                <label class="block text-[11px] text-amber-400 mb-1">Carbs (g)</label>
                <input id="mf-carbs" type="number" step="0.1" min="0" placeholder="0"
                  value="${prefill ? prefill.carbs : ''}"
                  class="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-sm text-white tnum accent-ring" />
              </div>
              <div>
                <label class="block text-[11px] text-rose-400 mb-1">Fat (g)</label>
                <input id="mf-fat" type="number" step="0.1" min="0" placeholder="0"
                  value="${prefill ? prefill.fat : ''}"
                  class="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-sm text-white tnum accent-ring" />
              </div>
            </div>
            <label class="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer select-none">
              <input id="mf-save-custom" type="checkbox" class="rounded bg-zinc-950 border-zinc-700 accent-lime-400" />
              <span>Lưu món này vào "Thư viện món của tôi"</span>
            </label>
            <button type="submit" class="w-full py-2.5 rounded-xl font-extrabold text-sm accent-bg active:scale-[0.99] transition">
              Lưu món ăn
            </button>
          </form>
        </div>
      `;

      Utils.openModal('Thêm món ăn', html, (body) => {
        const libPane = body.querySelector('#pane-food-library');
        const manPane = body.querySelector('#pane-food-manual');
        const listEl = body.querySelector('#food-library-list');

        const syncModeUI = () => {
          body.querySelectorAll('[data-food-mode]').forEach((b) => {
            const isActive = b.getAttribute('data-food-mode') === activeMode;
            b.className = `py-1.5 text-xs font-bold rounded-lg transition ${isActive ? 'accent-bg' : 'text-zinc-400 hover:text-white'}`;
          });
          libPane.classList.toggle('hidden', activeMode !== 'library');
          manPane.classList.toggle('hidden', activeMode !== 'manual');
        };

        const syncCategoryUI = () => {
          body.querySelectorAll('[data-food-cat]').forEach((b) => {
            const isActive = b.getAttribute('data-food-cat') === activeCategory;
            b.className = `cat-chip shrink-0 px-2.5 py-1 rounded-lg text-xs font-semibold transition ${isActive ? 'accent-soft-bg border accent-border' : 'bg-zinc-900 border border-zinc-800 text-zinc-400'}`;
          });
        };

        const renderFoodList = () => {
          const q = searchQuery.trim().toLowerCase();
          const allFoods = State.getAllFoods().filter((f) => {
            const catOk = activeCategory === 'all' || f.category === activeCategory;
            const searchOk = !q || f.name.toLowerCase().includes(q);
            return catOk && searchOk;
          });

          if (allFoods.length === 0) {
            listEl.innerHTML = `<div class="p-4 text-center text-xs text-zinc-500">Không tìm thấy món phù hợp. Bạn có thể chuyển sang tab "Tự nhập chỉ số".</div>`;
            return;
          }

          listEl.innerHTML = allFoods.map((f) => `
            <div class="p-3 flex items-center justify-between gap-2 hover:bg-zinc-900/80">
              <div class="min-w-0">
                <div class="text-sm font-semibold text-white truncate">${Utils.escapeHtml(f.name)}</div>
                <div class="text-[11px] text-zinc-400 tnum">${Utils.escapeHtml(f.unit)} • <strong class="text-zinc-200">${f.calories} kcal</strong> (P ${f.protein} · C ${f.carbs} · F ${f.fat})</div>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <button type="button" data-quick-add="${f.id}" data-mult="0.5" class="px-2 py-1.5 rounded-lg bg-zinc-800 text-[11px] font-bold text-zinc-300 hover:text-white">0.5×</button>
                <button type="button" data-quick-add="${f.id}" data-mult="1" class="px-2.5 py-1.5 rounded-lg accent-bg text-xs font-extrabold active:scale-95">+1×</button>
              </div>
            </div>
          `).join('');

          listEl.querySelectorAll('[data-quick-add]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const fid = btn.getAttribute('data-quick-add');
              const mult = Number(btn.getAttribute('data-mult')) || 1;
              const food = State.getAllFoods().find((x) => x.id === fid);
              if (!food) return;

              const log = State.getDayLog();
              log.nutrition.meals[selectedMealKey].push({
                id: Utils.uid('meal'),
                foodId: food.id,
                name: food.name,
                servings: mult,
                unit: food.unit,
                calories: Utils.round0(food.calories * mult),
                protein: Utils.round1(food.protein * mult),
                carbs: Utils.round1(food.carbs * mult),
                fat: Utils.round1(food.fat * mult)
              });
              State.persist();
              Utils.closeModal();
              Utils.showToast(`Đã thêm ${food.name}${mult !== 1 ? ` (×${mult})` : ''}!`);
            });
          });
        };

        // Bind modal meal picker
        body.querySelectorAll('[data-pick-meal]').forEach((btn) => {
          btn.addEventListener('click', () => {
            selectedMealKey = btn.getAttribute('data-pick-meal');
            body.querySelectorAll('[data-pick-meal]').forEach((b) => {
              const active = b.getAttribute('data-pick-meal') === selectedMealKey;
              b.className = `py-1.5 px-1 rounded-xl text-[11px] font-semibold border transition ${active ? 'accent-bg border-transparent' : 'bg-zinc-950 border-zinc-800 text-zinc-300'}`;
            });
          });
        });

        // Bind mode switch
        body.querySelectorAll('[data-food-mode]').forEach((btn) => {
          btn.addEventListener('click', () => {
            activeMode = btn.getAttribute('data-food-mode');
            syncModeUI();
          });
        });

        // Bind category filter & search
        body.querySelectorAll('[data-food-cat]').forEach((btn) => {
          btn.addEventListener('click', () => {
            activeCategory = btn.getAttribute('data-food-cat');
            syncCategoryUI();
            renderFoodList();
          });
        });

        body.querySelector('#food-search-input').addEventListener('input', (e) => {
          searchQuery = e.target.value;
          renderFoodList();
        });

        // Bind Manual Submit
        manPane.addEventListener('submit', (e) => {
          e.preventDefault();
          const name = body.querySelector('#mf-name').value.trim();
          const unit = body.querySelector('#mf-unit').value.trim() || '1 phần';
          const calories = Utils.round0(body.querySelector('#mf-calories').value);
          const protein = Utils.round1(body.querySelector('#mf-protein').value);
          const carbs = Utils.round1(body.querySelector('#mf-carbs').value);
          const fat = Utils.round1(body.querySelector('#mf-fat').value);
          const saveCustom = body.querySelector('#mf-save-custom').checked;

          if (!name) return;

          if (saveCustom) {
            State.data.customFoods.unshift({
              id: Utils.uid('cf'),
              name,
              category: 'custom',
              unit,
              calories,
              protein,
              carbs,
              fat
            });
          }

          const log = State.getDayLog();
          log.nutrition.meals[selectedMealKey].push({
            id: Utils.uid('meal'),
            foodId: null,
            name,
            servings: 1,
            unit,
            calories,
            protein,
            carbs,
            fat
          });

          State.persist();
          Utils.closeModal();
          Utils.showToast(`Đã lưu "${name}"!`);
        });

        syncModeUI();
        syncCategoryUI();
        renderFoodList();
      });
    }
  };

  global.FitTrack.NutritionUI = NutritionUI;
})(window);
