/* Highlights the section you are reading in the sidebar. */
(function () {
  var links = [].slice.call(document.querySelectorAll('.rail nav a'));
  function update() {
    var cur = -1;
    links.forEach(function (a, i) {
      var el = document.getElementById(a.getAttribute('href').slice(1));
      if (el && el.getBoundingClientRect().top <= 160) cur = i;
    });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) cur = links.length - 1;
    links.forEach(function (a, i) {
      if (i === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', update, { passive: true });
  update();
})();
