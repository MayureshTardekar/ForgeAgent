The widget is a small loader script that injects a floating button and an iframe. You can configure it with data attributes, control it from JavaScript, and restyle it with CSS.

## Add the snippet

Copy the snippet from the bot's **Overview** tab. It looks like this:

```html
<!-- ForgeAgent Chat Widget -->
<script>
  (function () {
    var s = document.createElement('script');
    s.src = 'https://your-deployment.example/widget.js';
    s.async = true;
    s.dataset.botId = 'YOUR_BOT_ID';
    document.body.appendChild(s);
  })();
</script>
```

Paste it just before the closing `</body>` tag. The `src` is taken from `VITE_WIDGET_URL` when the front end is built, falling back to `/widget.js` on the current origin.

## Data attributes

| Attribute | Default | Purpose |
| --- | --- | --- |
| `data-bot-id` | — | **Required.** The bot's UUID. |
| `data-avatar-url` | — | Launcher image URL. |
| `data-position` | `bottom-right` | `bottom-right` or `bottom-left`. |
| `data-color` | `#6366f1` | Floating button colour. |
| `data-offset-x` | `20` | Horizontal offset in pixels. |
| `data-offset-y` | `20` | Vertical offset in pixels. |
| `data-size` | `56` | Button diameter in pixels. |
| `data-width` | `380` | Chat window width in pixels. |
| `data-height` | `560` | Chat window height in pixels. |
| `data-hide-button` | `false` | Hide the launcher and open the widget from your own UI. |
| `data-resizable` | `true` | Set to `false` to disable resizing. |

Example with several options:

```html
<script
  src="https://your-deployment.example/widget.js"
  data-bot-id="YOUR_BOT_ID"
  data-position="bottom-left"
  data-color="#0f766e"
  data-size="60"
  async
></script>
```

## JavaScript API

When `data-hide-button="true"` is set, use your own button to control the widget:

```js
window.ForgeAgent.open();
window.ForgeAgent.close();
window.ForgeAgent.toggle();
window.ForgeAgent.destroy();
```

`destroy()` removes the button and iframe from the page. Calling `open()` again after `destroy()` has no effect; reload the script if you need the widget back.

## CSS overrides

The two stable selectors are:

```css
/* The floating launcher */
#forgeagent-widget {
  bottom: 100px !important;
  right: 30px !important;
}

/* The chat iframe */
#forgeagent-frame {
  width: 420px !important;
  height: 650px !important;
}
```

The iframe has its own document, so page-level CSS cannot style the chat bubbles inside it. Use the bot's appearance settings for colours, avatar and theme.

## Domain allow-list

The widget is rejected unless the page's hostname is listed for the bot. Add it under **Bot → Security → Domain Whitelist**.

- Enter a hostname such as `example.com`, not a full URL path.
- `www.example.com` and `example.com` are different entries.
- `localhost` must be added explicitly during development.

If the allow-list is empty, widget requests from any origin are refused. This is deliberate: an embedded bot should not answer on a domain you did not authorise.

## Content Security Policy

If your site sends a CSP header, allow the widget origin in `script-src` and `frame-src`:

```text
script-src 'self' https://your-deployment.example;
frame-src  https://your-deployment.example;
```

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| No button appears | `data-bot-id` missing, or the script was blocked by CSP. |
| Button appears, chat says "domain not authorised" | Hostname missing from the allow-list. |
| Chat opens but replies fail with 429 | Plan or burst limit reached. |
| Widget works on desktop but not mobile | A parent element is clipping the fixed-position iframe. |
| Styles look wrong | Page CSS is targeting `#forgeagent-widget` or `#forgeagent-frame`. |

## Related pages

- [Customise appearance](/docs/guides/customize-appearance)
- [Security](/docs/guides/security)
- [Limits and quotas](/docs/reference/limits-and-quotas)
