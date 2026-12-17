/*
 * SCORM API adapter — discovers and drives either SCORM 1.2 or SCORM 2004.
 *
 * The same content build works against both runtimes. On init we walk up the
 * window hierarchy (and opener chain) looking for API_1484_11 first, then API.
 * Every public method below normalizes to whichever was found.
 *
 * If no API is found the adapter degrades to a no-op with console warnings, so
 * the course still runs standalone (preview, QA, or plain web hosting).
 */
(function (global) {
  'use strict';

  var MAX_DEPTH = 10;

  var api = null;          // the discovered API object
  var version = null;      // '1.2' | '2004' | null
  var initialized = false;
  var terminated = false;

  function log(msg) {
    if (global.console && console.warn) console.warn('[SCORM] ' + msg);
  }

  function findAPIIn(win) {
    var depth = 0;
    while (win && depth < MAX_DEPTH) {
      if (win.API_1484_11) return { obj: win.API_1484_11, version: '2004' };
      if (win.API) return { obj: win.API, version: '1.2' };
      if (win.parent === win) break;
      win = win.parent;
      depth++;
    }
    return null;
  }

  function discover() {
    var found = findAPIIn(global);
    if (!found && global.opener && !global.opener.closed) {
      try { found = findAPIIn(global.opener); } catch (e) { /* cross-origin */ }
    }
    if (!found && global.top !== global) {
      try { found = findAPIIn(global.top); } catch (e) { /* cross-origin */ }
    }
    return found;
  }

  /* --- key mapping -------------------------------------------------- */

  var KEYS = {
    '1.2': {
      init: 'LMSInitialize', finish: 'LMSFinish',
      get: 'LMSGetValue', set: 'LMSSetValue', commit: 'LMSCommit',
      error: 'LMSGetLastError', errorString: 'LMSGetErrorString',
      completion: 'cmi.core.lesson_status',
      success: 'cmi.core.lesson_status',
      scoreRaw: 'cmi.core.score.raw',
      scoreMin: 'cmi.core.score.min',
      scoreMax: 'cmi.core.score.max',
      location: 'cmi.core.lesson_location',
      suspend: 'cmi.suspend_data',
      learner: 'cmi.core.student_name',
      sessionTime: 'cmi.core.session_time'
    },
    '2004': {
      init: 'Initialize', finish: 'Terminate',
      get: 'GetValue', set: 'SetValue', commit: 'Commit',
      error: 'GetLastError', errorString: 'GetErrorString',
      completion: 'cmi.completion_status',
      success: 'cmi.success_status',
      scoreRaw: 'cmi.score.raw',
      scoreMin: 'cmi.score.min',
      scoreMax: 'cmi.score.max',
      scoreScaled: 'cmi.score.scaled',
      location: 'cmi.location',
      suspend: 'cmi.suspend_data',
      learner: 'cmi.learner_name',
      sessionTime: 'cmi.session_time'
    }
  };

  function k(name) { return KEYS[version] ? KEYS[version][name] : null; }

  /* --- session time --------------------------------------------------- */

  var startedAt = null;

  function iso8601Duration(ms) {
    var total = Math.floor(ms / 1000);
    var h = Math.floor(total / 3600);
    var m = Math.floor((total % 3600) / 60);
    var s = total % 60;
    return 'PT' + h + 'H' + m + 'M' + s + 'S';
  }

  function hhmmss(ms) {
    var total = Math.floor(ms / 1000);
    var h = Math.floor(total / 3600);
    var m = Math.floor((total % 3600) / 60);
    var s = total % 60;
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    return pad(h) + ':' + pad(m) + ':' + pad(s);
  }

  /* --- public surface ------------------------------------------------- */

  var SCORM = {

    get available() { return api !== null; },
    get version() { return version; },

    init: function () {
      if (initialized) return true;
      var found = discover();
      if (!found) {
        log('No LMS API found — running in standalone mode. Progress will not be recorded.');
        return false;
      }
      api = found.obj;
      version = found.version;

      var ok = api[k('init')]('');
      if (ok !== 'true' && ok !== true) {
        log('Initialize failed: ' + this.lastError());
        api = null;
        return false;
      }
      initialized = true;
      startedAt = Date.now();

      // Mark incomplete on entry if the LMS has no status yet.
      var status = this.get(k('completion'));
      if (version === '1.2') {
        if (!status || status === 'not attempted' || status === '') {
          this.set(k('completion'), 'incomplete');
        }
      } else {
        if (!status || status === 'unknown' || status === '') {
          this.set(k('completion'), 'incomplete');
        }
      }
      this.commit();
      return true;
    },

    get: function (element) {
      if (!initialized || !api) return '';
      return api[k('get')](element);
    },

    set: function (element, value) {
      if (!initialized || !api) return false;
      var ok = api[k('set')](element, String(value));
      if (ok !== 'true' && ok !== true) {
        log('SetValue failed for ' + element + ': ' + this.lastError());
        return false;
      }
      return true;
    },

    commit: function () {
      if (!initialized || !api) return false;
      var ok = api[k('commit')]('');
      return ok === 'true' || ok === true;
    },

    lastError: function () {
      if (!api) return 'no api';
      var code = api[k('error')]();
      var text = api[k('errorString')] ? api[k('errorString')](code) : '';
      return code + ' ' + text;
    },

    learnerName: function () {
      var n = this.get(k('learner'));
      return n || '';
    },

    /* bookmarking ---------------------------------------------------- */

    saveLocation: function (loc) {
      this.set(k('location'), loc);
      this.commit();
    },

    getLocation: function () {
      return this.get(k('location')) || '';
    },

    saveSuspend: function (obj) {
      try {
        this.set(k('suspend'), JSON.stringify(obj));
        this.commit();
      } catch (e) { log('suspend_data write failed'); }
    },

    getSuspend: function () {
      var raw = this.get(k('suspend'));
      if (!raw) return null;
      try { return JSON.parse(raw); } catch (e) { return null; }
    },

    /* scoring -------------------------------------------------------- */

    setScore: function (raw, min, max, passed) {
      this.set(k('scoreMin'), min);
      this.set(k('scoreMax'), max);
      this.set(k('scoreRaw'), raw);

      if (version === '2004') {
        var scaled = max > min ? (raw - min) / (max - min) : 0;
        this.set('cmi.score.scaled', scaled.toFixed(4));
        this.set('cmi.success_status', passed ? 'passed' : 'failed');
        this.set('cmi.completion_status', 'completed');
      } else {
        // SCORM 1.2 folds success and completion into lesson_status.
        this.set('cmi.core.lesson_status', passed ? 'passed' : 'failed');
      }
      this.commit();
    },

    setComplete: function () {
      if (version === '2004') {
        this.set('cmi.completion_status', 'completed');
      } else {
        var current = this.get('cmi.core.lesson_status');
        if (current !== 'passed' && current !== 'failed') {
          this.set('cmi.core.lesson_status', 'completed');
        }
      }
      this.commit();
    },

    /* interaction reporting ------------------------------------------ */

    recordInteraction: function (index, id, learnerResponse, correctResponse, correct) {
      var p = 'cmi.interactions.' + index + '.';
      this.set(p + 'id', id);
      this.set(p + 'type', 'choice');
      if (version === '2004') {
        this.set(p + 'learner_response', learnerResponse);
        this.set(p + 'result', correct ? 'correct' : 'incorrect');
        this.set(p + 'correct_responses.0.pattern', correctResponse);
      } else {
        this.set(p + 'student_response', learnerResponse);
        this.set(p + 'result', correct ? 'correct' : 'wrong');
        this.set(p + 'correct_responses.0.pattern', correctResponse);
      }
      this.commit();
    },

    /* teardown -------------------------------------------------------- */

    finish: function () {
      if (!initialized || terminated || !api) return;
      if (startedAt) {
        var elapsed = Date.now() - startedAt;
        this.set(k('sessionTime'), version === '2004' ? iso8601Duration(elapsed) : hhmmss(elapsed));
      }
      this.commit();
      api[k('finish')]('');
      terminated = true;
      initialized = false;
    }
  };

  // Make sure the session closes even if the learner just shuts the tab.
  global.addEventListener('beforeunload', function () { SCORM.finish(); });
  global.addEventListener('pagehide', function () { SCORM.finish(); });

  global.SCORM = SCORM;

})(window);
