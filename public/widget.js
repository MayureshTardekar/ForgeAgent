/**
 * ForgeAgent Embeddable Chat Widget
 * Usage: <script src="https://forgeagent.in/widget.js" data-bot-id="YOUR_BOT_ID" async></script>
 *
 * Optional attributes:
 *   data-position="bottom-left"   — Position the widget on the left (default: bottom-right)
 *   data-color="#6366f1"           — Custom bubble color
 */
(function () {
  var ORIGIN = (function () {
    var scripts = document.getElementsByTagName('script');
    for (var i = scripts.length - 1; i >= 0; i--) {
      var src = scripts[i].src || '';
      if (src.indexOf('widget.js') !== -1) {
        return src.replace(/\/widget\.js.*$/, '');
      }
    }
    return '';
  })();

  var scriptTag = (function () {
    var scripts = document.getElementsByTagName('script');
    for (var i = scripts.length - 1; i >= 0; i--) {
      if (scripts[i].dataset && scripts[i].dataset.botId) {
        return scripts[i];
      }
    }
    return null;
  })();

  var BOT_ID = scriptTag ? scriptTag.dataset.botId : null;
  var POSITION = (scriptTag && scriptTag.dataset.position) || 'bottom-right';
  var COLOR = (scriptTag && scriptTag.dataset.color) || '#6366f1';

  if (!BOT_ID) {
    console.error('[ForgeAgent] Missing data-bot-id attribute on widget script tag.');
    return;
  }

  // Prevent double-init
  if (document.getElementById('forgeagent-widget')) return;

  var isLeft = POSITION === 'bottom-left';

  // ── Floating button ──
  var btn = document.createElement('div');
  btn.id = 'forgeagent-widget';
  btn.style.cssText =
    'position:fixed;bottom:20px;' + (isLeft ? 'left:20px;' : 'right:20px;') +
    'z-index:2147483647;width:56px;height:56px;' +
    'border-radius:50%;background:' + COLOR + ';cursor:pointer;display:flex;align-items:center;' +
    'justify-content:center;box-shadow:0 4px 14px rgba(0,0,0,0.25);transition:transform 0.2s;';
  btn.innerHTML =
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" ' +
    'stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
  btn.onmouseenter = function () { btn.style.transform = 'scale(1.1)'; };
  btn.onmouseleave = function () { btn.style.transform = 'scale(1)'; };

  // ── Chat iframe ──
  var frame = document.createElement('iframe');
  frame.id = 'forgeagent-frame';
  frame.src = ORIGIN + '/embed/' + BOT_ID;
  frame.style.cssText =
    'position:fixed;bottom:88px;' + (isLeft ? 'left:20px;' : 'right:20px;') +
    'z-index:2147483646;width:380px;height:560px;' +
    'border:none;border-radius:16px;box-shadow:0 8px 32px rgba(0,0,0,0.2);display:none;' +
    'background:#fff;';
  frame.allow = 'clipboard-write';

  var isOpen = false;

  var chatIcon =
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" ' +
    'stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
  var closeIcon =
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" ' +
    'stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';

  btn.onclick = function () {
    isOpen = !isOpen;
    frame.style.display = isOpen ? 'block' : 'none';
    btn.innerHTML = isOpen ? closeIcon : chatIcon;
  };

  // Listen for close message from iframe
  window.addEventListener('message', function (e) {
    if (e.data === 'forgeagent:close') {
      isOpen = false;
      frame.style.display = 'none';
      btn.innerHTML = chatIcon;
    }
  });

  // Responsive: on mobile make iframe full screen
  if (window.innerWidth < 500) {
    frame.style.width = '100vw';
    frame.style.height = '100vh';
    frame.style.bottom = '0';
    frame.style.left = '0';
    frame.style.right = '0';
    frame.style.borderRadius = '0';
  }

  document.body.appendChild(frame);
  document.body.appendChild(btn);
})();
