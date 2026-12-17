/*
 * Two pieces of screen furniture:
 *
 *  1. The narration player. Audio is optional — if a file is missing the
 *     player hides itself and the transcript carries the content, so the
 *     course is complete with no audio at all.
 *
 *  2. The floating question affordance. Every answer it shows was written
 *     and approved in advance; nothing is generated at runtime, so the
 *     course cannot answer in a voice the author did not choose.
 */
(function (global) {
  'use strict';

  var fab, backdrop, openPanel = null, lastFocus = null;

  /* ---------------- narration ---------------- */

  function initAudio() {
    Array.prototype.forEach.call(document.querySelectorAll('.vo-audio'), function (a) {
      a.addEventListener('error', function () {
        var wrap = a.closest('.vo');
        if (wrap) wrap.classList.add('vo-missing');
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll('.qa-audio'), function (a) {
      a.addEventListener('error', function () { a.hidden = true; });
    });
  }

  function stopAllAudio() {
    Array.prototype.forEach.call(document.querySelectorAll('audio'), function (a) {
      if (!a.paused) { a.pause(); a.currentTime = 0; }
    });
  }

  /* ---------------- question panel ---------------- */

  function activeScreen() {
    return document.querySelector('.screen.active');
  }

  /* Panels live at body level, matched to their screen by id. */
  function panelFor(screenEl) {
    return screenEl ? document.getElementById('qa-panel-' + screenEl.id) : null;
  }

  function open() {
    var panel = panelFor(activeScreen());
    if (!panel) return;
    lastFocus = document.activeElement;
    panel.hidden = false;
    backdrop.hidden = false;
    fab.setAttribute('aria-expanded', 'true');
    openPanel = panel;
    var first = panel.querySelector('.qa-q');
    if (first) first.focus();
  }

  /* Idempotent on purpose: it also runs on every screen change, and the
     backdrop must end up hidden whatever state we were in — a stranded
     backdrop silently swallows every click on the page. */
  function close() {
    Array.prototype.forEach.call(document.querySelectorAll('.qa-panel'), function (panel) {
      Array.prototype.forEach.call(panel.querySelectorAll('.qa-q'), function (b) {
        b.setAttribute('aria-expanded', 'false');
        var a = document.getElementById(b.getAttribute('aria-controls'));
        if (a) a.hidden = true;
      });
      panel.hidden = true;
    });

    if (backdrop) backdrop.hidden = true;
    if (fab) fab.setAttribute('aria-expanded', 'false');

    var hadPanel = openPanel !== null;
    openPanel = null;

    if (hadPanel && lastFocus && lastFocus.focus) lastFocus.focus();
    lastFocus = null;
  }

  function toggleAnswer(btn) {
    var expanded = btn.getAttribute('aria-expanded') === 'true';
    var answer = document.getElementById(btn.getAttribute('aria-controls'));
    btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
    if (answer) answer.hidden = expanded;
  }

  function initPanels() {
    Array.prototype.forEach.call(document.querySelectorAll('.qa-q'), function (btn) {
      btn.addEventListener('click', function () { toggleAnswer(btn); });
    });
    Array.prototype.forEach.call(document.querySelectorAll('.qa-close'), function (btn) {
      btn.addEventListener('click', close);
    });
  }

  /* Hide the affordance on screens that have no authored questions. */
  function syncFab() {
    if (!fab) return;
    fab.hidden = !panelFor(activeScreen());
  }

  function init() {
    fab = document.getElementById('qa-fab');
    backdrop = document.getElementById('qa-backdrop');
    if (!fab || !backdrop) return;

    initAudio();
    initPanels();

    fab.addEventListener('click', function () {
      if (openPanel) close(); else open();
    });
    backdrop.addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && openPanel) close();
    });

    syncFab();
  }

  global.UI = {
    /* course.js calls this on every screen change. */
    onScreenChange: function () {
      close();
      stopAllAudio();
      syncFab();
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})(window);
