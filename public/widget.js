/**
 * ForgeAgent Embeddable Chat Widget
 * Usage: <script src="https://forgeagent.in/widget.js" data-bot-id="YOUR_BOT_ID" async></script>
 *
 * Required attributes:
 *   data-bot-id="UUID"              — Your bot's unique ID
 *
 * Optional attributes:
 *   data-avatar-url="https://..."   - Optional launcher logo/avatar URL
 *   data-position="bottom-left"     — Widget position: "bottom-right" (default) or "bottom-left"
 *   data-color="#6366f1"            — Floating button color (hex)
 *   data-offset-x="20"             — Horizontal offset in px (default: 20)
 *   data-offset-y="20"             — Vertical offset in px (default: 20)
 *   data-size="56"                 — Floating button diameter in px (default: 56)
 *   data-width="380"               — Chat window width in px (default: 380)
 *   data-height="560"              — Chat window height in px (default: 560)
 *   data-hide-button="true"        — Hide floating button (control via window.ForgeAgent JS API)
 *
 * JS API (available after script loads):
 *   window.ForgeAgent.open()       — Open the chat window
 *   window.ForgeAgent.close()      — Close the chat window
 *   window.ForgeAgent.toggle()     — Toggle open/close
 *   window.ForgeAgent.destroy()    — Remove widget from page entirely
 *
 * CSS overrides (target these IDs on your site):
 *   #forgeagent-widget  — the floating button
 *   #forgeagent-frame   — the chat iframe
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
  var AVATAR_URL = (scriptTag && scriptTag.dataset.avatarUrl) || '';
  var OFFSET_X = parseInt((scriptTag && scriptTag.dataset.offsetX) || '20', 10);
  var OFFSET_Y = parseInt((scriptTag && scriptTag.dataset.offsetY) || '20', 10);
  var BTN_SIZE = parseInt((scriptTag && scriptTag.dataset.size) || '56', 10);
  var FRAME_W = parseInt((scriptTag && scriptTag.dataset.width) || '380', 10);
  var FRAME_H = parseInt((scriptTag && scriptTag.dataset.height) || '560', 10);
  var RESIZABLE = !scriptTag || scriptTag.dataset.resizable !== 'false';
  var HIDE_BTN = (scriptTag && scriptTag.dataset.hideButton) === 'true';
  var MIN_FRAME_W = 320;
  var MIN_FRAME_H = 420;
  var MAX_FRAME_W = 720;
  var MAX_FRAME_H = 820;

  if (!BOT_ID) {
    console.error('[ForgeAgent] Missing data-bot-id attribute on widget script tag.');
    return;
  }

  // Prevent double-init
  if (document.getElementById('forgeagent-widget') || document.getElementById('forgeagent-frame')) return;

  var isLeft = POSITION === 'bottom-left';
  var posH = isLeft ? 'left' : 'right';

  // ── Floating button ──
  var btn = document.createElement('div');
  btn.id = 'forgeagent-widget';
  btn.setAttribute('role', 'button');
  btn.setAttribute('aria-label', 'Open chat');
  btn.style.cssText =
    'position:fixed !important;bottom:' + OFFSET_Y + 'px !important;' +
    posH + ':' + OFFSET_X + 'px !important;' +
    'z-index:2147483647 !important;width:' + BTN_SIZE + 'px !important;height:' + BTN_SIZE + 'px !important;' +
    'border-radius:50% !important;background:' + COLOR + ' !important;cursor:pointer !important;' +
    'display:' + (HIDE_BTN ? 'none' : 'flex') + ' !important;align-items:center !important;' +
    'justify-content:center !important;box-shadow:0 4px 14px rgba(0,0,0,0.25) !important;' +
    'transition:transform 0.2s !important;border:none !important;padding:0 !important;margin:0 !important;';

  var iconSize = Math.round(BTN_SIZE * 0.43);
  var chatIcon =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' + iconSize + '" height="' + iconSize + '" viewBox="0 0 24 24" fill="none" ' +
    'stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
  var closeIcon =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' + iconSize + '" height="' + iconSize + '" viewBox="0 0 24 24" fill="none" ' +
    'stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';

  var launcherAvatarUrl = AVATAR_URL;

  function setButtonChrome(hasAvatar) {
    if (hasAvatar) {
      btn.style.setProperty('background', 'transparent', 'important');
      btn.style.setProperty('box-shadow', 'none', 'important');
      btn.style.setProperty('overflow', 'visible', 'important');
      return;
    }

    btn.style.setProperty('background', COLOR, 'important');
    btn.style.setProperty('box-shadow', '0 4px 14px rgba(0,0,0,0.25)', 'important');
    btn.style.setProperty('overflow', 'hidden', 'important');
  }

  function renderLauncher() {
    btn.textContent = '';

    if (isOpen) {
      setButtonChrome(false);
      btn.innerHTML = closeIcon;
      return;
    }

    if (launcherAvatarUrl) {
      setButtonChrome(true);
      var img = document.createElement('img');
      img.src = launcherAvatarUrl;
      img.alt = 'Open chat';
      img.draggable = false;
      img.style.cssText =
        'display:block !important;width:100% !important;height:100% !important;' +
        'object-fit:contain !important;border:none !important;border-radius:0 !important;' +
        'background:transparent !important;pointer-events:none !important;margin:0 !important;padding:0 !important;';
      btn.appendChild(img);
      return;
    }

    setButtonChrome(false);
    btn.innerHTML = chatIcon;
  }

  renderLauncher();
  btn.onmouseenter = function () { btn.style.transform = 'scale(1.1)'; };
  btn.onmouseleave = function () { btn.style.transform = 'scale(1)'; };

  // ── Chat iframe ──
  var frame = document.createElement('iframe');
  frame.id = 'forgeagent-frame';
  frame.title = 'ForgeAgent Chat';
  frame.src = ORIGIN + '/embed/' + BOT_ID;

  var frameBtnGap = BTN_SIZE + OFFSET_Y + 12; // button height + offset + gap
  frame.style.cssText =
    'position:fixed !important;bottom:' + frameBtnGap + 'px !important;' +
    posH + ':' + OFFSET_X + 'px !important;' +
    'z-index:2147483646 !important;width:' + FRAME_W + 'px !important;height:' + FRAME_H + 'px !important;' +
    'border:none !important;border-radius:16px !important;box-shadow:0 8px 32px rgba(0,0,0,0.2) !important;' +
    'display:none !important;background:#fff !important;';
  frame.allow = 'clipboard-write';

  var isOpen = false;
  var resizeHandle = null;
  var resizeHandleVisible = false;
  var isResizing = false;

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function maxFrameWidth() {
    return Math.min(MAX_FRAME_W, window.innerWidth - (OFFSET_X * 2) - 16);
  }

  function maxFrameHeight() {
    return Math.min(MAX_FRAME_H, window.innerHeight - frameBtnGap - 24);
  }

  function positionResizeHandle() {
    if (!resizeHandle) return;

    if (!isOpen || window.innerWidth < 500) {
      resizeHandle.style.setProperty('display', 'none', 'important');
      return;
    }

    var handleSize = 24;
    var sideOffset = OFFSET_X + FRAME_W - Math.round(handleSize / 2);
    var bottomOffset = frameBtnGap + FRAME_H - Math.round(handleSize / 2);

    resizeHandle.style.cssText =
      'position:fixed !important;bottom:' + bottomOffset + 'px !important;' +
      (isLeft ? 'left:' : 'right:') + sideOffset + 'px !important;' +
      'z-index:2147483647 !important;width:' + handleSize + 'px !important;height:' + handleSize + 'px !important;' +
      'display:flex !important;align-items:center !important;justify-content:center !important;' +
      'border-radius:999px !important;background:rgba(15,23,42,0.72) !important;' +
      'border:1px solid rgba(255,255,255,0.28) !important;color:#fff !important;' +
      'box-shadow:0 4px 14px rgba(0,0,0,0.25) !important;cursor:' + (isLeft ? 'nesw-resize' : 'nwse-resize') + ' !important;' +
      'opacity:' + (resizeHandleVisible || isResizing ? '1' : '0') + ' !important;' +
      'transform:scale(' + (resizeHandleVisible || isResizing ? '1' : '0.86') + ') !important;' +
      'transition:opacity 0.16s ease, transform 0.16s ease !important;' +
      'padding:0 !important;margin:0 !important;user-select:none !important;';
  }

  function createResizeHandle() {
    if (!RESIZABLE) return null;

    var handle = document.createElement('div');
    handle.id = 'forgeagent-resize-handle';
    handle.setAttribute('role', 'button');
    handle.setAttribute('aria-label', 'Resize chat');
    handle.title = 'Drag to resize';
    handle.innerHTML =
      '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M7 17V7h10"/><path d="M11 17v-6h6"/></svg>';

    handle.onmouseenter = function () {
      resizeHandleVisible = true;
      positionResizeHandle();
    };

    handle.onmouseleave = function () {
      if (isResizing) return;
      resizeHandleVisible = false;
      positionResizeHandle();
    };

    handle.onfocus = function () {
      resizeHandleVisible = true;
      positionResizeHandle();
    };

    handle.onblur = function () {
      if (isResizing) return;
      resizeHandleVisible = false;
      positionResizeHandle();
    };

    handle.onmousedown = function (event) {
      event.preventDefault();
      event.stopPropagation();
      isResizing = true;
      resizeHandleVisible = true;
      positionResizeHandle();

      var startX = event.clientX;
      var startY = event.clientY;
      var startW = FRAME_W;
      var startH = FRAME_H;

      frame.style.setProperty('pointer-events', 'none', 'important');
      document.body.style.cursor = isLeft ? 'nesw-resize' : 'nwse-resize';
      document.body.style.userSelect = 'none';

      function onMove(moveEvent) {
        var dx = moveEvent.clientX - startX;
        var dy = moveEvent.clientY - startY;
        FRAME_W = clamp(isLeft ? startW + dx : startW - dx, MIN_FRAME_W, maxFrameWidth());
        FRAME_H = clamp(startH - dy, MIN_FRAME_H, maxFrameHeight());
        applyResponsive();
      }

      function onUp() {
        document.removeEventListener('mousemove', onMove, true);
        document.removeEventListener('mouseup', onUp, true);
        frame.style.setProperty('pointer-events', 'auto', 'important');
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
        isResizing = false;
        resizeHandleVisible = false;
        positionResizeHandle();
      }

      document.addEventListener('mousemove', onMove, true);
      document.addEventListener('mouseup', onUp, true);
    };

    return handle;
  }

  resizeHandle = createResizeHandle();

  function openWidget() {
    if (isOpen) return;
    isOpen = true;
    frame.style.setProperty('display', 'block', 'important');
    positionResizeHandle();
    renderLauncher();
    btn.setAttribute('aria-label', 'Close chat');
    if (!HIDE_BTN) btn.style.setProperty('display', 'flex', 'important');
  }

  function closeWidget() {
    if (!isOpen) return;
    isOpen = false;
    frame.style.setProperty('display', 'none', 'important');
    if (resizeHandle) resizeHandle.style.setProperty('display', 'none', 'important');
    renderLauncher();
    btn.setAttribute('aria-label', 'Open chat');
    if (HIDE_BTN) btn.style.setProperty('display', 'none', 'important');
  }

  function toggleWidget() {
    isOpen ? closeWidget() : openWidget();
  }

  function destroyWidget() {
    if (btn.parentNode) btn.parentNode.removeChild(btn);
    if (frame.parentNode) frame.parentNode.removeChild(frame);
    if (resizeHandle && resizeHandle.parentNode) resizeHandle.parentNode.removeChild(resizeHandle);
    window.ForgeAgent = undefined;
  }

  btn.onclick = toggleWidget;

  // Listen for close message from iframe
  window.addEventListener('message', function (e) {
    if (e.data === 'forgeagent:close') {
      closeWidget();
      return;
    }

    if (
      e.source === frame.contentWindow &&
      e.data &&
      e.data.type === 'forgeagent:config' &&
      (!e.data.botId || e.data.botId === BOT_ID)
    ) {
      if (typeof e.data.avatarUrl === 'string') {
        launcherAvatarUrl = e.data.avatarUrl;
      }
      if (typeof e.data.primaryColor === 'string' && !(scriptTag && scriptTag.dataset.color)) {
        COLOR = e.data.primaryColor || COLOR;
      }
      renderLauncher();
    }
  });

  // Responsive: on mobile make iframe full screen
  function applyResponsive() {
    if (window.innerWidth < 500) {
      frame.style.setProperty('width', '100vw', 'important');
      frame.style.setProperty('height', '100vh', 'important');
      frame.style.setProperty('bottom', '0', 'important');
      frame.style.setProperty('left', '0', 'important');
      frame.style.setProperty('right', '0', 'important');
      frame.style.setProperty('border-radius', '0', 'important');
    } else {
      FRAME_W = clamp(FRAME_W, MIN_FRAME_W, maxFrameWidth());
      FRAME_H = clamp(FRAME_H, MIN_FRAME_H, maxFrameHeight());
      frame.style.setProperty('width', FRAME_W + 'px', 'important');
      frame.style.setProperty('height', FRAME_H + 'px', 'important');
      frame.style.setProperty('bottom', frameBtnGap + 'px', 'important');
      frame.style.setProperty(posH, OFFSET_X + 'px', 'important');
      frame.style.setProperty('border-radius', '16px', 'important');
    }
    positionResizeHandle();
  }

  applyResponsive();
  window.addEventListener('resize', applyResponsive);

  document.body.appendChild(frame);
  document.body.appendChild(btn);
  if (resizeHandle) document.body.appendChild(resizeHandle);

  // ── Expose JS API ──
  window.ForgeAgent = {
    open: openWidget,
    close: closeWidget,
    toggle: toggleWidget,
    destroy: destroyWidget,
  };
})();
