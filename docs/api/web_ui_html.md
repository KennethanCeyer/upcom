# Module `web.ui_html`

Source: `src/web/ui_html.up`

Loader for the build-time bundled upcom Mobile Web UI assets (`web_ui/dist/` override or single-binary embedded `ui_bundle_{css,js}`).

## Functions

### `webShellHead`

```up
func webShellHead() -> str
```

Returns the HTML head shell preceding the build-time CSS bundle.

**Returns:** Opening HTML document shell.

### `webShellMid`

```up
func webShellMid() -> str
```

Returns the HTML middle section bridging the CSS bundle and JS bundle.

**Returns:** Middle HTML markup.

### `webShellTail`

```up
func webShellTail() -> str
```

Returns the closing HTML markup following the build-time JS bundle.

**Returns:** Closing HTML tags.

### `webIndexHtml`

```up
func webIndexHtml() -> str
```

Returns the complete self-contained responsive HTML/CSS/JS document for the upcom Mobile Web UI.
Uses external `UPCOM_WEB_UI_DIR/index.html` when configured, falling back to the single-binary build-time bundle.

**Returns:** UTF-8 HTML document string.

