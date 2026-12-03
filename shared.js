/* Phone section menu, built from the sidebar links. */
(function () {
  var shell = document.querySelector('.shell'), main = shell && shell.querySelector('main');
  var links = [].slice.call(document.querySelectorAll('.rail nav a'));
  if (!main || !links.length) return;
  var toc = document.createElement('details');
  toc.className = 'toc';
  toc.innerHTML = '<summary>On this page</summary><div></div>';
  links.forEach(function (a) { var c = a.cloneNode(true); c.removeAttribute('aria-current'); toc.lastChild.appendChild(c); });
  toc.addEventListener('click', function (e) { if (e.target.closest('a')) toc.open = false; });
  shell.insertBefore(toc, main);

  // Open the sidebar group that holds the section being read.
  var groups = [].slice.call(document.querySelectorAll('.rail nav .grp'));
  var last = null;
  function follow() {
    var cur = document.querySelector('.rail nav a[aria-current="true"]');
    if (!cur || cur === last || !groups.length) return;
    last = cur;
    var g = cur.closest('.grp');
    groups.forEach(function (x) { x.open = x === g; });
  }
  window.addEventListener('scroll', follow, { passive: true });
  follow();
})();
