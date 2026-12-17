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

      // Insert the tab wrapper where the first track was, then move both tracks into it.
      work.parentNode.insertBefore(container, work);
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
  var screenAudio = {};   // screen-id -> { src, transcript }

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

    /* Reshape the navbar: existing Back/Continue row moves inside a new
       `.navbar-nav-row`, with the sticky player above it. */
    var navRow = el('div', 'navbar-nav-row');
    while (inner.firstChild) navRow.appendChild(inner.firstChild);

    var sp = el('div', 'sticky-player');

    var play = el('button', 'sp-play', { type: 'button', 'aria-label': 'Play narration' });
    play.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2l10 6-10 6z" fill="currentColor"/></svg>';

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
    sp.appendChild(time);
    sp.appendChild(progress);
    sp.appendChild(missing);
    sp.appendChild(tbtn);

    inner.appendChild(sp);
    inner.appendChild(navRow);

    /* Transcript panel lives at body level so it can slide up over the content. */
    var panel = el('div', 'sp-transcript');
    panel.innerHTML =
      '<div class="sp-transcript-inner">' +
        '<div class="sp-transcript-head">' +
          '<span class="sp-transcript-label">Transcript</span>' +
          '<button type="button" class="sp-transcript-close" aria-label="Close transcript">&#215;</button>' +
        '</div>' +
        '<p class="sp-transcript-body"></p>' +
      '</div>';
    document.body.appendChild(panel);
    transcriptPanel = panel;

    /* One hidden <audio> element we repoint on screen change. */
    var audio = el('audio', '', { preload: 'metadata' });
    audio.style.display = 'none';
    sp.appendChild(audio);

    player = {
      wrap: sp, play: play, time: time, progress: progress, fill: fill,
      tbtn: tbtn, missing: missing, audio: audio, body: panel.querySelector('.sp-transcript-body')
    };

    play.addEventListener('click', toggle);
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

  function onEnded() { setPlayIcon(false); }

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
  }

  function closeTranscript() {
    transcriptPanel.classList.remove('is-open');
    player.tbtn.setAttribute('aria-expanded', 'false');
    player.tbtn.classList.remove('is-open');
  }

  function loadScreenAudio(screenId) {
    if (!player) return;
    var entry = screenAudio[screenId] || { src: '', transcript: '' };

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
      // HEAD-style check: just set src and let the error handler flip the UI
      // if the file isn't there. Keeps this simple and doesn't block init.
      player.audio.src = entry.src;
      player.audio.load();
    } else {
      player.audio.removeAttribute('src');
      player.audio.load();
      player.wrap.classList.add('no-audio');
      player.missing.hidden = false;
    }

    player.time.textContent = '0:00 / 0:00';
    player.fill.style.width = '0%';
  }

  function init() {
    harvestAudio();
    insertHeroes();
    buildTabs();
    makeStatsInteractive();
    buildStickyPlayer();

    /* Point the player at the initially-active screen. */
    var active = document.querySelector('.screen.active');
    if (active) loadScreenAudio(active.id);

    /* Watch for screen changes. course.js toggles the .active class on
       the current screen, so a mutation observer on the main container
       catches every navigation. */
    var main = document.getElementById('main') || document.body;
    var observer = new MutationObserver(function () {
      var now = document.querySelector('.screen.active');
      if (now) loadScreenAudio(now.id);
    });
    observer.observe(main, { attributes: true, subtree: true, attributeFilter: ['class'] });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
