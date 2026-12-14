(function (global) {
  'use strict';
  global.FitTrack = global.FitTrack || {};

  const { State, Utils, OverviewUI, NutritionUI, WorkoutUI, SettingsUI } = global.FitTrack;

  function applyAccentTheme() {
    const accent = State.data.settings.accentColor === 'orange' ? 'orange' : 'neon';
    if (accent === 'orange') {
      document.documentElement.setAttribute('data-accent', 'orange');
    } else {
      document.documentElement.removeAttribute('data-accent');
    }
  }

  function renderHeaderDate() {
    const dateInput = document.getElementById('global-date-input');
    const friendlyLabel = document.getElementById('date-friendly-label');
    const todayBtn = document.getElementById('btn-today');
    const dateBar = document.getElementById('date-picker-bar');

    if (dateInput && dateInput.value !== State.selectedDate) {
      dateInput.value = State.selectedDate;
    }
    if (friendlyLabel) {
      friendlyLabel.textContent = Utils.getFriendlyDateLabel(State.selectedDate);
    }
    if (todayBtn) {
      const isToday = State.selectedDate === Utils.getTodayStr();
      todayBtn.classList.toggle('opacity-50', isToday);
    }
    if (dateBar) {
      dateBar.classList.toggle('hidden', State.activeTab === 'settings');
    }
  }

  function renderNavigation() {
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      const tab = btn.getAttribute('data-tab');
      const isActive = tab === State.activeTab;
      btn.classList.toggle('accent-text', isActive);
      btn.classList.toggle('text-zinc-500', !isActive);
      btn.classList.toggle('hover:text-zinc-300', !isActive);
    });

    ['overview', 'nutrition', 'workout', 'settings'].forEach((t) => {
      const panel = document.getElementById(`tab-${t}`);
      if (panel) panel.classList.toggle('hidden', t !== State.activeTab);
    });
  }

  function renderActiveTab() {
    applyAccentTheme();
    renderHeaderDate();
    renderNavigation();

    if (State.activeTab === 'overview') OverviewUI.render();
    else if (State.activeTab === 'nutrition') NutritionUI.render();
    else if (State.activeTab === 'workout') WorkoutUI.render();
    else if (State.activeTab === 'settings') SettingsUI.render();
  }

  function init() {
    // Bottom Navigation clicks
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        State.setTab(btn.getAttribute('data-tab'));
      });
    });

    // Global Date Picker events
    const dateInput = document.getElementById('global-date-input');
    if (dateInput) {
      dateInput.addEventListener('change', (e) => {
        if (e.target.value) State.setDate(e.target.value);
      });
    }

    const prevBtn = document.getElementById('btn-prev-day');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        State.setDate(Utils.shiftDateStr(State.selectedDate, -1));
      });
    }

    const nextBtn = document.getElementById('btn-next-day');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        State.setDate(Utils.shiftDateStr(State.selectedDate, 1));
      });
    }

    const todayBtn = document.getElementById('btn-today');
    if (todayBtn) {
      todayBtn.addEventListener('click', () => {
        State.setDate(Utils.getTodayStr());
      });
    }

    // Modal close events
    const modalBackdrop = document.getElementById('modal-backdrop');
    const modalClose = document.getElementById('modal-close');
    if (modalClose) modalClose.addEventListener('click', Utils.closeModal);
    if (modalBackdrop) {
      modalBackdrop.addEventListener('click', (e) => {
        if (e.target === modalBackdrop) Utils.closeModal();
      });
    }

    // Floating Rest Timer controls
    document.querySelectorAll('[data-timer-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.getAttribute('data-timer-action');
        if (action === 'sub15') State.adjustRestTimer(-15);
        else if (action === 'add15') State.adjustRestTimer(15);
        else if (action === 'toggle') State.toggleRestTimer();
        else if (action === 'stop') State.stopRestTimer(false);
      });
    });

    State.subscribe(renderActiveTab);
    renderActiveTab();
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
