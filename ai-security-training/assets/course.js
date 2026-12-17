/*
 * Course runtime: screen navigation, quiz assembly, scoring, SCORM reporting.
 * Content screens are generated statically by build.py. This file handles
 * everything interactive.
 */
(function () {
  'use strict';

  var screens = [];
  var current = 0;
  var quizState = null;

  var el = {
    progressBar: null,
    progressText: null,
    back: null,
    next: null,
    stepLabel: null,
    status: null
  };

  /* ---------- utilities ---------- */

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function pickOnePerObjective(bank, objectives) {
    var out = [];
    objectives.forEach(function (o) {
      var candidates = bank.filter(function (q) { return q.objective === o.id; });
      if (candidates.length) {
        out.push(candidates[Math.floor(Math.random() * candidates.length)]);
      }
    });
    return out;
  }

  /* ---------- navigation ---------- */

  function showScreen(i) {
    if (i < 0 || i >= screens.length) return;
    screens[current].classList.remove('active');
    current = i;
    var s = screens[current];
    s.classList.add('active');

    // Move focus to the new screen's heading so screen readers announce it.
    var h = s.querySelector('h1, h2');
    if (h) {
      h.setAttribute('tabindex', '-1');
      h.focus();
    }
    window.scrollTo(0, 0);

    if (window.UI) UI.onScreenChange();

    updateChrome();
    if (window.SCORM && SCORM.available) {
      SCORM.saveLocation(s.id);
    }
  }

  function updateChrome() {
    var pct = Math.round(((current + 1) / screens.length) * 100);
    el.progressBar.style.width = pct + '%';
    el.progressBar.parentNode.setAttribute('aria-valuenow', String(pct));
    el.progressText.textContent = pct + '%';
    el.stepLabel.textContent = 'Section ' + (current + 1) + ' of ' + screens.length;

    el.back.disabled = (current === 0);

    var s = screens[current];
    if (s.dataset.kind === 'quiz' || s.dataset.kind === 'checkpoint') {
      el.next.style.display = 'none';
    } else if (s.dataset.kind === 'results') {
      el.next.style.display = 'none';
      el.back.disabled = true;
    } else {
      el.next.style.display = '';
      el.next.disabled = false;
      var nk = screens[current + 1] && screens[current + 1].dataset.kind;
      el.next.textContent = nk === 'quiz' ? 'Start the knowledge check'
        : nk === 'checkpoint' ? 'Try it'
        : 'Continue';
    }
  }

  /* ---------- quiz ---------- */

  function buildQuiz() {
    var data = window.COURSE_DATA;
    var served = pickOnePerObjective(data.assessment.bank, data.objectives);
    quizState = {
      items: served,
      index: 0,
      answers: [],
      correctCount: 0
    };
    renderQuestion();
  }

  function renderQuestion() {
    var host = document.getElementById('quiz-host');
    var q = quizState.items[quizState.index];
    var opts = shuffle(q.options);

    host.innerHTML = '';

    var meta = document.createElement('p');
    meta.className = 'qmeta';
    meta.textContent = 'Question ' + (quizState.index + 1) + ' of ' + quizState.items.length;
    host.appendChild(meta);

    var form = document.createElement('form');
    form.setAttribute('novalidate', '');

    var fs = document.createElement('fieldset');
    var lg = document.createElement('legend');
    lg.textContent = q.prompt;
    fs.appendChild(lg);

    opts.forEach(function (o) {
      var label = document.createElement('label');
      label.className = 'option';
      label.setAttribute('data-opt', o.id);

      var input = document.createElement('input');
      input.type = 'radio';
      input.name = 'answer';
      input.value = o.id;

      var span = document.createElement('span');
      span.textContent = o.text;

      label.appendChild(input);
      label.appendChild(span);
      fs.appendChild(label);

      input.addEventListener('change', function () {
        Array.prototype.forEach.call(fs.querySelectorAll('.option'), function (l) {
          l.classList.remove('chosen');
        });
        label.classList.add('chosen');
        submitBtn.disabled = false;
      });
    });

    form.appendChild(fs);

    var submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.className = 'btn';
    submitBtn.textContent = 'Check answer';
    submitBtn.disabled = true;
    submitBtn.style.marginTop = '8px';
    form.appendChild(submitBtn);

    var live = document.createElement('div');
    live.id = 'quiz-feedback';
    live.setAttribute('role', 'status');
    live.setAttribute('aria-live', 'polite');
    form.appendChild(live);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var choice = fs.querySelector('input[name="answer"]:checked');
      if (!choice) return;
      gradeQuestion(q, choice.value, fs, submitBtn, live);
    });

    host.appendChild(form);

    // Focus the question text so the learner lands on it.
    lg.setAttribute('tabindex', '-1');
    lg.focus();
  }

  function gradeQuestion(q, chosenId, fs, submitBtn, live) {
    var keyed = q.options.filter(function (o) { return o.correct; })[0];
    var isCorrect = (chosenId === keyed.id);

    quizState.answers.push({ id: q.id, chosen: chosenId, correct: isCorrect });
    if (isCorrect) quizState.correctCount++;

    // Lock the options and mark them in text as well as colour.
    Array.prototype.forEach.call(fs.querySelectorAll('.option'), function (label) {
      var optId = label.getAttribute('data-opt');
      var input = label.querySelector('input');
      input.disabled = true;
      label.classList.add('locked');
      label.classList.remove('chosen');

      if (optId === keyed.id) {
        label.classList.add('is-correct');
        var ok = document.createElement('span');
        ok.className = 'mark ok';
        ok.textContent = '— correct answer';
        label.appendChild(ok);
      } else if (optId === chosenId) {
        label.classList.add('is-wrong');
        var no = document.createElement('span');
        no.className = 'mark no';
        no.textContent = '— your answer';
        label.appendChild(no);
      }
    });

    submitBtn.disabled = true;
    submitBtn.style.display = 'none';

    var fb = document.createElement('div');
    fb.className = 'feedback ' + (isCorrect ? 'ok' : 'no');
    var title = document.createElement('strong');
    title.className = 'feedback-title';
    title.textContent = isCorrect ? '✓  Correct' : '✗  Not quite';
    var body = document.createElement('span');
    body.textContent = isCorrect ? q.feedbackCorrect : q.feedbackIncorrect;
    fb.appendChild(title);
    fb.appendChild(body);
    live.appendChild(fb);

    if (window.SCORM && SCORM.available) {
      SCORM.recordInteraction(
        quizState.index, q.id, chosenId, keyed.id, isCorrect
      );
    }

    var nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'btn';
    nextBtn.textContent = (quizState.index + 1 < quizState.items.length)
      ? 'Next question'
      : 'See your result';
    nextBtn.addEventListener('click', function () {
      quizState.index++;
      if (quizState.index < quizState.items.length) {
        renderQuestion();
      } else {
        finishQuiz();
      }
    });
    live.appendChild(nextBtn);
    nextBtn.focus();
  }

  function finishQuiz() {
    var data = window.COURSE_DATA;

    var quizCorrect = quizState.correctCount;
    var quizTotal = quizState.items.length;

    /* Sum every checkpoint the learner completed. */
    var cps = (window.COURSE_SCORE && window.COURSE_SCORE.checkpoints) || {};
    var simCorrect = 0, simTotal = 0;
    Object.keys(cps).forEach(function (k) {
      if (cps[k].done) {
        simCorrect += cps[k].correct;
        simTotal += cps[k].total;
      }
    });

    var correct = quizCorrect + simCorrect;
    var total = quizTotal + simTotal;
    var pct = Math.round((correct / total) * 100);
    var passed = pct >= data.meta.passingScore;

    var host = document.getElementById('results-host');
    host.innerHTML = '';

    var card = document.createElement('div');
    card.className = 'scorecard ' + (passed ? 'passed' : 'failed');

    var pctEl = document.createElement('p');
    pctEl.className = 'score-pct';
    pctEl.textContent = pct + '%';

    var verdict = document.createElement('p');
    verdict.className = 'score-verdict';
    verdict.textContent = passed ? 'Passed' : 'Not yet passed';

    var detail = document.createElement('p');
    detail.className = 'score-detail';
    detail.textContent = correct + ' of ' + total + ' correct. '
      + data.meta.passingScore + '% is required to pass.';

    card.appendChild(pctEl);
    card.appendChild(verdict);
    card.appendChild(detail);
    host.appendChild(card);

    /* Show the split, so a learner who passed overall can still see which
       half they were weak on — and so can anyone reviewing the records. */
    if (simTotal) {
      var split = document.createElement('ul');
      split.className = 'sim-recap';
      var a = document.createElement('li');
      a.className = 'neutral';
      a.textContent = 'Checkpoints: ' + simCorrect + ' of ' + simTotal + ' correct';
      var b = document.createElement('li');
      b.className = 'neutral';
      b.textContent = 'Knowledge check: ' + quizCorrect + ' of ' + quizTotal + ' correct';
      split.appendChild(a);
      split.appendChild(b);
      host.appendChild(split);
    }

    var msg = document.createElement('p');
    if (passed) {
      msg.textContent = 'Your completion has been recorded. The four habits and the reporting '
        + 'steps are worth keeping somewhere you will see them again — the slide deck version '
        + 'of this course works as a reference.';
    } else {
      msg.textContent = 'Review the sections above and try again — a retake draws a different '
        + 'set of questions, one for each objective. Getting this wrong here costs nothing, '
        + 'which is rather the point of practising it.';
    }
    host.appendChild(msg);

    if (!passed) {
      /* Both halves are scored, so a retake must reset both — otherwise a weak
         queue run can put the pass mark out of reach no matter how well the
         learner does on the questions. */
      /* The checkpoints are scored, so a retake has to clear them too —
         otherwise a weak run through them can put the pass mark out of
         reach however well the learner does on the questions. */
      var retakeQuiz = document.createElement('button');
      retakeQuiz.type = 'button';
      retakeQuiz.className = 'btn';
      retakeQuiz.textContent = 'Retake the questions only';
      retakeQuiz.addEventListener('click', function () {
        buildQuiz();
        showScreen(screens.findIndex(function (s) {
          return s.dataset.kind === 'quiz';
        }));
      });
      host.appendChild(retakeQuiz);

      if (simTotal) {
        var retakeAll = document.createElement('button');
        retakeAll.type = 'button';
        retakeAll.className = 'btn secondary';
        retakeAll.style.marginLeft = '10px';
        retakeAll.textContent = 'Start again from the first checkpoint';
        retakeAll.addEventListener('click', function () {
          window.COURSE_SCORE.checkpoints = {};
          var firstCp = screens.findIndex(function (s) {
            return s.dataset.kind === 'checkpoint';
          });
          if (firstCp >= 0 && window.SIMULATOR) {
            SIMULATOR.build(screens[firstCp].id);
            buildQuiz();
            showScreen(firstCp);
          }
        });
        host.appendChild(retakeAll);
      }
    }

    if (window.SCORM && SCORM.available) {
      SCORM.setScore(pct, 0, 100, passed);
      SCORM.saveSuspend({ attempted: true, lastScore: pct, passed: passed });
    }

    var resultsIdx = screens.findIndex(function (s) { return s.dataset.kind === 'results'; });
    showScreen(resultsIdx);
  }

  /* ---------- boot ---------- */

  function init() {
    screens = Array.prototype.slice.call(document.querySelectorAll('.screen'));
    el.progressBar = document.querySelector('.progress-bar');
    el.progressText = document.querySelector('.progress-text');
    el.back = document.getElementById('btn-back');
    el.next = document.getElementById('btn-next');
    el.stepLabel = document.querySelector('.steplabel');
    el.status = document.querySelector('.statusline');

    el.back.addEventListener('click', function () { showScreen(current - 1); });
    el.next.addEventListener('click', function () {
      var nextIdx = current + 1;
      var kind = screens[nextIdx] && screens[nextIdx].dataset.kind;
      if (kind === 'quiz') buildQuiz();
      if (kind === 'checkpoint' && window.SIMULATOR) {
        SIMULATOR.build(screens[nextIdx].id);
      }
      showScreen(nextIdx);
    });

    var ok = window.SCORM ? SCORM.init() : false;

    if (ok) {
      var name = SCORM.learnerName();
      if (name && el.status) {
        el.status.textContent = 'Signed in as ' + name
          + ' · progress is being recorded (SCORM ' + SCORM.version + ').';
      }
      // Resume where the learner left off, but never straight into the quiz.
      var loc = SCORM.getLocation();
      if (loc) {
        var idx = screens.findIndex(function (s) { return s.id === loc; });
        if (idx > 0 && screens[idx].dataset.kind !== 'quiz'
            && screens[idx].dataset.kind !== 'results') {
          current = 0;
          showScreen(idx);
          return;
        }
      }
    } else if (el.status) {
      el.status.textContent = 'Running outside an LMS · progress will not be recorded.';
    }

    showScreen(0);
  }

  /* Exposed so simulator.js can hand control back when its queue is done. */
  window.COURSE_NAV = {
    advanceFromCheckpoint: function () {
      var nextIdx = current + 1;
      var kind = screens[nextIdx] && screens[nextIdx].dataset.kind;
      if (kind === 'quiz') buildQuiz();
      if (kind === 'checkpoint' && window.SIMULATOR) {
        SIMULATOR.build(screens[nextIdx].id);
      }
      showScreen(nextIdx);
    },
    goTo: function (id) {
      var idx = screens.findIndex(function (s) { return s.id === id; });
      if (idx >= 0) showScreen(idx);
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
