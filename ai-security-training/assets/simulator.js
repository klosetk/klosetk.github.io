/*
 * Interactive checkpoints.
 *
 * Each checkpoint is a short run of items placed immediately after the module
 * it tests. A checkpoint declares its own action set, so the same renderer
 * handles a triage decision ("act / verify / report") and a classification
 * drill ("fine to paste / not into a consumer account") without a second
 * component.
 *
 * Scores accumulate into window.COURSE_SCORE.checkpoints, which course.js
 * combines with the knowledge check for the single figure sent to the LMS.
 */
(function (global) {
  'use strict';

  var states = {};   // checkpoint id -> run state

  function config(cpId) {
    var all = global.COURSE_DATA.checkpoints || [];
    for (var i = 0; i < all.length; i++) {
      if (all[i].id === cpId) return all[i];
    }
    return null;
  }

  function build(cpId) {
    var cp = config(cpId);
    if (!cp) return;

    states[cpId] = { index: 0, correct: 0, answers: [], total: cp.items.length };

    global.COURSE_SCORE = global.COURSE_SCORE || {};
    global.COURSE_SCORE.checkpoints = global.COURSE_SCORE.checkpoints || {};
    global.COURSE_SCORE.checkpoints[cpId] = {
      correct: 0, total: cp.items.length, done: false
    };

    render(cpId);
  }

  function render(cpId) {
    var cp = config(cpId);
    var st = states[cpId];
    var host = document.getElementById('cp-host-' + cpId);
    if (!host) return;

    var item = cp.items[st.index];
    host.innerHTML = '';

    var meta = document.createElement('p');
    meta.className = 'qmeta';
    meta.textContent = (cp.items.length > 1
      ? 'Item ' + (st.index + 1) + ' of ' + st.total + '  ·  '
      : '') + (item.context === 'work' ? 'At work' : 'Personal');
    host.appendChild(meta);

    var card = document.createElement('article');
    card.className = 'sim-item';

    [['sim-channel', item.channel], ['sim-from', item.from]].forEach(function (pair) {
      var p = document.createElement('p');
      p.className = pair[0];
      p.textContent = pair[1];
      card.appendChild(p);
    });

    var subj = document.createElement('h3');
    subj.className = 'sim-subject';
    subj.textContent = item.subject;
    card.appendChild(subj);

    var body = document.createElement('p');
    body.className = 'sim-body';
    body.textContent = item.body;
    card.appendChild(body);

    if (item.meta) {
      var m = document.createElement('p');
      m.className = 'sim-meta';
      m.textContent = item.meta;
      card.appendChild(m);
    }
    host.appendChild(card);

    var prompt = document.createElement('p');
    prompt.className = 'do-label';
    prompt.style.marginTop = '20px';
    prompt.textContent = 'What do you do?';
    host.appendChild(prompt);

    var group = document.createElement('div');
    group.className = 'sim-actions';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Choose a response');

    var live = document.createElement('div');
    live.className = 'sim-feedback-host';
    live.setAttribute('role', 'status');
    live.setAttribute('aria-live', 'polite');

    cp.actions.forEach(function (a) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sim-action';
      btn.setAttribute('data-action', a.id);

      var lab = document.createElement('span');
      lab.className = 'sim-action-label';
      lab.textContent = a.label;
      btn.appendChild(lab);

      var sub = document.createElement('span');
      sub.className = 'sim-action-sub';
      sub.textContent = a.sub;
      btn.appendChild(sub);

      btn.addEventListener('click', function () {
        grade(cpId, item, a.id, group, live);
      });
      group.appendChild(btn);
    });

    host.appendChild(group);
    host.appendChild(live);

    subj.setAttribute('tabindex', '-1');
    subj.focus();
  }

  function grade(cpId, item, chosen, group, live) {
    var cp = config(cpId);
    var st = states[cpId];
    var isCorrect = (chosen === item.correct);

    st.answers.push({ id: item.id, chosen: chosen, correct: isCorrect });
    if (isCorrect) st.correct++;

    var correctLabel = '';
    cp.actions.forEach(function (a) {
      if (a.id === item.correct) correctLabel = a.label;
    });

    Array.prototype.forEach.call(group.querySelectorAll('.sim-action'), function (b) {
      var id = b.getAttribute('data-action');
      b.disabled = true;
      b.classList.add('locked');
      if (id === item.correct) {
        b.classList.add('is-correct');
        var ok = document.createElement('span');
        ok.className = 'mark ok';
        ok.textContent = 'best response';
        b.appendChild(ok);
      }
      if (id === chosen && !isCorrect) {
        b.classList.add('is-wrong');
        var no = document.createElement('span');
        no.className = 'mark no';
        no.textContent = 'your choice';
        b.appendChild(no);
      }
    });

    var fb = document.createElement('div');
    fb.className = 'feedback ' + (isCorrect ? 'ok' : 'no');
    var title = document.createElement('strong');
    title.className = 'feedback-title';
    title.textContent = isCorrect
      ? '✓  ' + correctLabel + ' — correct'
      : '✗  The better response was: ' + correctLabel;
    fb.appendChild(title);
    var body = document.createElement('span');
    body.textContent = item.feedback[chosen] || '';
    fb.appendChild(body);
    live.appendChild(fb);

    if (global.SCORM && SCORM.available) {
      SCORM.recordInteraction(
        'cp-' + item.id, item.id, chosen, item.correct, isCorrect
      );
    }

    var next = document.createElement('button');
    next.type = 'button';
    next.className = 'btn';
    next.textContent = (st.index + 1 < st.total) ? 'Next item' : 'Continue';
    next.addEventListener('click', function () {
      st.index++;
      if (st.index < st.total) {
        render(cpId);
      } else {
        finish(cpId);
      }
    });
    live.appendChild(next);
    next.focus();
  }

  function finish(cpId) {
    var cp = config(cpId);
    var st = states[cpId];
    var host = document.getElementById('cp-host-' + cpId);

    global.COURSE_SCORE.checkpoints[cpId] = {
      correct: st.correct, total: st.total, done: true
    };

    host.innerHTML = '';

    /* Short checkpoints don't need a scorecard — the per-item feedback did
       the teaching. Just confirm and move on. */
    var recap = document.createElement('ul');
    recap.className = 'sim-recap';
    st.answers.forEach(function (a, i) {
      var li = document.createElement('li');
      li.className = a.correct ? 'ok' : 'no';
      li.textContent = (a.correct ? '✓ ' : '✗ ') + cp.items[i].subject;
      recap.appendChild(li);
    });
    host.appendChild(recap);

    var line = document.createElement('p');
    line.className = 'muted';
    line.textContent = st.correct + ' of ' + st.total
      + ' — this counts toward your final score.';
    host.appendChild(line);

    var cont = document.createElement('button');
    cont.type = 'button';
    cont.className = 'btn';
    cont.textContent = 'Carry on';
    cont.addEventListener('click', function () {
      if (global.COURSE_NAV) global.COURSE_NAV.advanceFromCheckpoint();
    });
    host.appendChild(cont);
    cont.focus();
  }

  global.SIMULATOR = { build: build };

})(window);
