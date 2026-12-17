/*
 * Visual + interaction enhancement layer.
 *
 * Runs on top of the generated course without changing its HTML:
 *   - prepends a hero image per screen (where one is configured)
 *   - turns the two static track columns into a clickable tabbed card
 *   - decorates every image on the page with an "AI generated" badge
 *
 * All changes are deferred until after DOMContentLoaded; course.js runs its
 * own init first, so this layer only decorates what is already on the page.
 */
(function () {
  'use strict';

  /* Hero image per screen, matched to the placement strategy:
     intro → cinematic opener. m1 → phishing invoice. m2 → voice cloning.
     m3 → workplace AI. m4 → prompt injection. r1 → reporting UI.
     close → confident, security-conscious employee. */
  var HEROES = {
    intro:   { file: 'focus-reading.jpg',    alt: 'An employee reviewing a document at a laptop in a busy office' },
    m0:      { file: 'before-after.jpg',     alt: 'Two phishing emails side by side — the old low-effort one and the new AI-assisted one' },
    m1:      { file: 'invoice-scam.jpg',     alt: 'A fraudulent invoice on screen with a prominent Update Payment Details button' },
    m2:      { file: 'voice-sample.jpg',     alt: 'An audio waveform labelled Voice Sample 3 seconds' },
    m3:      { file: 'at-work.jpg',          alt: 'A workplace laptop screen handling a confidential document' },
    m4:      { file: 'ai-assistant.jpg',     alt: 'An AI assistant acting on an instruction from a file it just read' },
    s1:      { file: 'habits-notepad.jpg',   alt: 'A notepad listing Verify requests, Protect your data, Use AI safely, Spot AI tricks, Report incidents' },
    r1:      { file: 'report-form.jpg',      alt: 'An employee reporting an incident on an IT security form' },
    results: { file: 'reflecting.jpg',       alt: 'A confident, thoughtful employee at their desk — someone who has finished the training' }
  };

  /* Which card illustrates each work/home track. */
  var TRACK_IMAGES = {
    m1: { work: 'focus-phone-call.jpg', home: 'sign-in.jpg' },
    m2: { work: 'deepfake-call.jpg',    home: 'phone-call.jpg' },
    m3: { work: 'at-work.jpg',          home: 'at-home.jpg' },
    m4: { work: 'ai-assistant.jpg',     home: 'sign-in.jpg' }
  };

  var TRACK_ALT = {
    'focus-phone-call.jpg': 'An employee on a verification call, invoice in hand',
    'sign-in.jpg':          'A sign-in screen offering authenticator, passkey or security key — and the same page as spoofed by a phishing link',
    'deepfake-call.jpg':    'A video call with a possible-deepfake warning overlaid — the CFO scenario',
    'phone-call.jpg':       'A phone screen showing a distressed incoming call — the family emergency scenario',
    'at-work.jpg':          'A workplace laptop handling a confidential document',
    'at-home.jpg':          'Personal data being considered before an upload',
    'ai-assistant.jpg':     'An AI assistant window showing what is allowed and what is not'
  };

  /* ---------- helpers ---------- */

  function el(tag, cls, attrs) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }

  function aiBadge() {
    var b = el('span', 'ai-badge');
    b.setAttribute('title', 'AI-generated image. No photo licensing required.');
    b.innerHTML = '<svg aria-hidden="true" viewBox="0 0 16 16"><path d="M3 11.5V4.5l5-2 5 2v7l-5 2zM8 4l-3 1.2v4.6l3 1.2 3-1.2V5.2zm0 2.2l1.6.7v1.4L8 9 6.4 8.3V6.9z" fill="currentColor"/></svg>'
      + '<span>AI generated</span>';
    return b;
  }

  function wrapImageWithBadge(img) {
    if (img.closest('.ai-wrap')) return;  // already wrapped
    var wrap = el('span', 'ai-wrap');
    img.parentNode.insertBefore(wrap, img);
    wrap.appendChild(img);
    wrap.appendChild(aiBadge());
  }

  /* ---------- hero images ---------- */

  function insertHeroes() {
    Object.keys(HEROES).forEach(function (sid) {
      var screen = document.getElementById(sid);
      if (!screen) return;
      var cfg = HEROES[sid];

      var fig = el('figure', 'hero');
      var img = el('img', '', {
        src: 'assets/img/' + cfg.file,
        alt: cfg.alt,
        loading: 'lazy'
      });
      fig.appendChild(img);
      fig.appendChild(aiBadge());

      // Insert directly after the eyebrow + h1/h2 pair so it reads as a page header.
      var h = screen.querySelector('h1, h2');
      if (h) h.parentNode.insertBefore(fig, h.nextSibling);
      else screen.insertBefore(fig, screen.firstChild);
    });
  }

  /* ---------- tabbed tracks ---------- */

  function buildTabs() {
    Object.keys(TRACK_IMAGES).forEach(function (sid) {
      var screen = document.getElementById(sid);
      if (!screen) return;

      var tracks = screen.querySelectorAll('.track');
      if (tracks.length < 2) return;

      var work = tracks[0];
      var home = tracks[1];
      var imgs = TRACK_IMAGES[sid];

      /* Drop a marker where work currently sits. The .map below moves
         work (and home) out of their original parent into panels, so by
         the time we need an insertion point work.parentNode is wrong. */
      var marker = document.createComment('tabs-anchor');
      work.parentNode.insertBefore(marker, work);

      var container = el('div', 'tabs');
      var tablist = el('div', 'tablist', { role: 'tablist' });

      var buttons = ['work', 'home'].map(function (key, i) {
        var btn = el('button', 'tab' + (i === 0 ? ' is-active' : ''), {
          type: 'button',
          role: 'tab',
          'aria-selected': i === 0 ? 'true' : 'false',
          'aria-controls': sid + '-panel-' + key,
          id: sid + '-tab-' + key
        });
        btn.innerHTML = (key === 'work'
          ? '<span class="tab-dot work"></span><span>At work</span>'
          : '<span class="tab-dot home"></span><span>At home</span>');
        tablist.appendChild(btn);
        return btn;
      });

      var panels = [work, home].map(function (track, i) {
        var key = i === 0 ? 'work' : 'home';
        var panel = el('div', 'tab-panel' + (i === 0 ? ' is-active' : ''), {
          role: 'tabpanel',
          id: sid + '-panel-' + key,
          'aria-labelledby': sid + '-tab-' + key
        });

        // Strip the inline track-head label — the tab now carries it.
        var oldLabel = track.querySelector('.track-head');
        if (oldLabel) oldLabel.remove();

        var imgFile = imgs[key];
        if (imgFile) {
          var fig = el('figure', 'track-figure');
          var img = el('img', '', {
            src: 'assets/img/' + imgFile,
            alt: TRACK_ALT[imgFile] || '',
            loading: 'lazy'
          });
          fig.appendChild(img);
          fig.appendChild(aiBadge());
          panel.appendChild(fig);
        }

        panel.appendChild(track);
        return panel;
      });

      // Put the tab wrapper where the marker is, then clean up the marker.
      marker.parentNode.insertBefore(container, marker);
      marker.parentNode.removeChild(marker);
      container.appendChild(tablist);
      panels.forEach(function (p) { container.appendChild(p); });

      function activate(i) {
        buttons.forEach(function (b, j) {
          var on = j === i;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        panels.forEach(function (p, j) {
          p.classList.toggle('is-active', j === i);
        });
      }

      buttons.forEach(function (b, i) {
        b.addEventListener('click', function () { activate(i); });
        b.addEventListener('keydown', function (e) {
          if (e.key === 'ArrowRight') { activate((i + 1) % buttons.length); buttons[(i + 1) % buttons.length].focus(); }
          if (e.key === 'ArrowLeft')  { var p = (i - 1 + buttons.length) % buttons.length; activate(p); buttons[p].focus(); }
        });
      });
    });
  }

  /* ---------- clickable stat cards ---------- */

  /* Make the stat block flip to show its source on click — small, cheap
     interaction that reinforces the attribution. */
  function makeStatsInteractive() {
    Array.prototype.forEach.call(document.querySelectorAll('.stat'), function (stat) {
      var src = stat.querySelector('.stat-src');
      if (!src) return;
      stat.classList.add('stat-interactive');
      stat.setAttribute('tabindex', '0');
      stat.setAttribute('role', 'button');
      stat.setAttribute('aria-label', 'Show source');

      stat.addEventListener('click', function () { stat.classList.toggle('is-flipped'); });
      stat.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          stat.classList.toggle('is-flipped');
        }
      });
    });
  }

  /* ---------- init ---------- */

  /* ---------- sticky audio player in the navbar ---------- */

  /* State for the one active player and its transcript. */
  var player = null;
  var transcriptPanel = null;
  var screenAudio = {};          // screen-id -> { src, transcript }
  var audioCompleted = {};       // screen-id -> true once heard end to end
  var transcriptRead = {};       // screen-id -> true once transcript dwelled on
  var currentScreenId = null;
  var userHasInteracted = false; // tracks the first gesture that unblocks autoplay
  var mutedCheckShown = false;
  var transcriptMode = false;    // user opted into reading instead of listening
  var transcriptTimer = null;    // interval for the dwell countdown

  function harvestAudio() {
    /* Pick the audio src and transcript text out of each screen's .vo block
       before CSS hides them. */
    Array.prototype.forEach.call(document.querySelectorAll('.screen'), function (screen) {
      var vo = screen.querySelector('.vo');
      if (!vo) return;
      var audio = vo.querySelector('audio');
      var t = vo.querySelector('.vo-transcript p');
      screenAudio[screen.id] = {
        src: audio ? audio.getAttribute('src') : '',
        transcript: t ? t.textContent.trim() : ''
      };
    });
  }

  function fmt(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    return m + ':' + (s < 10 ? '0' + s : s);
  }

  function buildStickyPlayer() {
    var navbar = document.querySelector('.navbar');
    var inner = navbar && navbar.querySelector('.navbar-inner');
    if (!navbar || !inner) return;

    /* Add the sticky player as a sibling above navbar-inner. Don't move
       the existing Back/Continue structure — course.js holds references
       to those elements. */

    var sp = el('div', 'sticky-player');

    var play = el('button', 'sp-play', { type: 'button', 'aria-label': 'Play narration' });
    play.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2l10 6-10 6z" fill="currentColor"/></svg>';

    var replay = el('button', 'sp-icon-btn sp-replay', { type: 'button', 'aria-label': 'Replay from the start' });
    replay.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true">'
      + '<path d="M8 3V1L4 4l4 3V5a4 4 0 1 1-4 4H2.5A5.5 5.5 0 1 0 8 3z" fill="currentColor"/>'
      + '</svg>';

    var vol = el('div', 'sp-volume');
    vol.innerHTML = '<button type="button" class="sp-icon-btn sp-vol-btn" aria-label="Mute">'
      + '<svg class="sp-vol-on" viewBox="0 0 16 16" aria-hidden="true">'
        + '<path d="M3 6v4h2l3 3V3L5 6H3zm8.5 2a3.5 3.5 0 0 0-2-3.15v6.3A3.5 3.5 0 0 0 11.5 8z" fill="currentColor"/>'
      + '</svg>'
      + '<svg class="sp-vol-off" viewBox="0 0 16 16" aria-hidden="true">'
        + '<path d="M3 6v4h2l3 3V3L5 6H3zm9.3 1l1.4-1.4-.7-.7L11.6 6.3 10.2 5l-.7.7L10.9 7 9.5 8.4l.7.7 1.4-1.4 1.4 1.4.7-.7L12.3 7z" fill="currentColor"/>'
      + '</svg>'
      + '</button>'
      + '<input type="range" class="sp-vol-slider" min="0" max="100" value="80" aria-label="Volume">';

    var time = el('span', 'sp-time');
    time.textContent = '0:00 / 0:00';

    var progress = el('div', 'sp-progress', { role: 'slider', 'aria-label': 'Playback position',
        'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': '0', tabindex: '0' });
    var track = el('div', 'sp-progress-track');
    var fill = el('div', 'sp-progress-fill');
    track.appendChild(fill);
    progress.appendChild(track);

    var tbtn = el('button', 'sp-transcript-btn', { type: 'button', 'aria-expanded': 'false' });
    tbtn.textContent = 'Transcript';

    var missing = el('span', 'sp-missing');
    missing.textContent = 'Narration not yet recorded for this screen.';
    missing.hidden = true;

    sp.appendChild(play);
    sp.appendChild(replay);
    sp.appendChild(vol);
    sp.appendChild(time);
    sp.appendChild(progress);
    sp.appendChild(missing);
    sp.appendChild(tbtn);

    navbar.insertBefore(sp, inner);

    /* Transcript panel lives at body level so it can slide up over the content. */
    var panel = el('div', 'sp-transcript');
    panel.innerHTML =
      '<div class="sp-transcript-inner">' +
        '<div class="sp-transcript-head">' +
          '<span class="sp-transcript-label">Transcript</span>' +
          '<button type="button" class="sp-transcript-close" aria-label="Close transcript">&#215;</button>' +
        '</div>' +
        '<p class="sp-transcript-body"></p>' +
        '<div id="sp-dwell" class="sp-dwell" aria-live="polite" hidden>' +
          '<div class="sp-dwell-bar"><div class="sp-dwell-bar-fill"></div></div>' +
          '<p class="sp-dwell-text">Reading time\u2026</p>' +
        '</div>' +
      '</div>';
    document.body.appendChild(panel);
    transcriptPanel = panel;

    /* One hidden <audio> element we repoint on screen change. */
    var audio = el('audio', '', { preload: 'metadata' });
    audio.style.display = 'none';
    sp.appendChild(audio);

    player = {
      wrap: sp, play: play, replay: replay, time: time, progress: progress, fill: fill,
      tbtn: tbtn, missing: missing, audio: audio, body: panel.querySelector('.sp-transcript-body'),
      volBtn: vol.querySelector('.sp-vol-btn'),
      volSlider: vol.querySelector('.sp-vol-slider')
    };

    /* Persist volume across screens and sessions. */
    var savedVol = parseFloat(localStorage.getItem('aiy-vol'));
    if (!isNaN(savedVol)) {
      player.volSlider.value = Math.round(savedVol * 100);
      audio.volume = savedVol;
    } else {
      audio.volume = 0.8;
    }
    updateVolIcon();

    play.addEventListener('click', toggle);

    replay.addEventListener('click', function () {
      if (!player.audio.src) return;
      player.audio.currentTime = 0;
      var p = player.audio.play();
      if (p && p.catch) p.then(function () { setPlayIcon(true); }).catch(function () {});
    });

    player.volSlider.addEventListener('input', function () {
      var v = parseInt(player.volSlider.value, 10) / 100;
      player.audio.volume = v;
      player.audio.muted = (v === 0);
      localStorage.setItem('aiy-vol', String(v));
      updateVolIcon();
    });

    player.volBtn.addEventListener('click', function () {
      var wasMuted = player.audio.muted || player.audio.volume === 0;
      if (wasMuted) {
        var restore = parseFloat(localStorage.getItem('aiy-vol-before-mute')) || 0.8;
        player.audio.muted = false;
        player.audio.volume = restore;
        player.volSlider.value = Math.round(restore * 100);
      } else {
        localStorage.setItem('aiy-vol-before-mute', String(player.audio.volume));
        player.audio.muted = true;
        player.volSlider.value = 0;
      }
      updateVolIcon();
    });
    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('loadedmetadata', updateTime);
    audio.addEventListener('error', function () {
      sp.classList.add('no-audio');
      missing.hidden = false;
    });

    progress.addEventListener('click', function (e) { seekFromEvent(e); });
    progress.addEventListener('keydown', function (e) {
      if (!audio.duration) return;
      if (e.key === 'ArrowRight') { audio.currentTime = Math.min(audio.duration, audio.currentTime + 5); e.preventDefault(); }
      if (e.key === 'ArrowLeft')  { audio.currentTime = Math.max(0, audio.currentTime - 5); e.preventDefault(); }
    });

    tbtn.addEventListener('click', toggleTranscript);
    panel.querySelector('.sp-transcript-close').addEventListener('click', closeTranscript);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && panel.classList.contains('is-open')) closeTranscript();
    });
  }

  function toggle() {
    if (!player || !player.audio.src) return;
    if (player.audio.paused) {
      player.audio.play().catch(function () {});
      setPlayIcon(true);
    } else {
      player.audio.pause();
      setPlayIcon(false);
    }
  }

  function setPlayIcon(playing) {
    player.play.innerHTML = playing
      ? '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h4v12H3zM9 2h4v12H9z" fill="currentColor"/></svg>'
      : '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2l10 6-10 6z" fill="currentColor"/></svg>';
    player.play.setAttribute('aria-label', playing ? 'Pause narration' : 'Play narration');
  }

  function updateTime() {
    if (!player) return;
    var cur = player.audio.currentTime || 0;
    var dur = player.audio.duration || 0;
    player.time.textContent = fmt(cur) + ' / ' + fmt(dur);
    var pct = dur ? (cur / dur) * 100 : 0;
    player.fill.style.width = pct + '%';
    player.progress.setAttribute('aria-valuenow', String(Math.round(pct)));
  }

  function onEnded() {
    setPlayIcon(false);
    if (currentScreenId) markAudioCompleted(currentScreenId);
  }

  function updateVolIcon() {
    if (!player) return;
    var muted = player.audio.muted || player.audio.volume === 0;
    player.volBtn.classList.toggle('is-muted', muted);
    player.volBtn.setAttribute('aria-label', muted ? 'Unmute' : 'Mute');
  }

  function seekFromEvent(e) {
    if (!player || !player.audio.duration) return;
    var rect = player.progress.getBoundingClientRect();
    var ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    player.audio.currentTime = ratio * player.audio.duration;
  }

  function toggleTranscript() {
    if (!transcriptPanel) return;
    if (transcriptPanel.classList.contains('is-open')) closeTranscript();
    else openTranscript();
  }

  function openTranscript() {
    transcriptPanel.classList.add('is-open');
    player.tbtn.setAttribute('aria-expanded', 'true');
    player.tbtn.classList.add('is-open');
    startTranscriptDwell();
  }

  /* Reading the transcript is accessibility-equivalent to listening, so it
     must take as long. We start a timer sized by the audio clip's own
     duration (or by a word-count estimate when audio isn't loaded yet) and
     only mark the screen as "read" when it expires. A visible countdown
     tells the learner what they're waiting for.

     If the learner has already satisfied the gate (listened in full, or
     dwelled once on this screen), reopening the transcript shows no
     countdown. */
  function startTranscriptDwell() {
    if (!currentScreenId) return;
    var meter = document.getElementById('sp-dwell');
    if (transcriptTimer) { clearInterval(transcriptTimer); transcriptTimer = null; }

    var sid = currentScreenId;
    if (audioCompleted[sid] || transcriptRead[sid]) {
      if (meter) meter.hidden = true;
      return;
    }

    // Dwell length: audio duration if known, otherwise words / 3 wps.
    var dur = (player && player.audio && player.audio.duration) || 0;
    if (!dur || !isFinite(dur)) {
      var entry = screenAudio[sid] || {};
      var words = (entry.transcript || '').split(/\s+/).filter(Boolean).length;
      dur = Math.max(10, Math.ceil(words / 3.0));   // ~180 wpm pace
    }
    dur = Math.ceil(dur);

    var started = Date.now();
    if (meter) meter.hidden = false;
    renderDwell(meter, dur, 0);

    transcriptTimer = setInterval(function () {
      var elapsed = (Date.now() - started) / 1000;
      if (elapsed >= dur || !transcriptPanel.classList.contains('is-open')) {
        clearInterval(transcriptTimer);
        transcriptTimer = null;
        if (transcriptPanel.classList.contains('is-open')) {
          markTranscriptRead(sid);
          if (meter) renderDwellDone(meter);
        }
        return;
      }
      renderDwell(meter, dur, elapsed);
    }, 250);
  }

  function renderDwell(meter, total, elapsed) {
    if (!meter) return;
    var remaining = Math.max(0, Math.ceil(total - elapsed));
    var pct = Math.min(100, (elapsed / total) * 100);
    meter.querySelector('.sp-dwell-bar-fill').style.width = pct + '%';
    meter.querySelector('.sp-dwell-text').textContent =
      'Keep reading — unlocks in ' + fmt(remaining);
  }

  function renderDwellDone(meter) {
    if (!meter) return;
    meter.querySelector('.sp-dwell-bar-fill').style.width = '100%';
    meter.querySelector('.sp-dwell-text').textContent = 'Section complete. You can continue when ready.';
    meter.classList.add('is-done');
  }

  function closeTranscript() {
    transcriptPanel.classList.remove('is-open');
    player.tbtn.setAttribute('aria-expanded', 'false');
    player.tbtn.classList.remove('is-open');
    if (transcriptTimer) { clearInterval(transcriptTimer); transcriptTimer = null; }
    // Reset the dwell meter when closing so reopening restarts timing fresh
    // (unless the gate's already satisfied, which the start logic handles).
    var meter = document.getElementById('sp-dwell');
    if (meter) {
      meter.classList.remove('is-done');
      meter.querySelector('.sp-dwell-bar-fill').style.width = '0%';
    }
  }

  function loadScreenAudio(screenId) {
    if (!player) return;
    var entry = screenAudio[screenId] || { src: '', transcript: '' };
    currentScreenId = screenId;

    // Stop whatever was playing.
    try { player.audio.pause(); } catch (e) {}
    player.audio.currentTime = 0;
    setPlayIcon(false);
    closeTranscript();

    player.wrap.classList.remove('no-audio');
    player.missing.hidden = true;

    player.body.textContent = entry.transcript
      || 'No transcript for this screen.';

    if (entry.src) {
      player.audio.src = entry.src;
      player.audio.load();
      // Autoplay is for listening mode only. Transcript-mode learners get
      // silence by default; if they want audio on a specific screen, the
      // play button is one click away.
      if (!transcriptMode) {
        var p = player.audio.play();
        if (p && p.catch) {
          p.then(function () { setPlayIcon(true); })
           .catch(function () { showAutoplayPrompt(); setPlayIcon(false); });
        }
      }
    } else {
      player.audio.removeAttribute('src');
      player.audio.load();
      player.wrap.classList.add('no-audio');
      player.missing.hidden = false;
    }

    player.time.textContent = '0:00 / 0:00';
    player.fill.style.width = '0%';

    updateContinueGate();

    // Transcript-mode users land on each screen with the transcript open
    // and the dwell timer running. Running this on the next tick gives the
    // <audio> element time to report metadata.
    if (transcriptMode && entry.src) {
      setTimeout(function () { openTranscript(); }, 400);
    }
  }

  /* ---------- gated Continue button ---------- */

  function needsGate(screenEl) {
    if (!screenEl) return false;
    var kind = screenEl.dataset.kind;
    // Only content screens have the Continue button. Checkpoints, quiz, and
    // results manage their own navigation and are not gated.
    if (kind !== 'content') return false;
    var entry = screenAudio[screenEl.id];
    return !!(entry && entry.src);
  }

  function updateContinueGate() {
    var next = document.getElementById('btn-next');
    if (!next) return;
    var screen = document.querySelector('.screen.active');
    if (!screen) return;

    if (!needsGate(screen)) {
      next.classList.remove('is-gated');
      next.removeAttribute('data-gate-reason');
      return;
    }

    var sid = screen.id;
    var passed = audioCompleted[sid] || transcriptRead[sid];

    if (passed) {
      next.classList.remove('is-gated');
      next.removeAttribute('data-gate-reason');
    } else {
      next.classList.add('is-gated');
      next.setAttribute('data-gate-reason', 'Listen to the narration or read the transcript first.');
    }
  }

  function markAudioCompleted(sid) {
    audioCompleted[sid] = true;
    if (sid === currentScreenId) updateContinueGate();
  }

  function markTranscriptRead(sid) {
    transcriptRead[sid] = true;
    if (sid === currentScreenId) updateContinueGate();
  }

  function installContinueGate() {
    var next = document.getElementById('btn-next');
    if (!next) return;

    // Capture-phase listener intercepts the click before course.js sees it.
    next.addEventListener('click', function (e) {
      if (next.classList.contains('is-gated')) {
        e.stopPropagation();
        e.preventDefault();
        showGatePrompt();
      }
    }, true);
  }

  function showGatePrompt() {
    var existing = document.getElementById('gate-toast');
    if (existing) existing.remove();

    var t = el('div', 'gate-toast', { id: 'gate-toast', role: 'status' });
    t.innerHTML = '<p><strong>Listen to the narration first.</strong> '
      + 'Or open the transcript and read it to the end.</p>';
    document.body.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('is-visible'); });
    setTimeout(function () {
      t.classList.remove('is-visible');
      setTimeout(function () { t.remove(); }, 300);
    }, 3200);
  }

  /* ---------- autoplay prompt (first-screen gesture requirement) ---------- */

  function showAutoplayPrompt() {
    if (userHasInteracted) return; // after first gesture, autoplay works
    var existing = document.getElementById('autoplay-prompt');
    if (existing) return;

    var p = el('div', 'autoplay-prompt', { id: 'autoplay-prompt', role: 'dialog',
      'aria-labelledby': 'autoplay-prompt-h' });
    p.innerHTML =
      '<div class="autoplay-prompt-inner">' +
        '<h3 id="autoplay-prompt-h">Turn your sound on</h3>' +
        '<p>This training uses voiced instruction. Each section needs to be '
        + 'heard or read to the end before you can continue.</p>' +
        '<p class="autoplay-tip">If your speakers are muted or you&rsquo;d '
        + 'rather read, open the <strong>Transcript</strong> for each '
        + 'section instead.</p>' +
        '<button type="button" class="btn autoplay-start">Start the audio</button>' +
        '<button type="button" class="btn secondary autoplay-mute">I&rsquo;ll read the transcripts</button>' +
      '</div>';
    document.body.appendChild(p);

    p.querySelector('.autoplay-start').addEventListener('click', function () {
      userHasInteracted = true;
      if (player && player.audio.src) {
        player.audio.play().then(function () { setPlayIcon(true); }).catch(function () {});
      }
      p.remove();
    });

    p.querySelector('.autoplay-mute').addEventListener('click', function () {
      userHasInteracted = true;
      // Flag transcript mode so new screens auto-open the transcript. Each
      // screen still has to sit through its own reading timer; opting in
      // doesn't skip the dwell.
      transcriptMode = true;
      openTranscript();
      p.remove();
    });
  }

  function markFirstGesture() {
    userHasInteracted = true;
    document.removeEventListener('click', markFirstGesture, true);
  }

  function init() {
    harvestAudio();
    insertHeroes();
    buildTabs();
    makeStatsInteractive();
    buildStickyPlayer();
    installContinueGate();

    document.addEventListener('click', markFirstGesture, true);

    /* Point the player at the initially-active screen. */
    var active = document.querySelector('.screen.active');
    if (active) loadScreenAudio(active.id);

    /* Watch for screen changes. course.js toggles the .active class on
       the current screen, so a mutation observer on the main container
       catches every navigation. */
    var main = document.getElementById('main') || document.body;
    var observer = new MutationObserver(function () {
      var now = document.querySelector('.screen.active');
      if (now && now.id !== currentScreenId) loadScreenAudio(now.id);
    });
    observer.observe(main, { attributes: true, subtree: true, attributeFilter: ['class'] });

    /* Auto-play the answer audio when a FAQ question is opened, and pause
       the narration while it plays so they don't overlap. */
    document.body.addEventListener('click', function (e) {
      var q = e.target.closest ? e.target.closest('.qa-q') : null;
      if (!q) return;
      // Give ui.js a tick to update aria-expanded, then act on the new state.
      setTimeout(function () {
        if (q.getAttribute('aria-expanded') !== 'true') return;
        var answer = document.getElementById(q.getAttribute('aria-controls'));
        if (!answer) return;
        var qAudio = answer.querySelector('audio');
        if (!qAudio) return;

        // Stop other question audios in the same panel.
        var panel = q.closest('.qa-panel');
        if (panel) {
          Array.prototype.forEach.call(panel.querySelectorAll('audio'), function (a) {
            if (a !== qAudio && !a.paused) { a.pause(); a.currentTime = 0; }
          });
        }

        // Pause the main narration during the FAQ answer.
        if (player && !player.audio.paused) {
          player.audio.pause();
          setPlayIcon(false);
        }

        var pr = qAudio.play();
        if (pr && pr.catch) pr.catch(function () { /* missing or blocked */ });
      }, 10);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
