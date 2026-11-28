// Tema claro / oscuro: sigue al teléfono hasta que la persona elige con el botón.
(function () {
  var KEY = 'mf-tema', root = document.documentElement, mq = null;
  try { mq = window.matchMedia('(prefers-color-scheme: dark)'); } catch (e) {}
  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function apply(t) {
    root.setAttribute('data-theme', t);
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', t === 'dark' ? '#111111' : '#FFFFFF');
    var b = document.querySelector('.mf-tema'); if (b) { b.setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false'); b.setAttribute('aria-label', t === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'); }
  }
  function current() { var s = saved(); return s === 'dark' || s === 'light' ? s : (mq && mq.matches ? 'dark' : 'light'); }
  apply(current());
  if (mq) { var on = function () { if (!saved()) apply(current()); }; if (mq.addEventListener) mq.addEventListener('change', on); else if (mq.addListener) mq.addListener(on); }
  function mount() {
    if (document.querySelector('.mf-tema')) return true;
    var hdr = document.querySelector('.mf-hdr'); if (!hdr || !hdr.lastElementChild) return false;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'mf-tema';
    b.innerHTML = '<svg class="mf-luna" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg><svg class="mf-sol" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="4.2" stroke="currentColor" stroke-width="2.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
    b.addEventListener('click', function () { var t = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; try { localStorage.setItem(KEY, t); } catch (e) {} apply(t); });
    hdr.lastElementChild.insertBefore(b, hdr.lastElementChild.firstChild);
    apply(current()); return true;
  }
  var tries = 0; (function loop() { if (mount() || ++tries > 60) return; setTimeout(loop, 100); })();
  var mo = new MutationObserver(function () { if (!document.querySelector('.mf-tema')) mount(); });
  window.addEventListener('load', function () { try { mo.observe(document.body, { childList: true, subtree: true }); } catch (e) {} });
})();
