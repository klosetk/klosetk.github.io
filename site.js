/* Sidebar scroll-spy, phone section menu, and the home page's method track. */
(function () {
  var shell = document.querySelector('.shell'), main = shell && shell.querySelector('main');
  var subs = [].slice.call(document.querySelectorAll('.rail nav.tree .sub a[href^="#"]'));

  // Highlight the section being read.
  function spy() {
    var cur = -1;
    subs.forEach(function (a, i) {
      var el = document.getElementById(a.getAttribute('href').slice(1));
      if (el && el.getBoundingClientRect().top <= 160) cur = i;
    });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) cur = subs.length - 1;
    subs.forEach(function (a, i) { if (i === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }
  if (subs.length) { window.addEventListener('scroll', spy, { passive: true }); spy(); }

  // Phones: a sticky "On this page" menu built from the same links.
  if (main && subs.length) {
    var toc = document.createElement('details');
    toc.className = 'toc';
    toc.innerHTML = '<summary>On this page</summary><div></div>';
    subs.forEach(function (a) { var c = a.cloneNode(true); c.removeAttribute('aria-current'); toc.lastChild.appendChild(c); });
    toc.addEventListener('click', function (e) { if (e.target.closest('a')) toc.open = false; });
    shell.insertBefore(toc, main);
  }

  // Method track: five steps, each opens the work that proves it.
  var tabs = [].slice.call(document.querySelectorAll('.track [role="tab"]'));
  if (tabs.length) {
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
    function pick(i, focus) {
      tabs.forEach(function (t, j) {
        t.setAttribute('aria-selected', j === i ? 'true' : 'false');
        t.tabIndex = j === i ? 0 : -1;
        if (panels[j]) panels[j].hidden = j !== i;
      });
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(i); });
      t.addEventListener('keydown', function (e) {
        var n = tabs.length;
        if (e.key === 'ArrowRight') { e.preventDefault(); pick((i + 1) % n, true); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); pick((i + n - 1) % n, true); }
        else if (e.key === 'Home') { e.preventDefault(); pick(0, true); }
        else if (e.key === 'End') { e.preventDefault(); pick(n - 1, true); }
      });
    });
    var start = tabs.findIndex(function (t) { return t.getAttribute('aria-selected') === 'true'; });
    pick(start < 0 ? 0 : start);
  }
})();
