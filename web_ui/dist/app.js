(function () {
const Fragment = "__upx_fragment__";
function jsx(type, props, key) {
  const p = (props || {});
  if ((key !== undefined)) {
    p.key = key;
  }
  return {type: type, props: p};
}
function jsxs(type, props, key) {
  return jsx(type, props, key);
}
let _rootContainer = null;
let _rootVNode = null;
let _hookStore = {};
let _curPath = "";
let _hookIdx = 0;
let _pendingEffects = [];
let _renderScheduled = false;
function _scheduleRender() {
  if (_renderScheduled) {
    return;
  }
  _renderScheduled = true;
  Promise.resolve().then(() => {
    _renderScheduled = false;
    _flushRender();
  });
}
function useState(initial) {
  const path = _curPath;
  const idx = _hookIdx;
  _hookIdx += 1;
  if ((!_hookStore[path])) {
    _hookStore[path] = [];
  }
  const slots = _hookStore[path];
  if ((slots.length <= idx)) {
    const initVal = (((typeof initial) === "function") ? initial() : initial);
    slots.push(initVal);
  }
  const setState = (next) => {
    const prev = slots[idx];
    const val = (((typeof next) === "function") ? next(prev) : next);
    if ((val === prev)) {
      return;
    }
    slots[idx] = val;
    _scheduleRender();
  };
  return [slots[idx], setState];
}
function useRef(initial) {
  const path = _curPath;
  const idx = _hookIdx;
  _hookIdx += 1;
  if ((!_hookStore[path])) {
    _hookStore[path] = [];
  }
  const slots = _hookStore[path];
  if ((slots.length <= idx)) {
    slots.push({current: initial});
  }
  return slots[idx];
}
function useEffect(fn, deps) {
  const path = _curPath;
  const idx = _hookIdx;
  _hookIdx += 1;
  if ((!_hookStore[path])) {
    _hookStore[path] = [];
  }
  const slots = _hookStore[path];
  const prev = slots[idx];
  let changed = true;
  if (((prev && (deps !== undefined)) && (prev.deps !== undefined))) {
    if ((deps.length === prev.deps.length)) {
      changed = false;
      for (let i = 0; (i < deps.length); (i += 1)) {
        if ((deps[i] !== prev.deps[i])) {
          changed = true;
          break;
        }
      }
    }
  }
  if (changed) {
    const rec = {deps: deps, cleanup: (prev ? prev.cleanup : null)};
    slots[idx] = rec;
    _pendingEffects.push({rec: rec, fn: fn});
  }
}
function _normalizeChildren(raw) {
  const out = [];
  if (((((raw === null) || (raw === undefined)) || (raw === false)) || (raw === true))) {
    return out;
  }
  if (Array.isArray(raw)) {
    for (let i = 0; (i < raw.length); (i += 1)) {
      const sub = _normalizeChildren(raw[i]);
      for (let j = 0; (j < sub.length); (j += 1)) {
        out.push(sub[j]);
      }
    }
    return out;
  }
  out.push(raw);
  return out;
}
function _expand(vnode, path) {
  if (((((vnode === null) || (vnode === undefined)) || (vnode === false)) || (vnode === true))) {
    return null;
  }
  if ((((typeof vnode) === "string") || ((typeof vnode) === "number"))) {
    return {kind: "text", text: String(vnode)};
  }
  if ((vnode.type === Fragment)) {
    const kids = _normalizeChildren((vnode.props ? vnode.props.children : null));
    const expanded = [];
    for (let i = 0; (i < kids.length); (i += 1)) {
      const e = _expand(kids[i], ((path + "/f") + i));
      if ((e !== null)) {
        expanded.push(e);
      }
    }
    return {kind: "frag", children: expanded};
  }
  if (((typeof vnode.type) === "function")) {
    const prevPath = _curPath;
    const prevIdx = _hookIdx;
    _curPath = ((path + "/") + (vnode.type.name || "C"));
    _hookIdx = 0;
    const rendered = vnode.type((vnode.props || {}));
    _curPath = prevPath;
    _hookIdx = prevIdx;
    return _expand(rendered, (path + "/r"));
  }
  const props = (vnode.props || {});
  const kids = _normalizeChildren(props.children);
  const expanded = [];
  for (let i = 0; (i < kids.length); (i += 1)) {
    const k = (((kids[i] && kids[i].props) && (kids[i].props.key !== undefined)) ? String(kids[i].props.key) : String(i));
    const e = _expand(kids[i], ((path + "/") + k));
    if ((e === null)) {
      continue;
    }
    if ((e.kind === "frag")) {
      for (let j = 0; (j < e.children.length); (j += 1)) {
        expanded.push(e.children[j]);
      }
    } else {
      expanded.push(e);
    }
  }
  return {kind: "el", tag: vnode.type, props: props, children: expanded};
}
function _setProp(el, key, val, prevVal) {
  if (((key === "children") || (key === "key"))) {
    return;
  }
  if ((key === "ref")) {
    if ((val && ((typeof val) === "object"))) {
      val.current = el;
    }
    return;
  }
  if ((key === "className")) {
    const nextCls = (val || "");
    if ((el.className !== nextCls)) {
      el.className = nextCls;
    }
    return;
  }
  if ((key === "value")) {
    const nextVal = (((val === null) || (val === undefined)) ? "" : String(val));
    if ((el.value !== nextVal)) {
      el.value = nextVal;
    }
    return;
  }
  if ((key === "checked")) {
    el.checked = (!(!val));
    return;
  }
  if ((key === "disabled")) {
    el.disabled = (!(!val));
    return;
  }
  if ((((key === "style") && val) && ((typeof val) === "object"))) {
    const sk = Object.keys(val);
    for (let i = 0; (i < sk.length); (i += 1)) {
      el.style[sk[i]] = val[sk[i]];
    }
    return;
  }
  if ((key.startsWith("on") && (key.length > 2))) {
    const evName = key.slice(2).toLowerCase();
    if ((!el.__upxEv)) {
      el.__upxEv = {};
    }
    if (el.__upxEv[evName]) {
      el.removeEventListener(evName, el.__upxEv[evName]);
    }
    if (((typeof val) === "function")) {
      el.__upxEv[evName] = val;
      el.addEventListener(evName, val);
    } else {
      (delete el.__upxEv[evName]);
    }
    return;
  }
  const attrName = ((key === "htmlFor") ? "for" : key);
  if ((((val === null) || (val === undefined)) || (val === false))) {
    el.removeAttribute(attrName);
  } else if ((val === true)) {
    el.setAttribute(attrName, "");
  } else if ((val !== prevVal)) {
    el.setAttribute(attrName, String(val));
  }
}
function _createDom(node) {
  if ((node.kind === "text")) {
    return document.createTextNode(node.text);
  }
  const el = document.createElement(node.tag);
  const keys = Object.keys(node.props);
  for (let i = 0; (i < keys.length); (i += 1)) {
    _setProp(el, keys[i], node.props[keys[i]], undefined);
  }
  for (let i = 0; (i < node.children.length); (i += 1)) {
    el.appendChild(_createDom(node.children[i]));
  }
  el.__upxNode = node;
  return el;
}
function _patch(parent, dom, prev, next) {
  if ((!next)) {
    if (dom) {
      parent.removeChild(dom);
    }
    return null;
  }
  if (((((!dom) || (!prev)) || (prev.kind !== next.kind)) || ((next.kind === "el") && (prev.tag !== next.tag)))) {
    const fresh = _createDom(next);
    if (dom) {
      parent.replaceChild(fresh, dom);
    } else {
      parent.appendChild(fresh);
    }
    return fresh;
  }
  if ((next.kind === "text")) {
    if ((prev.text !== next.text)) {
      dom.nodeValue = next.text;
    }
    return dom;
  }
  const pKeys = Object.keys(prev.props);
  for (let i = 0; (i < pKeys.length); (i += 1)) {
    const k = pKeys[i];
    if ((!(k in next.props))) {
      _setProp(dom, k, undefined, prev.props[k]);
    }
  }
  const nKeys = Object.keys(next.props);
  for (let i = 0; (i < nKeys.length); (i += 1)) {
    const k = nKeys[i];
    _setProp(dom, k, next.props[k], prev.props[k]);
  }
  const maxLen = Math.max(prev.children.length, next.children.length);
  for (let i = 0; (i < maxLen); (i += 1)) {
    const pChild = ((i < prev.children.length) ? prev.children[i] : null);
    const nChild = ((i < next.children.length) ? next.children[i] : null);
    const cDom = (dom.childNodes[i] || null);
    _patch(dom, cDom, pChild, nChild);
  }
  while ((dom.childNodes.length > next.children.length)) {
    dom.removeChild(dom.lastChild);
  }
  dom.__upxNode = next;
  return dom;
}
let _prevTree = null;
function _flushRender() {
  if (((!_rootContainer) || (!_rootVNode))) {
    return;
  }
  _pendingEffects = [];
  const expanded = _expand(_rootVNode, "root");
  const nextKids = ((expanded === null) ? [] : ((expanded.kind === "frag") ? expanded.children : [expanded]));
  const prevKids = (_prevTree ? _prevTree.children : []);
  const maxLen = Math.max(prevKids.length, nextKids.length);
  for (let i = 0; (i < maxLen); (i += 1)) {
    const pChild = ((i < prevKids.length) ? prevKids[i] : null);
    const nChild = ((i < nextKids.length) ? nextKids[i] : null);
    const cDom = (_rootContainer.childNodes[i] || null);
    _patch(_rootContainer, cDom, pChild, nChild);
  }
  while ((_rootContainer.childNodes.length > nextKids.length)) {
    _rootContainer.removeChild(_rootContainer.lastChild);
  }
  _prevTree = {kind: "frag", children: nextKids};
  const effects = _pendingEffects;
  _pendingEffects = [];
  for (let i = 0; (i < effects.length); (i += 1)) {
    const ef = effects[i];
    if (((typeof ef.rec.cleanup) === "function")) {
      try {
        ef.rec.cleanup();
      } catch (e) {
      }
    }
    const res = ef.fn();
    ef.rec.cleanup = (((typeof res) === "function") ? res : null);
  }
}
function createRoot(container) {
  return {render: (vnode) => {
    _rootContainer = container;
    _rootVNode = vnode;
    _flushRender();
  }};
}

var _jsx = jsx, _jsxs = jsxs, _Fragment = Fragment;
function authHeaders(peer, token) {
  return {"Content-Type": "application/json", "X-Upcom-Peer": peer, "X-Upcom-Token": token};
}
function readHashCode() {
  if ((((typeof location) === "undefined") || (!location.hash))) {
    return "";
  }
  const idx = location.hash.indexOf("code=");
  if ((idx < 0)) {
    return "";
  }
  return decodeURIComponent(location.hash.slice((idx + 5)).split("&")[0]);
}
function buildJoinUrl(code) {
  if (((typeof location) === "undefined")) {
    return ("/#code=" + encodeURIComponent((code || "")));
  }
  return ((location.origin + "/#code=") + encodeURIComponent((code || "")));
}
function detectInitialTheme() {
  try {
    const saved = localStorage.getItem("upcom_theme");
    if (((saved === "dark") || (saved === "light"))) {
      return saved;
    }
  } catch (e) {
  }
  if (((((typeof window) !== "undefined") && window.matchMedia) && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
    return "dark";
  }
  return "light";
}
function applyDocumentTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  try {
    localStorage.setItem("upcom_theme", theme);
  } catch (e) {
  }
}
function copyTextSafe(txt) {
  if ((!txt)) {
    return Promise.resolve(false);
  }
  if (((((typeof navigator) !== "undefined") && navigator.clipboard) && navigator.clipboard.writeText)) {
    return navigator.clipboard.writeText(txt).then(() => true).catch(() => _fallbackCopy(txt));
  }
  return Promise.resolve(_fallbackCopy(txt));
}
function _fallbackCopy(txt) {
  try {
    const ta = document.createElement("textarea");
    ta.value = txt;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return (!(!ok));
  } catch (e) {
    return false;
  }
}
function formatBytes(n) {
  const v = (Number(n) || 0);
  if ((v < 1024)) {
    return (String(v) + " B");
  }
  if ((v < 1048576)) {
    return ((v / 1024).toFixed(1) + " KB");
  }
  return ((v / 1048576).toFixed(2) + " MB");
}
function formatEta(seconds) {
  if (((((seconds === null) || (seconds === undefined)) || (!isFinite(seconds))) || (seconds < 0))) {
    return "estimating";
  }
  if ((seconds < 1)) {
    return "< 1s";
  }
  const s = Math.ceil(seconds);
  if ((s < 60)) {
    return (String(s) + "s");
  }
  const m = Math.floor((s / 60));
  const r = (s % 60);
  return (((String(m) + "m ") + String(r)) + "s");
}
function uploadFileWithProgress(url, headers, bodyStr, onProgress) {
  const xhr = new XMLHttpRequest();
  const startedAt = Date.now();
  const promise = new Promise((resolve, reject) => {
    xhr.open("POST", url, true);
    const keys = Object.keys((headers || {}));
    for (let i = 0; (i < keys.length); (i += 1)) {
      xhr.setRequestHeader(keys[i], headers[keys[i]]);
    }
    if (xhr.upload) {
      xhr.upload.onprogress = (ev) => {
        if (((!ev.lengthComputable) || (ev.total <= 0))) {
          return;
        }
        const pct = Math.min(99, Math.max(1, Math.round(((ev.loaded / ev.total) * 100))));
        const elapsedSec = Math.max(0.05, ((Date.now() - startedAt) / 1000));
        const rate = (ev.loaded / elapsedSec);
        const eta = ((rate > 0) ? ((ev.total - ev.loaded) / rate) : (-1));
        if (onProgress) {
          onProgress(pct, ev.loaded, ev.total, eta);
        }
      };
    }
    xhr.onload = () => {
      if (onProgress) {
        onProgress(100, bodyStr.length, bodyStr.length, 0);
      }
      resolve({status: xhr.status, ok: ((xhr.status >= 200) && (xhr.status < 300)), responseText: xhr.responseText});
    };
    xhr.onerror = () => reject(new Error("network_error"));
    xhr.onabort = () => reject(new Error("aborted"));
    xhr.send(bodyStr);
  });
  return {xhr: xhr, promise: promise};
}
function fuzzyScore(cand, query) {
  const c = cand.toLowerCase();
  const q = query.toLowerCase();
  if ((!q)) {
    return 100;
  }
  if ((c === q)) {
    return 400;
  }
  if (c.startsWith(q)) {
    return (300 - c.length);
  }
  const sub = c.indexOf(q);
  if ((sub > 0)) {
    return (180 - sub);
  }
  let qi = 0;
  for (let i = 0; ((i < c.length) && (qi < q.length)); (i += 1)) {
    if ((c[i] === q[qi])) {
      qi += 1;
    }
  }
  return ((qi === q.length) ? (80 - c.length) : 0);
}
function computeSuggestions(val, cursorPos, peers, selfPeer) {
  const pos = ((cursorPos != null) ? cursorPos : val.length);
  const left = val.slice(0, pos);
  const sp = Math.max(left.lastIndexOf(" "), left.lastIndexOf("\t"));
  const tokStart = (sp + 1);
  const tok = left.slice(tokStart);
  const items = [];
  if (tok.startsWith("@")) {
    const q = tok.slice(1);
    for (let i = 0; (i < peers.length); (i += 1)) {
      const p = peers[i];
      if (((!p) || ((p === selfPeer) && (q.length === 0)))) {
        continue;
      }
      const sc = fuzzyScore(p, q);
      if ((sc > 0)) {
        items.push({insert: ("@" + p), hint: ((p === selfPeer) ? "self" : "peer"), score: sc, space: true, peerTarget: p});
      }
    }
    const allSc = fuzzyScore("all", q);
    if ((allSc > 0)) {
      items.push({insert: "@all", hint: "broadcast", score: (q ? allSc : 90), space: true, peerTarget: "all"});
    }
  } else if (((tokStart === 0) && tok.startsWith("/"))) {
    const q = tok.slice(1);
    const cmds = [{insert: "/clip", hint: "push clipboard", space: true}, {insert: "/all", hint: "broadcast to group", space: true}, {insert: "/file", hint: "upload binary file", space: false}];
    for (let i = 0; (i < cmds.length); (i += 1)) {
      const c = cmds[i];
      const sc = fuzzyScore(c.insert.slice(1), q);
      if ((sc > 0)) {
        items.push({insert: c.insert, hint: c.hint, score: sc, space: c.space, peerTarget: ""});
      }
    }
  }
  items.sort((a, b) => (b.score - a.score));
  return {items: items.slice(0, 5), tokenStart: tokStart};
}
function bytesToHex(bytes) {
  let hex = "";
  for (let i = 0; (i < bytes.length); (i += 1)) {
    hex = (hex + bytes[i].toString(16).padStart(2, "0"));
  }
  return hex;
}
function buildDownloadUrl(fileName, peer, token) {
  return ((((("/api/download/" + encodeURIComponent(fileName)) + "?peer=") + encodeURIComponent(peer)) + "&token=") + encodeURIComponent(token));
}

var _jsx = typeof _jsx !== 'undefined' ? _jsx : (t, p, k) => (globalThis.React ? globalThis.React.createElement(t, k !== undefined ? { ...p, key: k } : p) : { type: t, props: p, key: k });
var _jsxs = typeof _jsxs !== 'undefined' ? _jsxs : _jsx;
var _Fragment = typeof _Fragment !== 'undefined' ? _Fragment : (globalThis.React ? globalThis.React.Fragment : Symbol.for('react.fragment'));
function Topbar({ connected, peerCount, paused, theme, hasCode, onOpenPairing, onOpenShortcuts, onPushClipboard, onToggleTheme, onLeave }) {
  return _jsxs("header", {className: "topbar", children: [_jsxs("div", {className: "brand", children: [_jsx("i", {className: "ri-terminal-box-line", "aria-hidden": "true"}), _jsx("span", {children: "upcom"}), (connected ? _jsx("span", {className: "count", "aria-label": (String(peerCount) + " peers connected"), children: peerCount}) : null), ((connected && paused) ? _jsx("span", {className: "paused-pill", children: "paused"}) : null)]}), _jsxs("div", {className: "actions", children: [(hasCode ? _jsx("button", {className: "icon-btn", type: "button", title: "Pairing code & QR (Alt+C)", "aria-label": "Pairing code", onClick: onOpenPairing, children: _jsx("i", {className: "ri-qr-code-line", "aria-hidden": "true"})}) : null), (connected ? _jsx("button", {className: "icon-btn", type: "button", title: "Push clipboard", "aria-label": "Push clipboard", onClick: onPushClipboard, children: _jsx("i", {className: "ri-clipboard-line", "aria-hidden": "true"})}) : null), _jsx("button", {className: "icon-btn kbd-btn", type: "button", title: "Keyboard shortcuts (?)", "aria-label": "Keyboard shortcuts", onClick: onOpenShortcuts, children: _jsx("i", {className: "ri-keyboard-line", "aria-hidden": "true"})}), _jsx("button", {className: "icon-btn", type: "button", title: "Toggle theme (Alt+T)", "aria-label": "Toggle theme", onClick: onToggleTheme, children: _jsx("i", {className: ((theme === "dark") ? "ri-sun-line" : "ri-moon-line"), "aria-hidden": "true"})}), (connected ? _jsx("button", {className: "icon-btn", type: "button", title: "Leave", "aria-label": "Leave", onClick: onLeave, children: _jsx("i", {className: "ri-logout-box-r-line", "aria-hidden": "true"})}) : null)]})]});
}

var _jsx = typeof _jsx !== 'undefined' ? _jsx : (t, p, k) => (globalThis.React ? globalThis.React.createElement(t, k !== undefined ? { ...p, key: k } : p) : { type: t, props: p, key: k });
var _jsxs = typeof _jsxs !== 'undefined' ? _jsxs : _jsx;
var _Fragment = typeof _Fragment !== 'undefined' ? _Fragment : (globalThis.React ? globalThis.React.Fragment : Symbol.for('react.fragment'));
function AuthView({ code, name, totp, twoFactorRequired, error, onCodeChange, onNameChange, onTotpChange, onCopyCode, onConnect }) {
  const onKeyDown = (e) => {
    if ((e.key === "Enter")) {
      e.preventDefault();
      onConnect();
    }
  };
  return _jsxs("main", {id: "main-feed", tabIndex: (-1), className: "auth-wrap", children: [_jsx("h1", {className: "auth-title", children: "Join group"}), _jsxs("div", {className: "field", children: [_jsxs("div", {className: "field-row", children: [_jsx("label", {className: "field-label", htmlFor: "codeInput", children: "Join code"}), ((code && code.trim()) ? _jsxs("button", {type: "button", className: "text-link-btn", onClick: onCopyCode, "aria-label": "Copy join code", children: [_jsx("i", {className: "ri-file-copy-line", "aria-hidden": "true"}), _jsx("span", {children: "Copy code"})]}) : null)]}), _jsx("input", {id: "codeInput", className: "text-input mono", type: "text", autoComplete: "off", autoCapitalize: "characters", placeholder: "XXXX-XXXX-XXXX", value: code, onInput: (e) => onCodeChange(e.target.value), onKeyDown: onKeyDown})]}), _jsxs("div", {className: "field", children: [_jsx("label", {className: "field-label", htmlFor: "nameInput", children: "Device name"}), _jsx("input", {id: "nameInput", className: "text-input", type: "text", autoComplete: "off", placeholder: "mobile", value: name, onInput: (e) => onNameChange(e.target.value), onKeyDown: onKeyDown})]}), (twoFactorRequired ? _jsxs("div", {className: "field", children: [_jsx("label", {className: "field-label", htmlFor: "totpInput", children: "2FA / Recovery code (Google Authenticator or KeePass)"}), _jsx("input", {id: "totpInput", className: "text-input mono", type: "text", autoComplete: "one-time-code", placeholder: "123456 or XXXX-XXXX-XXXX-XXXX", value: totp, onInput: (e) => onTotpChange(e.target.value), onKeyDown: onKeyDown})]}) : null), _jsxs("button", {id: "joinBtn", className: "primary-btn", type: "button", onClick: onConnect, children: [_jsx("i", {className: "ri-lock-2-line", "aria-hidden": "true"}), _jsx("span", {children: "Connect"})]}), _jsxs("div", {className: "auth-hints", children: [_jsxs("span", {children: ["Press ", _jsx("kbd", {children: "Enter"}), " to connect"]}), _jsxs("span", {children: ["Press ", _jsx("kbd", {children: "?"}), " for shortcuts"]})]}), _jsx("div", {className: "err-text", role: "alert", "aria-live": "assertive", children: error})]});
}

var _jsx = typeof _jsx !== 'undefined' ? _jsx : (t, p, k) => (globalThis.React ? globalThis.React.createElement(t, k !== undefined ? { ...p, key: k } : p) : { type: t, props: p, key: k });
var _jsxs = typeof _jsxs !== 'undefined' ? _jsxs : _jsx;
var _Fragment = typeof _Fragment !== 'undefined' ? _Fragment : (globalThis.React ? globalThis.React.Fragment : Symbol.for('react.fragment'));
function PeerBar({ peers, target, onSelect }) {
  const items = ["all"];
  for (let i = 0; (i < peers.length); (i += 1)) {
    items.push(peers[i]);
  }
  return _jsx("div", {className: "peer-bar", children: items.map((p) => _jsx("button", {type: "button", className: ((target === p) ? "peer-pill active" : "peer-pill"), onClick: () => onSelect(p), children: ("@" + p)}, p))});
}

var _jsx = typeof _jsx !== 'undefined' ? _jsx : (t, p, k) => (globalThis.React ? globalThis.React.createElement(t, k !== undefined ? { ...p, key: k } : p) : { type: t, props: p, key: k });
var _jsxs = typeof _jsxs !== 'undefined' ? _jsxs : _jsx;
var _Fragment = typeof _Fragment !== 'undefined' ? _Fragment : (globalThis.React ? globalThis.React.Fragment : Symbol.for('react.fragment'));
function MessageFeed({ messages, selfPeer, token, hasCode, feedRef, onCopy, onCopyCode, onTriggerFile }) {
  if (((!messages) || (messages.length === 0))) {
    return _jsx("main", {id: "main-feed", tabIndex: (-1), ref: feedRef, className: "feed", "aria-label": "Encrypted message feed", children: _jsxs("div", {className: "empty-state", children: [_jsx("i", {className: "ri-shield-keyhole-line", "aria-hidden": "true"}), _jsx("p", {className: "empty-title", children: "Encrypted channel ready"}), _jsx("p", {className: "empty-desc", children: "Send messages, binary files, or clipboard snippets directly over your LAN or VPN with no central server."}), _jsxs("div", {className: "empty-actions", children: [(hasCode ? _jsxs("button", {type: "button", className: "msg-action", onClick: onCopyCode, children: [_jsx("i", {className: "ri-file-copy-line", "aria-hidden": "true"}), _jsx("span", {children: "Copy pairing code"})]}) : null), _jsxs("button", {type: "button", className: "msg-action", onClick: onTriggerFile, children: [_jsx("i", {className: "ri-attachment-2", "aria-hidden": "true"}), _jsx("span", {children: "Send file"})]})]}), _jsxs("div", {className: "empty-hints", "aria-label": "Quick keyboard shortcuts", children: [_jsxs("span", {children: [_jsx("kbd", {children: "/"}), " focus"]}), _jsxs("span", {children: [_jsx("kbd", {children: "@"}), " mention peer"]}), _jsxs("span", {children: [_jsx("kbd", {children: "?"}), " shortcuts"]})]})]})});
  }
  return _jsx("main", {id: "main-feed", tabIndex: (-1), ref: feedRef, className: "feed", "aria-label": "Encrypted message feed", children: messages.map((m, idx) => {
    const isMine = (m.from === selfPeer);
    const headerLabel = (((m.from || "") + " -> ") + (m.to || "all"));
    const isFile = ((m.kind === "file_meta") || (m.kind === "file"));
    const isClip = (m.kind === "clip");
    return _jsxs("div", {className: (isMine ? "msg mine" : "msg"), children: [_jsxs("div", {className: "msg-head", children: [_jsx("span", {children: headerLabel}), _jsx("span", {children: (m.kind || "msg")})]}), (isFile ? _jsxs(_Fragment, {children: [_jsx("div", {className: "msg-body mono", children: ((((m.fileName || "file") + " (") + formatBytes((m.fileSize || 0))) + ")")}), (m.fileName ? _jsxs("a", {className: "msg-action", href: buildDownloadUrl(m.fileName, selfPeer, token), download: m.fileName, children: [_jsx("i", {className: "ri-download-line", "aria-hidden": "true"}), _jsx("span", {children: "Download"})]}) : null)]}) : (isClip ? _jsxs(_Fragment, {children: [_jsx("div", {className: "msg-body mono", children: (m.body || "")}), _jsxs("button", {type: "button", className: "msg-action", onClick: () => onCopy((m.body || "")), children: [_jsx("i", {className: "ri-file-copy-line", "aria-hidden": "true"}), _jsx("span", {children: "Copy"})]})]}) : _jsx("div", {className: "msg-body", children: (m.body || "")})))]}, ((String(idx) + "-") + String((m.ts || idx))));
  })});
}

var _jsx = typeof _jsx !== 'undefined' ? _jsx : (t, p, k) => (globalThis.React ? globalThis.React.createElement(t, k !== undefined ? { ...p, key: k } : p) : { type: t, props: p, key: k });
var _jsxs = typeof _jsxs !== 'undefined' ? _jsxs : _jsx;
var _Fragment = typeof _Fragment !== 'undefined' ? _Fragment : (globalThis.React ? globalThis.React.Fragment : Symbol.for('react.fragment'));
function Composer({ peers, selfPeer, paused, upload, inputRef, fileRef, onSelectTarget, onSendText, onSendClip, onUploadFile, onCancelUpload }) {
  const [text, setText] = useState("");
  const [suggest, setSuggest] = useState([]);
  const [suggestIdx, setSuggestIdx] = useState(0);
  const [tokenStart, setTokenStart] = useState(0);
  const hideSuggestions = () => {
    setSuggest([]);
    setSuggestIdx(0);
  };
  const onInput = (e) => {
    const val = e.target.value;
    setText(val);
    const res = computeSuggestions(val, e.target.selectionStart, peers, selfPeer);
    setSuggest(res.items);
    setSuggestIdx(0);
    setTokenStart(res.tokenStart);
  };
  const applySuggestion = (idx) => {
    const item = suggest[idx];
    if ((!item)) {
      return;
    }
    const before = text.slice(0, tokenStart);
    const nextVal = ((before + item.insert) + (item.space ? " " : ""));
    setText(nextVal);
    if (item.peerTarget) {
      onSelectTarget(item.peerTarget);
    }
    hideSuggestions();
    if ((inputRef && inputRef.current)) {
      inputRef.current.focus();
    }
  };
  const submit = async () => {
    if (paused) {
      return;
    }
    const trimmed = text.trim();
    if ((!trimmed)) {
      return;
    }
    hideSuggestions();
    if ((trimmed === "/file")) {
      setText("");
      if ((fileRef && fileRef.current)) {
        fileRef.current.click();
      }
      return;
    }
    if (trimmed.startsWith("/clip ")) {
      const clipBody = trimmed.slice(6).trim();
      setText("");
      (await onSendClip(clipBody));
      return;
    }
    setText("");
    (await onSendText(trimmed));
  };
  const onKeyDown = (e) => {
    if ((suggest.length > 0)) {
      if ((e.key === "ArrowDown")) {
        e.preventDefault();
        setSuggestIdx(((suggestIdx + 1) % suggest.length));
        return;
      }
      if ((e.key === "ArrowUp")) {
        e.preventDefault();
        setSuggestIdx((((suggestIdx - 1) + suggest.length) % suggest.length));
        return;
      }
      if (((e.key === "Tab") || (e.key === "Enter"))) {
        e.preventDefault();
        applySuggestion(suggestIdx);
        return;
      }
      if ((e.key === "Escape")) {
        e.preventDefault();
        hideSuggestions();
        return;
      }
    }
    if ((e.key === "Enter")) {
      e.preventDefault();
      submit();
    }
  };
  const onFileChange = async (e) => {
    const f = (e.target.files && e.target.files[0]);
    if ((!f)) {
      return;
    }
    e.target.value = "";
    (await onUploadFile(f));
  };
  return _jsxs(_Fragment, {children: [(upload ? _jsxs("div", {className: "upload-bar", role: "status", "aria-live": "polite", children: [_jsxs("div", {className: "upload-meta", children: [_jsx("span", {className: "upload-name mono", children: upload.name}), _jsx("span", {className: "upload-stats mono", children: ((((String(upload.pct) + "% · ") + formatBytes(upload.size)) + " · ETA ") + formatEta(upload.eta))}), _jsxs("button", {type: "button", className: "upload-cancel-btn", "aria-label": "Cancel file upload", onClick: onCancelUpload, children: [_jsx("i", {className: "ri-close-line", "aria-hidden": "true"}), _jsx("span", {children: "Cancel"})]})]}), _jsx("div", {className: "upload-track", role: "progressbar", "aria-label": "File upload progress", "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": upload.pct, children: _jsx("div", {className: "upload-fill", style: {width: (String(upload.pct) + "%")}})})]}) : null), _jsx("div", {className: ((suggest.length > 0) ? "suggest-tray" : "suggest-tray hidden"), role: "listbox", "aria-label": "Suggestions", children: suggest.map((item, i) => _jsxs("button", {type: "button", className: ((i === suggestIdx) ? "suggest-item active" : "suggest-item"), role: "option", "aria-selected": ((i === suggestIdx) ? "true" : "false"), onMouseDown: (ev) => {
    ev.preventDefault();
    applySuggestion(i);
  }, children: [_jsx("span", {children: item.insert}), _jsx("span", {className: "suggest-hint", children: item.hint})]}, item.insert))}), _jsxs("div", {className: "composer", children: [_jsx("input", {ref: fileRef, type: "file", className: "hidden", "aria-label": "Choose file to send", onChange: onFileChange}), _jsx("button", {className: "icon-btn", type: "button", title: "Send file (/file)", "aria-label": "Send file", disabled: (paused || (!(!upload))), onClick: () => {
    if ((fileRef && fileRef.current)) {
      fileRef.current.click();
    }
  }, children: _jsx("i", {className: "ri-attachment-2", "aria-hidden": "true"})}), _jsx("input", {ref: inputRef, id: "msgInput", className: "composer-input", type: "text", "aria-label": "Message input", placeholder: (paused ? "Room paused by host" : "Message (/ to focus, @peer, /file)"), autoComplete: "off", disabled: paused, value: text, onInput: onInput, onKeyDown: onKeyDown}), _jsx("button", {id: "sendBtn", className: "send-btn", type: "button", title: "Send (Enter)", "aria-label": "Send", disabled: paused, onClick: submit, children: _jsx("i", {className: "ri-arrow-up-line", "aria-hidden": "true"})})]})]});
}

var _jsx = typeof _jsx !== 'undefined' ? _jsx : (t, p, k) => (globalThis.React ? globalThis.React.createElement(t, k !== undefined ? { ...p, key: k } : p) : { type: t, props: p, key: k });
var _jsxs = typeof _jsxs !== 'undefined' ? _jsxs : _jsx;
var _Fragment = typeof _Fragment !== 'undefined' ? _Fragment : (globalThis.React ? globalThis.React.Fragment : Symbol.for('react.fragment'));
function App() {
  const [theme, setTheme] = useState(() => detectInitialTheme());
  const [code, setCode] = useState(() => readHashCode());
  const [name, setName] = useState("");
  const [totp, setTotp] = useState("");
  const [twoFactorRequired, setTwoFactorRequired] = useState(false);
  const [authErr, setAuthErr] = useState("");
  const [peer, setPeer] = useState("");
  const [token, setToken] = useState("");
  const [target, setTarget] = useState("all");
  const [peers, setPeers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [paused, setPaused] = useState(false);
  const [toast, setToast] = useState("");
  const [liveMsg, setLiveMsg] = useState("");
  const [connStatus, setConnStatus] = useState("connected");
  const [reconnectSec, setReconnectSec] = useState(0);
  const [upload, setUpload] = useState(null);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showPairing, setShowPairing] = useState(false);
  const feedRef = useRef(null);
  const inputRef = useRef(null);
  const fileRef = useRef(null);
  const toastTimerRef = useRef(null);
  const uploadXhrRef = useRef(null);
  const backoffRef = useRef(2);
  const failCountRef = useRef(0);
  const sessionRef = useRef({peer: "", token: ""});
  const prevMsgLenRef = useRef(0);
  const announce = (msg) => {
    setLiveMsg("");
    setTimeout(() => setLiveMsg(msg), 20);
  };
  const showToast = (msg) => {
    setToast(msg);
    announce(msg);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => setToast(""), 2000);
  };
  useEffect(() => {
    applyDocumentTheme(theme);
  }, [theme]);
  useEffect(() => {
    fetch("/api/2fa/status").then((r) => (r.ok ? r.json() : null)).then((d) => {
      if ((d && d.twoFactorRequired)) {
        setTwoFactorRequired(true);
      }
    }).catch(() => {
    });
  }, []);
  const pollState = async (curPeer, curToken) => {
    const p = (curPeer || sessionRef.current.peer);
    const t = (curToken || sessionRef.current.token);
    if ((!t)) {
      return false;
    }
    try {
      const r = (await fetch("/api/state", {headers: authHeaders(p, t)}));
      if ((r.status === 403)) {
        sessionRef.current = {peer: "", token: ""};
        setToken("");
        setPeer("");
        setConnStatus("connected");
        setReconnectSec(0);
        setAuthErr("Disconnected by host");
        announce("Disconnected by host");
        return false;
      }
      if ((!r.ok)) {
        throw new Error(("http_" + String(r.status)));
      }
      const data = (await r.json());
      const nextMsgs = (data.messages || []);
      setPeers((data.peers || []));
      setMessages(nextMsgs);
      setPaused((!(!data.paused)));
      if ((failCountRef.current > 0)) {
        failCountRef.current = 0;
        backoffRef.current = 2;
        setConnStatus("connected");
        setReconnectSec(0);
        showToast("Reconnected");
      }
      if (((nextMsgs.length > prevMsgLenRef.current) && (prevMsgLenRef.current > 0))) {
        const last = nextMsgs[(nextMsgs.length - 1)];
        if ((last && (last.from !== p))) {
          announce(((("New " + (last.kind || "message")) + " from ") + (last.from || "peer")));
        }
      }
      prevMsgLenRef.current = nextMsgs.length;
      return true;
    } catch (e) {
      failCountRef.current = (failCountRef.current + 1);
      const isOff = (((typeof navigator) !== "undefined") && (navigator.onLine === false));
      const nextDelay = Math.min(15, backoffRef.current);
      backoffRef.current = Math.min(15, (backoffRef.current * 2));
      setConnStatus((isOff ? "offline" : "reconnecting"));
      setReconnectSec(nextDelay);
      announce((("Connection lost. Reconnecting in " + String(nextDelay)) + " seconds."));
      return false;
    }
  };
  const retryNow = () => {
    backoffRef.current = 2;
    setReconnectSec(0);
    pollState();
  };
  useEffect(() => {
    if ((!token)) {
      return;
    }
    const id = setInterval(() => {
      if ((failCountRef.current === 0)) {
        pollState();
      }
    }, 1500);
    return () => clearInterval(id);
  }, [token]);
  useEffect(() => {
    if (((!token) || (connStatus === "connected"))) {
      return;
    }
    const id = setInterval(() => {
      setReconnectSec((prev) => {
        if ((prev <= 1)) {
          pollState();
          return 0;
        }
        return (prev - 1);
      });
    }, 1000);
    return () => clearInterval(id);
  }, [token, connStatus]);
  useEffect(() => {
    if (((typeof window) === "undefined")) {
      return;
    }
    const onOnline = () => {
      if (sessionRef.current.token) {
        backoffRef.current = 2;
        pollState();
      }
    };
    const onOffline = () => {
      if (sessionRef.current.token) {
        failCountRef.current = (failCountRef.current + 1);
        setConnStatus("offline");
        setReconnectSec(3);
        announce("Network offline. Waiting to reconnect.");
      }
    };
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);
  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [messages.length]);
  const toggleTheme = () => {
    setTheme((prev) => {
      const next = ((prev === "dark") ? "light" : "dark");
      announce((("Switched to " + next) + " theme"));
      return next;
    });
  };
  const copyPairingCode = () => {
    const trimmed = (code || "").trim();
    if ((!trimmed)) {
      showToast("No pairing code");
      return;
    }
    copyTextSafe(trimmed).then((ok) => {
      showToast((ok ? "Pairing code copied" : "Copy failed"));
    });
  };
  const copyJoinUrl = () => {
    const trimmed = (code || "").trim();
    if ((!trimmed)) {
      showToast("No pairing code");
      return;
    }
    copyTextSafe(buildJoinUrl(trimmed)).then((ok) => {
      showToast((ok ? "Join link copied" : "Copy failed"));
    });
  };
  useEffect(() => {
    if (((typeof window) === "undefined")) {
      return;
    }
    const onKeyDown = (e) => {
      const tag = ((e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "");
      const inInput = ((tag === "input") || (tag === "textarea"));
      if ((e.key === "Escape")) {
        setShowShortcuts(false);
        setShowPairing(false);
        return;
      }
      if (((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === "k"))) {
        if ((sessionRef.current.token && inputRef.current)) {
          e.preventDefault();
          inputRef.current.focus();
        }
        return;
      }
      if ((e.altKey && (e.key.toLowerCase() === "t"))) {
        e.preventDefault();
        toggleTheme();
        return;
      }
      if ((e.altKey && (e.key.toLowerCase() === "c"))) {
        if ((code || "").trim()) {
          e.preventDefault();
          copyPairingCode();
        }
        return;
      }
      if (((!inInput) && (e.key === "/"))) {
        if ((sessionRef.current.token && inputRef.current)) {
          e.preventDefault();
          inputRef.current.focus();
        }
        return;
      }
      if (((!inInput) && (e.key === "?"))) {
        e.preventDefault();
        setShowShortcuts((prev) => (!prev));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [code]);
  const connect = async () => {
    setAuthErr("");
    const c = code.trim();
    const n = (name.trim() || "mobile");
    if ((!c)) {
      setAuthErr("Enter a join code");
      return;
    }
    try {
      const payload = {code: c, name: n};
      if (totp.trim()) {
        payload.totp = totp.trim();
      }
      const r = (await fetch("/api/auth", {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(payload)}));
      if ((!r.ok)) {
        let errMsg = "Invalid code";
        try {
          const ed = (await r.json());
          if ((ed && ed.twoFactorRequired)) {
            setTwoFactorRequired(true);
          }
          if ((ed && ed.error)) {
            errMsg = ((ed.error === "2fa_required") ? "Enter your 6-digit 2FA or recovery code" : ed.error);
          }
        } catch (e) {
        }
        setAuthErr(errMsg);
        return;
      }
      const data = (await r.json());
      setTotp("");
      failCountRef.current = 0;
      backoffRef.current = 2;
      setConnStatus("connected");
      setReconnectSec(0);
      sessionRef.current = {peer: data.peer, token: data.token};
      setPeer(data.peer);
      setToken(data.token);
      announce(("Connected as " + data.peer));
      (await pollState(data.peer, data.token));
    } catch (e) {
      setAuthErr("Connection failed");
    }
  };
  const cancelUpload = () => {
    if (uploadXhrRef.current) {
      try {
        uploadXhrRef.current.abort();
      } catch (e) {
      }
      uploadXhrRef.current = null;
    }
    setUpload(null);
    showToast("Upload cancelled");
  };
  const leave = () => {
    if (uploadXhrRef.current) {
      try {
        uploadXhrRef.current.abort();
      } catch (e) {
      }
      uploadXhrRef.current = null;
    }
    sessionRef.current = {peer: "", token: ""};
    failCountRef.current = 0;
    prevMsgLenRef.current = 0;
    setToken("");
    setPeer("");
    setPeers([]);
    setMessages([]);
    setPaused(false);
    setUpload(null);
    setConnStatus("connected");
    setReconnectSec(0);
    setShowPairing(false);
    announce("Left group");
  };
  const sendText = async (raw) => {
    let dest = target;
    let body = raw;
    if (raw.startsWith("@")) {
      const sp = raw.indexOf(" ");
      if ((sp > 1)) {
        dest = raw.slice(1, sp);
        body = raw.slice((sp + 1)).trim();
        setTarget(dest);
      }
    } else if (raw.startsWith("/all ")) {
      dest = "all";
      body = raw.slice(5).trim();
      setTarget("all");
    }
    if (((!body) || (!sessionRef.current.token))) {
      return;
    }
    try {
      const r = (await fetch("/api/send", {method: "POST", headers: authHeaders(sessionRef.current.peer, sessionRef.current.token), body: JSON.stringify({to: dest, body: body})}));
      if ((r.status === 423)) {
        showToast("Room paused");
        return;
      }
      (await pollState());
    } catch (e) {
      showToast("Send failed — offline");
    }
  };
  const sendClip = async (clipBody) => {
    if (((!clipBody) || (!sessionRef.current.token))) {
      return;
    }
    try {
      const r = (await fetch("/api/clip", {method: "POST", headers: authHeaders(sessionRef.current.peer, sessionRef.current.token), body: JSON.stringify({to: target, body: clipBody})}));
      if ((r.status === 423)) {
        showToast("Room paused");
        return;
      }
      showToast("Clipboard pushed");
      (await pollState());
    } catch (e) {
      showToast("Clipboard push failed");
    }
  };
  const pushDeviceClipboard = async () => {
    if (((!navigator.clipboard) || (!sessionRef.current.token))) {
      showToast("Clipboard unavailable");
      return;
    }
    try {
      const txt = (await navigator.clipboard.readText());
      if ((!txt)) {
        showToast("Clipboard empty");
        return;
      }
      (await sendClip(txt));
    } catch (e) {
      showToast("Clipboard unavailable");
    }
  };
  const uploadFile = async (f) => {
    if (((!f) || (!sessionRef.current.token))) {
      return;
    }
    setUpload({name: f.name, size: f.size, pct: 5, eta: (-1)});
    announce(("Uploading " + f.name));
    try {
      const buf = (await f.arrayBuffer());
      const hex = bytesToHex(new Uint8Array(buf));
      const bodyStr = JSON.stringify({to: target, fileName: f.name, dataHex: hex});
      const task = uploadFileWithProgress("/api/file", authHeaders(sessionRef.current.peer, sessionRef.current.token), bodyStr, (pct, loaded, total, eta) => {
        setUpload({name: f.name, size: f.size, pct: pct, eta: eta});
      });
      uploadXhrRef.current = task.xhr;
      const res = (await task.promise);
      uploadXhrRef.current = null;
      setUpload(null);
      if ((res.status === 423)) {
        showToast("Room paused");
        return;
      }
      if ((!res.ok)) {
        showToast("Upload failed");
        return;
      }
      showToast(("Sent " + f.name));
      (await pollState());
    } catch (e) {
      uploadXhrRef.current = null;
      setUpload(null);
      if ((e && (e.message === "aborted"))) {
        return;
      }
      showToast("Upload failed");
    }
  };
  const copySnippet = (txt) => {
    copyTextSafe(txt).then((ok) => {
      showToast((ok ? "Copied" : "Copy failed"));
    });
  };
  const connected = (token !== "");
  const hasCode = ((code || "").trim() !== "");
  return _jsxs(_Fragment, {children: [_jsx("a", {href: "#main-feed", className: "skip-link", children: "Skip to content"}), _jsxs("div", {className: "app", children: [_jsx(Topbar, {connected: connected, peerCount: peers.length, paused: paused, theme: theme, hasCode: hasCode, onOpenPairing: () => setShowPairing(true), onOpenShortcuts: () => setShowShortcuts(true), onPushClipboard: pushDeviceClipboard, onToggleTheme: toggleTheme, onLeave: leave}), ((connected && (connStatus !== "connected")) ? _jsxs("div", {className: "reconnect-banner", role: "status", "aria-live": "polite", children: [_jsxs("div", {className: "reconnect-text", children: [_jsx("i", {className: "ri-wifi-off-line", "aria-hidden": "true"}), _jsx("span", {children: ((connStatus === "offline") ? ("Offline — waiting for network" + ((reconnectSec > 0) ? ((" (retrying in " + String(reconnectSec)) + "s)") : "")) : ("Connection lost — reconnecting" + ((reconnectSec > 0) ? ((" in " + String(reconnectSec)) + "s") : "...")))})]}), _jsxs("button", {type: "button", className: "banner-btn", onClick: retryNow, children: [_jsx("i", {className: "ri-refresh-line", "aria-hidden": "true"}), _jsx("span", {children: "Retry now"})]})]}) : null), ((!connected) ? _jsx(AuthView, {code: code, name: name, totp: totp, twoFactorRequired: twoFactorRequired, error: authErr, onCodeChange: setCode, onNameChange: setName, onTotpChange: setTotp, onCopyCode: copyPairingCode, onConnect: connect}) : _jsxs("section", {className: "room-wrap", children: [_jsx(PeerBar, {peers: peers, target: target, onSelect: setTarget}), _jsx(MessageFeed, {messages: messages, selfPeer: peer, token: token, hasCode: hasCode, feedRef: feedRef, onCopy: copySnippet, onCopyCode: copyPairingCode, onTriggerFile: () => {
    if (fileRef.current) {
      fileRef.current.click();
    }
  }}), _jsx(Composer, {peers: peers, selfPeer: peer, paused: paused, upload: upload, inputRef: inputRef, fileRef: fileRef, onSelectTarget: setTarget, onSendText: sendText, onSendClip: sendClip, onUploadFile: uploadFile, onCancelUpload: cancelUpload})]}))]}), ((showPairing && hasCode) ? _jsx("div", {className: "modal-backdrop", onClick: () => setShowPairing(false), children: _jsxs("div", {className: "modal-card", role: "dialog", "aria-modal": "true", "aria-labelledby": "pairTitle", onClick: (e) => e.stopPropagation(), children: [_jsxs("div", {className: "modal-head", children: [_jsx("h2", {id: "pairTitle", className: "modal-title", children: "Pairing code & link"}), _jsx("button", {type: "button", className: "icon-btn modal-close", "aria-label": "Close dialog", onClick: () => setShowPairing(false), children: _jsx("i", {className: "ri-close-line", "aria-hidden": "true"})})]}), _jsx("p", {className: "modal-desc", children: "Share this code with another device on your LAN or VPN. The code stays inside the URL fragment and is never sent in HTTP request paths."}), _jsx("div", {className: "code-box mono", children: code.trim()}), _jsxs("div", {className: "modal-actions", children: [_jsxs("button", {type: "button", className: "primary-btn", onClick: copyPairingCode, children: [_jsx("i", {className: "ri-file-copy-line", "aria-hidden": "true"}), _jsx("span", {children: "Copy code"})]}), _jsxs("button", {type: "button", className: "secondary-btn", onClick: copyJoinUrl, children: [_jsx("i", {className: "ri-link", "aria-hidden": "true"}), _jsx("span", {children: "Copy mobile URL"})]})]})]})}) : null), (showShortcuts ? _jsx("div", {className: "modal-backdrop", onClick: () => setShowShortcuts(false), children: _jsxs("div", {className: "modal-card", role: "dialog", "aria-modal": "true", "aria-labelledby": "kbdTitle", onClick: (e) => e.stopPropagation(), children: [_jsxs("div", {className: "modal-head", children: [_jsx("h2", {id: "kbdTitle", className: "modal-title", children: "Keyboard shortcuts"}), _jsx("button", {type: "button", className: "icon-btn modal-close", "aria-label": "Close dialog", onClick: () => setShowShortcuts(false), children: _jsx("i", {className: "ri-close-line", "aria-hidden": "true"})})]}), _jsxs("div", {className: "kbd-list", children: [_jsxs("div", {className: "kbd-row", children: [_jsx("span", {children: "Focus message input"}), _jsxs("span", {children: [_jsx("kbd", {children: "/"}), " or ", _jsx("kbd", {children: "Ctrl"}), "+", _jsx("kbd", {children: "K"})]})]}), _jsxs("div", {className: "kbd-row", children: [_jsx("span", {children: "Complete @peer or /command"}), _jsx("span", {children: _jsx("kbd", {children: "Tab"})})]}), _jsxs("div", {className: "kbd-row", children: [_jsx("span", {children: "Send message"}), _jsx("span", {children: _jsx("kbd", {children: "Enter"})})]}), _jsxs("div", {className: "kbd-row", children: [_jsx("span", {children: "Copy pairing code"}), _jsxs("span", {children: [_jsx("kbd", {children: "Alt"}), "+", _jsx("kbd", {children: "C"})]})]}), _jsxs("div", {className: "kbd-row", children: [_jsx("span", {children: "Toggle dark / light theme"}), _jsxs("span", {children: [_jsx("kbd", {children: "Alt"}), "+", _jsx("kbd", {children: "T"})]})]}), _jsxs("div", {className: "kbd-row", children: [_jsx("span", {children: "Toggle shortcuts"}), _jsx("span", {children: _jsx("kbd", {children: "?"})})]}), _jsxs("div", {className: "kbd-row", children: [_jsx("span", {children: "Dismiss tray or dialog"}), _jsx("span", {children: _jsx("kbd", {children: "Esc"})})]})]})]})}) : null), _jsx("div", {className: (toast ? "status-toast show" : "status-toast"), role: "status", "aria-live": "polite", children: toast}), _jsx("div", {className: "sr-only", role: "status", "aria-live": "polite", "aria-atomic": "true", children: liveMsg})]});
}

var _jsx = typeof _jsx !== 'undefined' ? _jsx : (t, p, k) => (globalThis.React ? globalThis.React.createElement(t, k !== undefined ? { ...p, key: k } : p) : { type: t, props: p, key: k });
var _jsxs = typeof _jsxs !== 'undefined' ? _jsxs : _jsx;
var _Fragment = typeof _Fragment !== 'undefined' ? _Fragment : (globalThis.React ? globalThis.React.Fragment : Symbol.for('react.fragment'));
const rootEl = document.getElementById("root");
if ((rootEl != null)) {
  createRoot(rootEl).render(_jsx(App, {}));
}

})();
