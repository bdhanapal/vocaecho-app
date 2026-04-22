"use strict";
var __createBinding =
    (this && this.__createBinding) ||
    (Object.create
      ? function (e, t, s, o) {
          void 0 === o && (o = s);
          var i = Object.getOwnPropertyDescriptor(t, s);
          ((i &&
            !("get" in i ? !t.__esModule : i.writable || i.configurable)) ||
            (i = {
              enumerable: !0,
              get: function () {
                return t[s];
              },
            }),
            Object.defineProperty(e, o, i));
        }
      : function (e, t, s, o) {
          (void 0 === o && (o = s), (e[o] = t[s]));
        }),
  __setModuleDefault =
    (this && this.__setModuleDefault) ||
    (Object.create
      ? function (e, t) {
          Object.defineProperty(e, "default", { enumerable: !0, value: t });
        }
      : function (e, t) {
          e.default = t;
        }),
  __importStar =
    (this && this.__importStar) ||
    (function () {
      var e = function (t) {
        return (
          (e =
            Object.getOwnPropertyNames ||
            function (e) {
              var t = [];
              for (var s in e)
                Object.prototype.hasOwnProperty.call(e, s) && (t[t.length] = s);
              return t;
            }),
          e(t)
        );
      };
      return function (t) {
        if (t && t.__esModule) return t;
        var s = {};
        if (null != t)
          for (var o = e(t), i = 0; i < o.length; i++)
            "default" !== o[i] && __createBinding(s, t, o[i]);
        return (__setModuleDefault(s, t), s);
      };
    })(),
  __importDefault =
    (this && this.__importDefault) ||
    function (e) {
      return e && e.__esModule ? e : { default: e };
    };
Object.defineProperty(exports, "__esModule", { value: !0 });
const electron_1 = require("electron"),
  path = __importStar(require("path")),
  http = __importStar(require("http")),
  electron_store_1 = __importDefault(require("electron-store")),
  electron_updater_1 = require("electron-updater"),
  uuid_1 = require("uuid"),
  window_utils_1 = require("./native/window-utils"),
  main_1 = __importDefault(require("electron-log/main")),
  Sentry = __importStar(require("@sentry/electron/main"));
(Sentry.init({
  dsn: "https://273b95a772657395ad12181075a8cc1f@o4511132647489536.ingest.us.sentry.io/4511132660400128",
  release: `chiku-desktop@${electron_1.app.getVersion()}`,
  environment: electron_1.app.isPackaged ? "production" : "development",
  beforeSend: (e) => (e.user && delete e.user.ip_address, e),
}),
  main_1.default.initialize(),
  (main_1.default.transports.file.level = "info"),
  (main_1.default.transports.file.maxSize = 5242880),
  (main_1.default.transports.console.level = electron_1.app.isPackaged
    ? "warn"
    : "debug"),
  main_1.default.hooks.push((e, t) => {
    if (t !== main_1.default.transports.file) return e;
    const s = e.level,
      o = e.data
        .map((e) => ("string" == typeof e ? e : JSON.stringify(e)))
        .join(" ");
    if (
      (Sentry.addBreadcrumb({
        category: "log",
        message: o,
        level: "error" === s ? "error" : "warn" === s ? "warning" : "info",
      }),
      o.startsWith("[") && ("error" === s || "warn" === s))
    ) {
      const e = "error" === s ? "error" : "warning";
      Sentry.captureMessage(o, e);
    }
    return e;
  }),
  electron_1.app.isPackaged &&
    Object.assign(console, main_1.default.functions));
const APP_VERSION = require(path.join(__dirname, "..", "package.json")).version,
  WHATS_NEW = {
    "3.1.7": ["Bug fixes and stability improvements"],
    "3.1.6": ["Bug fixes and stability improvements"],
    "3.1.5": [
      "Fixed: Auto-answer no longer randomly changes its response mid-conversation",
      "Fixed: Cmd+[ / Ctrl+[ now correctly navigates to the previous response",
      "Improved: App is now hidden from Mission Control and Task View",
    ],
    "3.1.4": ["Fixed: App stability improvements for longer sessions"],
    "3.1.3": [
      "New: Re-Answer (refresh icon in AI panel / Ctrl+Shift+R) - AI answered the wrong question? Hit Re-Answer to see all possible questions detected from your transcript. Pick the right one with a click or press Ctrl+1, Ctrl+2, etc.",
      "New: Number hotkeys for alt questions - When alt question buttons appear, press Ctrl+1, Ctrl+2, Ctrl+3 to instantly pick one. Works for both alt questions and Re-Answer.",
      "New: Scroll AI panel with keyboard - Use Ctrl+Shift+J to scroll up and Ctrl+Shift+K to scroll down. No need to touch the mouse during interviews!",
    ],
  };
class ChikuDesktopApp {
  startPerfMonitor() {
    (this.stopPerfMonitor(),
      this.logPerfSnapshot(),
      (this.perfMonitorTimer = setInterval(() => this.logPerfSnapshot(), 6e4)));
  }
  stopPerfMonitor() {
    this.perfMonitorTimer &&
      (clearInterval(this.perfMonitorTimer), (this.perfMonitorTimer = null));
  }
  logPerfSnapshot() {
    const e = process.memoryUsage(),
      t = Math.round(e.heapUsed / 1024 / 1024),
      s = Math.round(e.rss / 1024 / 1024),
      o = Math.round(process.uptime()),
      i = process.cpuUsage(),
      n = Math.round((i.user + i.system) / 1e3);
    let r = "";
    try {
      const e = electron_1.app.getAppMetrics().find((e) => "Tab" === e.type);
      if (e) {
        r = ` | rendererMem=${Math.round(e.memory.workingSetSize / 1024)}MB`;
      }
    } catch {}
    main_1.default.info(
      `[PERF] heap=${t}MB | rss=${s}MB | cpuTotal=${n}ms | uptime=${o}s${r}`,
    );
  }
  safeSetContentProtection(e, t) {
    try {
      e.setContentProtection(t);
    } catch (e) {
      console.warn(`Content protection not supported: ${e}`);
    }
  }
  reEnforceNoActivate(e) {
    "win32" === process.platform &&
      e &&
      !e.isDestroyed() &&
      ((0, window_utils_1.ensureHiddenFromTaskView)(e),
      this.isInterviewMode &&
        ((0, window_utils_1.setTopMostNoActivate)(e),
        (0, window_utils_1.installNoActivateHook)(e)));
  }
  calculatePosition(e, t, s) {
    const o = electron_1.screen.getPrimaryDisplay(),
      { width: i, height: n } = o.workAreaSize,
      r = 20;
    return {
      "top-left": { x: r, y: r },
      "top-center": { x: Math.floor((i - t) / 2), y: r },
      "top-right": { x: i - t - r, y: r },
      "bottom-left": { x: r, y: n - s - r },
      "bottom-center": { x: Math.floor((i - t) / 2), y: n - s - r },
      "bottom-right": { x: i - t - r, y: n - s - r },
    }[e];
  }
  moveWindowToPosition(e) {
    if (
      this.overlayWindow &&
      ((this.currentPosition = e),
      this.store.set("windowPosition", e),
      this.overlayWindow)
    ) {
      const t = electron_1.screen.getPrimaryDisplay().workAreaSize;
      this.overlayWindow.webContents.send("position-changed", {
        position: e,
        workArea: { width: t.width, height: t.height },
      });
    }
  }
  cyclePosition(e) {
    const t = ["top-left", "top-center", "top-right"],
      s = ["bottom-left", "bottom-center", "bottom-right"],
      o = this.currentPosition.startsWith("top-"),
      i = o ? t : s,
      n = o ? s : t,
      r = i.indexOf(this.currentPosition);
    "left" === e
      ? this.moveWindowToPosition(i[(r - 1 + i.length) % i.length])
      : "right" === e
        ? this.moveWindowToPosition(i[(r + 1) % i.length])
        : this.moveWindowToPosition(n[r]);
  }
  constructor() {
    ((this.overlayWindow = null),
      (this.isInterviewMode = !1),
      (this.isCollapsed = !1),
      (this.currentPosition = "top-center"),
      (this.windowReadyForIPC = !1),
      (this.audioTee = null),
      (this.isChatModeActive = !1),
      (this.chatModeBuffer = ""),
      (this.chatModeCursorPos = 0),
      (this.chatModeUpdatePending = !1),
      (this.isEndingSession = !1),
      (this.currentSessionId = null),
      (this.sessionStartTime = null),
      (this.sessionTimer = null),
      (this.perfMonitorTimer = null),
      (this.timerSessionId = null),
      (this.sessionStartingMinutes = 0),
      (this.currentSessionType = "free"),
      (this.isSubscriber = !1),
      (this.currentRemainingSeconds = 0),
      (this.lastServerSyncTime = 0),
      (this.WEBAPP_BASE_URL =
        process.env.WEBAPP_BASE_URL || "https://www.chiku-ai.in"),
      (this.devAuthServer = null),
      (this.devAuthPort = 0),
      (this.isSyncing = !1),
      (this.store = new electron_store_1.default({
        name: "chiku-ai-desktop",
        clearInvalidConfig: !0,
        cwd: electron_1.app.getPath("userData"),
        fileExtension: "json",
        serialize: JSON.stringify,
        deserialize: JSON.parse,
        defaults: {
          user: null,
          cachedRemainingMinutes: 0,
          appVersion: electron_1.app.getVersion(),
        },
      })),
      electron_1.app.isPackaged &&
        (console.log(`[PACKAGED DEBUG] Store path: ${this.store.path}`),
        console.log("[PACKAGED DEBUG] Store contents:", this.store.store)),
      electron_1.app.isPackaged || this.startDevAuthServer(),
      this.setupApp());
  }
  startDevAuthServer() {
    ((this.devAuthServer = http.createServer((e, t) => {
      const s = new URL(e.url || "/", `http://localhost:${this.devAuthPort}`);
      if ("/auth-callback" === s.pathname) {
        const e = s.searchParams.get("user");
        if (e) {
          const s = `chiku-ai-interview-assistant://auth/success?user=${encodeURIComponent(e)}`;
          (this.handleAuthCallback(s),
            t.writeHead(302, {
              Location: `${this.WEBAPP_BASE_URL}/desktop-auth?authComplete=true`,
            }),
            t.end());
        } else
          (t.writeHead(400, { "Content-Type": "text/plain" }),
            t.end("Missing user parameter"));
      } else
        (t.writeHead(404, { "Content-Type": "text/plain" }),
          t.end("Not found"));
    })),
      this.devAuthServer.listen(0, "127.0.0.1", () => {
        const e = this.devAuthServer.address();
        ((this.devAuthPort = e.port),
          console.log(
            `[DEV-AUTH] Local auth callback server running on http://127.0.0.1:${this.devAuthPort}`,
          ));
      }),
      this.devAuthServer.on("error", (e) => {
        console.error("[DEV-AUTH] Server error:", e.message);
      }));
  }
  getAuthToken() {
    const e = this.store.get("user"),
      t = e?.token || null;
    if (t && electron_1.app.isPackaged)
      try {
        const e = JSON.parse(Buffer.from(t.split(".")[1], "base64").toString()),
          s = Math.floor(Date.now() / 1e3);
        if (e.exp && e.exp < s)
          return (
            console.log("[PACKAGED DEBUG] Token expired, clearing user data"),
            this.store.delete("user"),
            this.store.delete("cachedRemainingMinutes"),
            null
          );
      } catch {
        return (
          console.log("[PACKAGED DEBUG] Invalid token, clearing user data"),
          this.store.delete("user"),
          this.store.delete("cachedRemainingMinutes"),
          null
        );
      }
    return t;
  }
  extractSubscriptionTier(e) {
    if (!e) return "free";
    try {
      return (
        JSON.parse(Buffer.from(e.split(".")[1], "base64").toString())
          .subscriptionTier || "free"
      );
    } catch {
      return "free";
    }
  }
  async makeAuthenticatedRequest(e, t = {}) {
    const s = this.getAuthToken();
    if (!s) throw new Error("User not authenticated");
    const o = `${this.WEBAPP_BASE_URL}${e}`,
      i = Date.now();
    return new Promise((n, r) => {
      const a = electron_1.net.request({ method: t.method || "GET", url: o });
      (a.setHeader("Content-Type", "application/json"),
        a.setHeader("User-Agent", "ChikuAI-Desktop/1.0"),
        a.setHeader("Authorization", `Bearer ${s}`),
        a.setHeader(
          "x-app-version",
          `desktop-v3-${electron_1.app.getVersion()}`,
        ),
        t.headers &&
          Object.keys(t.headers).forEach((e) => a.setHeader(e, t.headers[e])));
      let c = "";
      (a.on("response", (s) => {
        (s.on("data", (e) => {
          c += e;
        }),
          s.on("end", () => {
            const o = Date.now() - i;
            try {
              s.statusCode && s.statusCode >= 200 && s.statusCode < 300
                ? n(JSON.parse(c))
                : (main_1.default.warn(
                    `[API] ${t.method || "GET"} ${e} failed | status=${s.statusCode} | ${o}ms`,
                  ),
                  r(new Error(`HTTP ${s.statusCode}: ${c}`)));
            } catch (t) {
              (main_1.default.warn(`[API] ${e} parse error | ${o}ms:`, t),
                r(new Error(`Failed to parse response: ${t}`)));
            }
          }));
      }),
        a.on("error", (s) => {
          const o = Date.now() - i;
          (main_1.default.error(
            `[API] ${t.method || "GET"} ${e} network error | ${o}ms:`,
            s.message,
          ),
            r(s));
        }),
        t.body && a.write(t.body),
        a.end());
    });
  }
  setupApp() {
    ("darwin" !== process.platform &&
      electron_1.app.disableHardwareAcceleration(),
      electron_1.app.setName("Chiku AI Desktop"),
      electron_1.app.setAppUserModelId("com.chiku-ai.desktop"),
      process.on("uncaughtException", (e) => {
        const t = e?.message || String(e) || "Unknown error";
        if (
          (main_1.default.error(
            "[CRASH] Uncaught exception:",
            t,
            e?.stack || "",
          ),
          this.overlayWindow && !this.overlayWindow.isDestroyed())
        )
          try {
            this.overlayWindow.webContents.send(
              "ai-response-error",
              `Unexpected error: ${t}`,
            );
          } catch {}
      }),
      process.on("unhandledRejection", (e) => {
        const t = e?.message || String(e) || "Unknown rejection";
        if (
          (main_1.default.error(
            "[CRASH] Unhandled rejection:",
            t,
            e?.stack || "",
          ),
          this.overlayWindow && !this.overlayWindow.isDestroyed())
        )
          try {
            this.overlayWindow.webContents.send(
              "ai-response-error",
              `Unexpected error: ${t}`,
            );
          } catch {}
      }),
      electron_1.app.on("render-process-gone", (e, t, s) => {
        main_1.default.error("[CRASH] Renderer process gone:", s);
      }));
    const e = {};
    electron_1.app.on("child-process-gone", (t, s) => {
      const o = `${s.type}-${s.reason}`,
        i = Date.now();
      (e[o] && i - e[o] < 5e3) ||
        ((e[o] = i), main_1.default.error("[CRASH] Child process gone:", s));
    });
    electron_1.app.requestSingleInstanceLock()
      ? (electron_1.app.removeAsDefaultProtocolClient(
          "chiku-ai-interview-assistant",
        ),
        process.defaultApp
          ? process.argv.length >= 2 &&
            electron_1.app.setAsDefaultProtocolClient(
              "chiku-ai-interview-assistant",
              process.execPath,
              [path.resolve(process.argv[1])],
            )
          : electron_1.app.setAsDefaultProtocolClient(
              "chiku-ai-interview-assistant",
            ),
        electron_1.app.on("will-finish-launching", () => {
          electron_1.app.on("open-url", (e, t) => {
            (e.preventDefault(), this.handleAuthCallback(t));
          });
        }),
        electron_1.app.whenReady().then(async () => {
          main_1.default.info(
            `[APP] Started v${electron_1.app.getVersion()} | platform=${process.platform} | arch=${process.arch} | electron=${process.versions.electron}`,
          );
          const e = this.store.get("user");
          (e?.email && Sentry.setUser({ email: e.email, id: e.id }),
            Sentry.setTag("app_version", electron_1.app.getVersion()),
            Sentry.setTag("platform", process.platform),
            this.setupPermissionHandlers(),
            await this.requestMicrophonePermission(),
            this.createOverlayWindow(),
            this.setupIPC(),
            this.setupUpdater(),
            this.setupGlobalShortcuts());
        }),
        electron_1.app.on("window-all-closed", () => {
          electron_1.app.quit();
        }),
        electron_1.app.on("activate", () => {
          0 === electron_1.BrowserWindow.getAllWindows().length &&
            this.createOverlayWindow();
        }),
        electron_1.app.on("second-instance", (e, t) => {
          const s = t.find((e) =>
            e.startsWith("chiku-ai-interview-assistant://"),
          );
          (s && this.handleAuthCallback(s),
            this.overlayWindow &&
              (this.overlayWindow.isMinimized() && this.overlayWindow.restore(),
              this.isInterviewMode && "win32" === process.platform
                ? ((0, window_utils_1.saveForegroundWindow)(),
                  this.overlayWindow.showInactive(),
                  (0, window_utils_1.setTopMostNoActivate)(this.overlayWindow),
                  (0, window_utils_1.installNoActivateHook)(this.overlayWindow),
                  (0, window_utils_1.reapplyExcludeFromCapture)(
                    this.overlayWindow,
                  ),
                  (0, window_utils_1.restoreForegroundWindow)())
                : this.isCollapsed || this.overlayWindow.focus(),
              this.overlayWindow.setSkipTaskbar(!0)));
        }))
      : electron_1.app.quit();
  }
  setupPermissionHandlers() {
    const { session: e, systemPreferences: t } = require("electron");
    (e.defaultSession.setPermissionRequestHandler((e, s, o, i) => {
      if ("media" === s)
        if (i.mediaTypes && 0 === i.mediaTypes.length)
          if ("darwin" === process.platform) {
            const e = t.getMediaAccessStatus("screen");
            o("granted" === e || "denied" !== e);
          } else o(!0);
        else o(!0);
      else o("notifications" === s);
    }),
      e.defaultSession.setDisplayMediaRequestHandler(async (e, t) => {
        try {
          const e = await electron_1.desktopCapturer.getSources({
            types: ["screen"],
          });
          if (0 === e.length) return void t({});
          t({ video: e[0], audio: "loopback" });
        } catch (e) {
          (console.error("setDisplayMediaRequestHandler error:", e), t({}));
        }
      }));
  }
  async requestMicrophonePermission() {
    if ("darwin" === process.platform) {
      const { systemPreferences: e } = require("electron");
      if ("not-determined" === e.getMediaAccessStatus("microphone"))
        try {
          await e.askForMediaAccess("microphone");
        } catch (e) {
          console.log("Error requesting microphone permission:", e);
        }
    }
  }
  createOverlayWindow() {
    const e = electron_1.screen.getPrimaryDisplay(),
      { workArea: t } = e,
      s = !!this.store.get("user");
    electron_1.app.isPackaged &&
      console.log(
        `[PACKAGED DEBUG] Creating overlay window - isAuthenticated: ${s}`,
      );
    const o = t.x + 12,
      i = t.y,
      n = t.width - 24,
      r = t.height;
    ((this.overlayWindow = new electron_1.BrowserWindow({
      show: !1,
      width: n,
      height: r,
      x: o,
      y: i,
      frame: !1,
      transparent: !0,
      roundedCorners: !1,
      resizable: !1,
      movable: !1,
      minimizable: !1,
      skipTaskbar: !0,
      alwaysOnTop: !0,
      hasShadow: !1,
      ...("darwin" === process.platform
        ? { type: "panel", hiddenInMissionControl: !0 }
        : {}),
      webPreferences: {
        nodeIntegration: !1,
        contextIsolation: !0,
        preload: path.join(__dirname, "preload.js"),
        webSecurity: !0,
        backgroundThrottling: !1,
      },
    })),
      this.safeSetContentProtection(this.overlayWindow, !0),
      this.overlayWindow.setIgnoreMouseEvents(!1),
      this.overlayWindow.loadFile(path.join(__dirname, "index.html")),
      "win32" === process.platform
        ? ((0, window_utils_1.saveForegroundWindow)(),
          this.overlayWindow.showInactive(),
          this.overlayWindow.setAlwaysOnTop(!0, "screen-saver"),
          (0, window_utils_1.hideFromTaskView)(this.overlayWindow),
          (0, window_utils_1.reapplyExcludeFromCapture)(this.overlayWindow),
          (0, window_utils_1.restoreForegroundWindow)())
        : (this.overlayWindow.show(),
          this.overlayWindow.setAlwaysOnTop(!0, "screen-saver"),
          this.overlayWindow.setVisibleOnAllWorkspaces(!0, {
            visibleOnFullScreen: !0,
          })));
    (!electron_1.app.isPackaged &&
      this.overlayWindow.webContents.on("before-input-event", (e, t) => {
        t.shift &&
          (t.meta || t.control) &&
          "i" === t.key.toLowerCase() &&
          (this.overlayWindow?.webContents.openDevTools({ mode: "detach" }),
          e.preventDefault());
      }),
      this.overlayWindow.webContents.once("dom-ready", () => {
        const e = this.store.get("user"),
          t = !!e;
        (electron_1.app.isPackaged &&
          console.log(`[PACKAGED DEBUG] Overlay window ready - auth: ${t}`),
          this.overlayWindow.webContents.send("auth-status-changed", {
            isAuthenticated: t,
            user: e,
          }));
        const s = this.store.get("windowPosition") || "top-center";
        this.currentPosition = s;
        const o = electron_1.screen.getPrimaryDisplay().workAreaSize;
        this.overlayWindow.webContents.send("position-changed", {
          position: this.currentPosition,
          workArea: { width: o.width, height: o.height },
        });
        const i = this.store.get("lastSeenVersion") || "";
        (i &&
          i !== APP_VERSION &&
          WHATS_NEW[APP_VERSION] &&
          this.overlayWindow.webContents.send("show-whats-new", {
            version: APP_VERSION,
            changes: WHATS_NEW[APP_VERSION],
          }),
          this.store.set("lastSeenVersion", APP_VERSION));
      }),
      this.overlayWindow.on("closed", () => {
        this.overlayWindow = null;
      }));
  }
  async transformToInterviewMode(e) {
    if (!this.overlayWindow || this.isInterviewMode) return;
    ((this.currentSessionId = (0, uuid_1.v4)()),
      (this.sessionStartTime = new Date()),
      Sentry.setTag("session_id", this.currentSessionId),
      Sentry.setTag("session_type", e.sessionType || "free"),
      Sentry.setContext("session", {
        sessionId: this.currentSessionId,
        company: e.company,
        position: e.position,
        type: e.sessionType || "free",
        startedAt: this.sessionStartTime.toISOString(),
      }),
      main_1.default.info(
        `[SESSION] Starting interview | sessionId=${this.currentSessionId} | company=${e.company} | position=${e.position} | type=${e.sessionType}`,
      ),
      (this.currentSessionType = e.sessionType || "free"),
      this.startPerfMonitor());
    try {
      const e = await this.makeAuthenticatedRequest("/api/desktop-v3/user");
      e.success &&
        e.user &&
        ((this.isSubscriber = !0 === e.user.isSubscriber),
        this.isSubscriber
          ? (this.sessionStartingMinutes = 0)
          : "free" === this.currentSessionType
            ? (this.sessionStartingMinutes = Number(
                e.user.freeSessionMinutes ?? 10,
              ))
            : (this.sessionStartingMinutes =
                Number(e.user.remainingMinutes) || 0),
        this.store.set(
          "cachedRemainingMinutes",
          Number(e.user.remainingMinutes) || 0,
        ));
    } catch {
      this.sessionStartingMinutes = "free" === this.currentSessionType ? 10 : 0;
    }
    try {
      const t = await this.makeAuthenticatedRequest(
        "/api/desktop-v3/sessions/create",
        {
          method: "POST",
          body: JSON.stringify({
            company: e.company,
            position: e.position,
            sessionType: e.sessionType || "free",
            clientVersion: "3",
          }),
        },
      );
      t.sessionId && (this.currentSessionId = t.sessionId);
    } catch {}
    (this.clearSessionTimer(),
      "darwin" === process.platform && electron_1.app.dock.hide(),
      "win32" === process.platform &&
        (0, window_utils_1.saveForegroundWindow)(),
      this.safeSetContentProtection(this.overlayWindow, !0),
      this.overlayWindow.setSkipTaskbar(!0),
      this.overlayWindow.setFocusable(!1),
      "win32" === process.platform
        ? ((0, window_utils_1.setTopMostNoActivate)(this.overlayWindow),
          (0, window_utils_1.installNoActivateHook)(this.overlayWindow),
          (0, window_utils_1.ensureHiddenFromTaskView)(this.overlayWindow),
          (0, window_utils_1.reapplyExcludeFromCapture)(this.overlayWindow))
        : (this.overlayWindow.setAlwaysOnTop(!0, "screen-saver"),
          this.overlayWindow.setVisibleOnAllWorkspaces(!0, {
            visibleOnFullScreen: !0,
          })));
    const t = this.store.get("windowPosition");
    ((this.currentPosition = t || "top-center"),
      this.overlayWindow.webContents.send("mode-changed", {
        mode: "interview",
        sessionData: {
          ...e,
          sessionId: this.currentSessionId,
          startTime: this.sessionStartTime,
        },
      }),
      (this.windowReadyForIPC = !0),
      this.startSessionTimer(),
      (this.isInterviewMode = !0),
      "win32" === process.platform &&
        (0, window_utils_1.restoreForegroundWindow)());
  }
  async initializeCountdown() {
    ((this.currentRemainingSeconds = 60 * this.sessionStartingMinutes),
      (this.lastServerSyncTime = Date.now()));
  }
  async startSessionTimer() {
    (this.clearSessionTimer(),
      await this.initializeCountdown(),
      (this.timerSessionId = this.currentSessionId),
      (this.sessionTimer = setInterval(async () => {
        if (this.timerSessionId === this.currentSessionId)
          if (this.sessionStartTime && this.currentSessionId) {
            if (
              this.windowReadyForIPC &&
              this.overlayWindow &&
              !this.overlayWindow.isDestroyed()
            )
              try {
                const e = Math.floor(
                  (Date.now() - this.sessionStartTime.getTime()) / 1e3,
                );
                if (this.isSubscriber) {
                  const t = Math.floor(e / 60),
                    s = e % 60;
                  this.overlayWindow.webContents.send("session-timer-update", {
                    type: "subscriber",
                    elapsed: t,
                    remaining: -1,
                    remainingSeconds: -1,
                    display: `${t}:${s.toString().padStart(2, "0")}`,
                    isSubscriber: !0,
                  });
                } else {
                  this.currentRemainingSeconds = Math.max(
                    0,
                    this.currentRemainingSeconds - 1,
                  );
                  const t = Math.floor(this.currentRemainingSeconds / 60),
                    s = this.currentRemainingSeconds % 60;
                  if (
                    (this.overlayWindow.webContents.send(
                      "session-timer-update",
                      {
                        type: this.currentSessionType,
                        elapsed: Math.floor(e / 60),
                        remaining: t,
                        remainingSeconds: this.currentRemainingSeconds,
                        display: `${t}:${s.toString().padStart(2, "0")}`,
                      },
                    ),
                    this.currentRemainingSeconds <= 0)
                  )
                    return (
                      console.log(
                        `[SESSION] timer hit zero — ending session | elapsed=${e}s type=${this.currentSessionType}`,
                      ),
                      void this.endCurrentSession()
                    );
                }
                Date.now() - this.lastServerSyncTime >= 6e4 &&
                  (await this.syncWithServer());
              } catch (e) {
                (e.message.includes("disposed") ||
                  e.message.includes("destroyed")) &&
                  this.clearSessionTimer();
              }
          } else this.clearSessionTimer();
        else this.clearSessionTimer();
      }, 1e3)));
  }
  async syncWithServer() {
    if (!this.isSyncing) {
      this.isSyncing = !0;
      try {
        if (!this.currentSessionId) return;
        console.log(
          `[HEARTBEAT] sending | sessionId=${this.currentSessionId} type=${this.currentSessionType} remaining=${this.currentRemainingSeconds}s`,
        );
        const e = await this.makeAuthenticatedRequest(
          "/api/sessions/heartbeat",
          {
            method: "POST",
            body: JSON.stringify({ sessionId: this.currentSessionId }),
          },
        );
        if (
          (console.log("[HEARTBEAT] response:", JSON.stringify(e)), e.duplicate)
        )
          return (
            console.log("[HEARTBEAT] duplicate — skipping sync"),
            void (this.lastServerSyncTime = Date.now())
          );
        if (e.ended)
          return (
            console.log(
              `[HEARTBEAT] server ended session | reason=${e.reason}`,
            ),
            void this.endCurrentSession()
          );
        if (e.isSubscriber)
          console.log("[HEARTBEAT] subscriber — no countdown sync needed");
        else if ("free" === this.currentSessionType && void 0 !== e.timeLeft) {
          const t = this.currentRemainingSeconds;
          ((this.currentRemainingSeconds = Number(e.timeLeft)),
            console.log(
              `[HEARTBEAT] free synced | timeLeft=${e.timeLeft} old=${t} → new=${this.currentRemainingSeconds}`,
            ));
        } else if (void 0 !== e.remainingMinutes) {
          const t = this.currentRemainingSeconds;
          (this.store.set(
            "cachedRemainingMinutes",
            Number(e.remainingMinutes) || 0,
          ),
            (this.currentRemainingSeconds = 60 * e.remainingMinutes),
            console.log(
              `[HEARTBEAT] paid synced | remainingMinutes=${e.remainingMinutes} old=${t} → new=${this.currentRemainingSeconds}`,
            ));
        }
        this.lastServerSyncTime = Date.now();
      } catch (e) {
        (console.log(`[HEARTBEAT] error: ${e.message}`),
          (this.lastServerSyncTime = Date.now()));
      } finally {
        this.isSyncing = !1;
      }
    }
  }
  clearSessionTimer() {
    (this.sessionTimer &&
      (clearInterval(this.sessionTimer), (this.sessionTimer = null)),
      (this.timerSessionId = null),
      (this.currentRemainingSeconds = 0),
      (this.lastServerSyncTime = 0));
  }
  async endCurrentSession() {
    if (!this.isEndingSession) {
      if (this.currentSessionId && this.sessionStartTime) {
        this.isEndingSession = !0;
        const e = this.currentSessionId,
          t = Math.floor(
            (new Date().getTime() - this.sessionStartTime.getTime()) / 1e3,
          );
        (this.clearSessionTimer(),
          (this.currentSessionId = null),
          (this.sessionStartTime = null),
          (this.currentSessionType = "free"),
          this.stopPerfMonitor(),
          main_1.default.info(
            `[SESSION] Ending interview | sessionId=${e} | duration=${t}s`,
          ),
          Sentry.setTag("session_id", void 0),
          Sentry.setTag("session_type", void 0),
          Sentry.setContext("session", null));
        try {
          await this.makeAuthenticatedRequest("/api/sessions/heartbeat", {
            method: "POST",
            body: JSON.stringify({ sessionId: e }),
          });
        } catch {}
        try {
          (electron_1.app.isPackaged &&
            console.log(
              `[PACKAGED DEBUG] Ending session: ${e}, elapsed: ${t}s`,
            ),
            await this.makeAuthenticatedRequest(`/api/sessions/${e}/complete`, {
              method: "POST",
              body: JSON.stringify({ duration: t, transcription: "" }),
            }),
            electron_1.app.isPackaged &&
              console.log("[PACKAGED DEBUG] Session end successful"));
        } catch (e) {
          electron_1.app.isPackaged &&
            console.log(`[PACKAGED DEBUG] Session end error: ${e.message}`);
        }
        this.isEndingSession = !1;
      }
      this.transformToDashboardMode();
    }
  }
  transformToDashboardMode() {
    if (!this.overlayWindow || !this.isInterviewMode) return;
    if (
      ("win32" === process.platform &&
        (0, window_utils_1.saveForegroundWindow)(),
      this.currentSessionId)
    )
      return void this.endCurrentSession();
    (this.clearSessionTimer(),
      "darwin" === process.platform && electron_1.app.dock.hide());
    (this.store.get("user") &&
      this.safeSetContentProtection(this.overlayWindow, !0),
      this.overlayWindow.setFocusable(!0),
      "win32" === process.platform &&
        (0, window_utils_1.removeNoActivateHook)(this.overlayWindow),
      this.overlayWindow.setAlwaysOnTop(!0, "screen-saver"),
      "darwin" === process.platform &&
        this.overlayWindow.setVisibleOnAllWorkspaces(!0, {
          visibleOnFullScreen: !0,
        }),
      this.overlayWindow.setSkipTaskbar(!0),
      "win32" === process.platform &&
        (0, window_utils_1.ensureHiddenFromTaskView)(this.overlayWindow),
      this.overlayWindow.webContents.send("mode-changed", {
        mode: "dashboard",
      }),
      (this.isInterviewMode = !1),
      "win32" === process.platform &&
        (0, window_utils_1.restoreForegroundWindow)());
  }
  activateProtection() {
    this.overlayWindow &&
      ("darwin" === process.platform && electron_1.app.dock.hide(),
      this.safeSetContentProtection(this.overlayWindow, !0),
      this.overlayWindow.setSkipTaskbar(!0),
      this.overlayWindow.setAlwaysOnTop(!0, "screen-saver"),
      "win32" === process.platform
        ? ((0, window_utils_1.ensureHiddenFromTaskView)(this.overlayWindow),
          this.isInterviewMode &&
            ((0, window_utils_1.setTopMostNoActivate)(this.overlayWindow),
            (0, window_utils_1.installNoActivateHook)(this.overlayWindow)))
        : "darwin" === process.platform &&
          this.overlayWindow.setVisibleOnAllWorkspaces(!0, {
            visibleOnFullScreen: !0,
          }));
  }
  deactivateProtection() {
    this.overlayWindow &&
      ("darwin" === process.platform && electron_1.app.dock.show(),
      this.safeSetContentProtection(this.overlayWindow, !1),
      this.overlayWindow.setAlwaysOnTop(!0, "screen-saver"));
  }
  collapseToLogo() {
    this.overlayWindow &&
      !this.isCollapsed &&
      ((this.isCollapsed = !0),
      this.overlayWindow.webContents.send("collapse-state-changed", {
        collapsed: !0,
      }));
  }
  expandFromLogo() {
    this.overlayWindow &&
      this.isCollapsed &&
      ("win32" === process.platform &&
        (0, window_utils_1.saveForegroundWindow)(),
      (this.isCollapsed = !1),
      this.overlayWindow.webContents.send("collapse-state-changed", {
        collapsed: !1,
      }),
      "win32" === process.platform
        ? (0, window_utils_1.restoreForegroundWindow)()
        : this.isInterviewMode &&
          this.overlayWindow.setAlwaysOnTop(!0, "screen-saver"));
  }
  enterChatMode() {
    this.isChatModeActive ||
      (this.overlayWindow &&
        !this.overlayWindow.isDestroyed() &&
        ((this.isChatModeActive = !0),
        (this.chatModeBuffer = ""),
        (this.chatModeCursorPos = 0),
        this.overlayWindow.webContents.send("chat-mode-changed", {
          active: !0,
        }),
        "darwin" === process.platform
          ? this.overlayWindow.webContents.send("focus-chat-input")
          : (0, window_utils_1.startKeyboardHook)((e) => {
              this.handleChatKeystroke(e);
            })));
  }
  exitChatMode() {
    this.isChatModeActive &&
      ((this.isChatModeActive = !1),
      (0, window_utils_1.stopKeyboardHook)(),
      this.overlayWindow &&
        !this.overlayWindow.isDestroyed() &&
        this.overlayWindow.webContents.send("chat-mode-changed", {
          active: !1,
        }),
      (this.chatModeBuffer = ""),
      (this.chatModeCursorPos = 0));
  }
  handleChatKeystroke(e) {
    const { key: t, char: s, ctrl: o, shift: i, alt: n } = e;
    if ("Escape" === t) return (setImmediate(() => this.exitChatMode()), !0);
    if ("Enter" === t) {
      const e = this.chatModeBuffer.trim();
      return (
        e &&
          setImmediate(() => {
            this.overlayWindow &&
              !this.overlayWindow.isDestroyed() &&
              this.overlayWindow.webContents.send("chat-mode-submit", e);
          }),
        (this.chatModeBuffer = ""),
        (this.chatModeCursorPos = 0),
        this.scheduleChatModeUpdate(),
        !0
      );
    }
    if (o && !n && !i && 86 === e.vkCode) {
      const e = electron_1.clipboard.readText();
      return (
        e &&
          ((this.chatModeBuffer =
            this.chatModeBuffer.substring(0, this.chatModeCursorPos) +
            e +
            this.chatModeBuffer.substring(this.chatModeCursorPos)),
          (this.chatModeCursorPos += e.length),
          this.scheduleChatModeUpdate()),
        !0
      );
    }
    if (o && !n && !i && 65 === e.vkCode)
      return (
        setImmediate(() => {
          this.overlayWindow &&
            !this.overlayWindow.isDestroyed() &&
            this.overlayWindow.webContents.send("chat-mode-select-all");
        }),
        !0
      );
    if (o && "Backspace" === t) {
      const e = this.chatModeBuffer.substring(0, this.chatModeCursorPos),
        t = this.chatModeBuffer.substring(this.chatModeCursorPos),
        s = e.replace(/\s+$/, "").lastIndexOf(" "),
        o = s >= 0 ? e.substring(0, s + 1) : "";
      return (
        (this.chatModeBuffer = o + t),
        (this.chatModeCursorPos = o.length),
        this.scheduleChatModeUpdate(),
        !0
      );
    }
    return "Backspace" === t
      ? (this.chatModeCursorPos > 0 &&
          ((this.chatModeBuffer =
            this.chatModeBuffer.substring(0, this.chatModeCursorPos - 1) +
            this.chatModeBuffer.substring(this.chatModeCursorPos)),
          this.chatModeCursorPos--),
        this.scheduleChatModeUpdate(),
        !0)
      : "Delete" === t
        ? (this.chatModeCursorPos < this.chatModeBuffer.length &&
            (this.chatModeBuffer =
              this.chatModeBuffer.substring(0, this.chatModeCursorPos) +
              this.chatModeBuffer.substring(this.chatModeCursorPos + 1)),
          this.scheduleChatModeUpdate(),
          !0)
        : "ArrowLeft" === t
          ? (this.chatModeCursorPos > 0 && this.chatModeCursorPos--,
            this.scheduleChatModeUpdate(),
            !0)
          : "ArrowRight" === t
            ? (this.chatModeCursorPos < this.chatModeBuffer.length &&
                this.chatModeCursorPos++,
              this.scheduleChatModeUpdate(),
              !0)
            : "Home" === t
              ? ((this.chatModeCursorPos = 0),
                this.scheduleChatModeUpdate(),
                !0)
              : "End" === t
                ? ((this.chatModeCursorPos = this.chatModeBuffer.length),
                  this.scheduleChatModeUpdate(),
                  !0)
                : s
                  ? ((this.chatModeBuffer =
                      this.chatModeBuffer.substring(0, this.chatModeCursorPos) +
                      s +
                      this.chatModeBuffer.substring(this.chatModeCursorPos)),
                    (this.chatModeCursorPos += s.length),
                    this.scheduleChatModeUpdate(),
                    !0)
                  : "Tab" === t;
  }
  scheduleChatModeUpdate() {
    this.chatModeUpdatePending ||
      ((this.chatModeUpdatePending = !0),
      setImmediate(() => {
        ((this.chatModeUpdatePending = !1),
          this.overlayWindow &&
            !this.overlayWindow.isDestroyed() &&
            this.overlayWindow.webContents.send("chat-mode-update", {
              text: this.chatModeBuffer,
              cursor: this.chatModeCursorPos,
            }));
      }));
  }
  handleAuthCallback(e) {
    if (
      (electron_1.app.isPackaged &&
        console.log(`[PACKAGED DEBUG] Auth callback received: ${e}`),
      e.includes("auth/success"))
    ) {
      electron_1.app.isPackaged &&
        console.log("[PACKAGED DEBUG] Processing successful auth");
      let t = {
        id: Date.now().toString(),
        email: "user@chiku-ai.in",
        name: "Desktop User",
        authenticated: !0,
        timestamp: Date.now(),
      };
      try {
        const s = new URL(e).searchParams.get("user");
        if (s) {
          const e = JSON.parse(decodeURIComponent(s));
          t = {
            id: e.id || t.id,
            email: e.email || t.email,
            name: e.name || t.name,
            image: e.image,
            token: e.token,
            authenticated: !0,
            timestamp: Date.now(),
          };
        }
      } catch {}
      (this.store.delete("cachedRemainingMinutes"),
        (this.currentSessionId = null),
        (this.sessionStartTime = null),
        (this.sessionStartingMinutes = 0),
        this.clearSessionTimer(),
        this.store.set("user", t),
        Sentry.setUser({ email: t.email, id: t.id }),
        main_1.default.info("[AUTH] User logged in:", t.email),
        electron_1.app.isPackaged &&
          console.log("[PACKAGED DEBUG] User data stored successfully"),
        this.overlayWindow
          ? ("win32" === process.platform
              ? ((0, window_utils_1.saveForegroundWindow)(),
                this.overlayWindow.showInactive(),
                (0, window_utils_1.setTopMostNoActivate)(this.overlayWindow),
                (0, window_utils_1.installNoActivateHook)(this.overlayWindow),
                (0, window_utils_1.reapplyExcludeFromCapture)(
                  this.overlayWindow,
                ),
                (0, window_utils_1.restoreForegroundWindow)())
              : (this.overlayWindow.show(),
                this.overlayWindow.focus(),
                this.overlayWindow.moveTop(),
                electron_1.app.focus({ steal: !0 })),
            this.overlayWindow.setSkipTaskbar(!0),
            this.overlayWindow.webContents.send("auth-status-changed", {
              isAuthenticated: !0,
              user: t,
            }),
            this.expandFromLogo())
          : this.createOverlayWindow());
    }
  }
  setupIPC() {
    (electron_1.ipcMain.handle("login", async () => {
      this.collapseToLogo();
      const e =
        !electron_1.app.isPackaged && this.devAuthPort
          ? `/desktop-auth?desktopPort=${this.devAuthPort}`
          : "/desktop-auth";
      await electron_1.shell.openExternal(
        `${this.WEBAPP_BASE_URL}/auth/signin?callbackUrl=${encodeURIComponent(e)}`,
      );
    }),
      electron_1.ipcMain.handle("logout", async () => {
        (this.store.delete("user"),
          this.store.delete("cachedRemainingMinutes"),
          (this.currentSessionId = null),
          (this.sessionStartTime = null),
          (this.sessionStartingMinutes = 0),
          this.clearSessionTimer(),
          this.deactivateProtection(),
          this.overlayWindow &&
            setTimeout(() => {
              this.overlayWindow &&
                !this.overlayWindow.isDestroyed() &&
                this.overlayWindow.webContents.reload();
            }, 100));
      }),
      electron_1.ipcMain.handle("get-auth-status", () => {
        const e = this.store.get("user");
        return { isAuthenticated: !!e, user: e || null };
      }),
      electron_1.ipcMain.handle("get-app-version", () =>
        electron_1.app.getVersion(),
      ),
      electron_1.ipcMain.handle("get-whats-new", () =>
        WHATS_NEW[APP_VERSION]
          ? { version: APP_VERSION, changes: WHATS_NEW[APP_VERSION] }
          : null,
      ),
      electron_1.ipcMain.handle("install-update", () => {
        electron_updater_1.autoUpdater.quitAndInstall(!1, !0);
      }),
      electron_1.ipcMain.handle("cancel-update", () => {
        try {
          (electron_updater_1.autoUpdater.removeAllListeners(
            "download-progress",
          ),
            main_1.default.info("[UPDATER] User skipped update"));
        } catch (e) {
          main_1.default.warn("[UPDATER] Cancel error:", e.message);
        }
      }),
      electron_1.ipcMain.handle("open-external", async (e, t) => {
        await electron_1.shell.openExternal(t);
      }),
      electron_1.ipcMain.handle("renderer-log", (e, t, ...s) => {
        (main_1.default[t] || main_1.default.info)("[RENDERER]", ...s);
      }),
      electron_1.ipcMain.handle(
        "get-log-path",
        () => main_1.default.transports.file.getFile()?.path || "",
      ),
      electron_1.ipcMain.handle("fetch-sessions", async () => {
        try {
          return await this.makeAuthenticatedRequest(
            "/api/desktop-v3/sessions",
          );
        } catch {
          return { success: !1, sessions: [] };
        }
      }),
      electron_1.ipcMain.handle("fetch-user-data", async () => {
        try {
          return await this.makeAuthenticatedRequest("/api/desktop-v3/user");
        } catch (e) {
          return { success: !1, error: e.message };
        }
      }),
      electron_1.ipcMain.handle("submit-session-rating", async (e, t) => {
        try {
          return await this.makeAuthenticatedRequest("/api/session-rating", {
            method: "POST",
            body: JSON.stringify(t),
          });
        } catch {
          return { success: !1 };
        }
      }),
      electron_1.ipcMain.handle("fetch-resumes", async () => {
        try {
          return await this.makeAuthenticatedRequest("/api/desktop-v3/resumes");
        } catch {
          return { success: !1, resumes: [] };
        }
      }),
      electron_1.ipcMain.handle("fetch-user-instructions", async () => {
        try {
          return await this.makeAuthenticatedRequest(
            "/api/desktop-v3/instructions",
          );
        } catch {
          return { success: !1, instructions: "" };
        }
      }),
      electron_1.ipcMain.handle("save-user-instructions", async (e, t, s) => {
        try {
          return await this.makeAuthenticatedRequest(
            "/api/desktop-v3/instructions",
            {
              method: "POST",
              body: JSON.stringify({ instructions: t, desiMode: s }),
            },
          );
        } catch (e) {
          return { success: !1, error: e.message };
        }
      }),
      electron_1.ipcMain.handle("fetch-resume-by-id", async (e, t) => {
        try {
          return t
            ? await this.makeAuthenticatedRequest(
                `/api/desktop-v3/resumes/${t}`,
              )
            : { success: !1, error: "Resume ID is required" };
        } catch (e) {
          return { success: !1, error: e.message };
        }
      }),
      electron_1.ipcMain.handle("start-interview-session", async (e, t) => {
        try {
          return (await this.transformToInterviewMode(t), { success: !0 });
        } catch (e) {
          return { success: !1, error: e.message };
        }
      }),
      electron_1.ipcMain.handle("end-interview-session", async () => {
        try {
          return (this.transformToDashboardMode(), { success: !0 });
        } catch (e) {
          return { success: !1, error: e.message };
        }
      }),
      electron_1.ipcMain.handle(
        "set-ignore-mouse-events",
        async (e, t) => (
          this.overlayWindow &&
            !this.overlayWindow.isDestroyed() &&
            (t
              ? this.overlayWindow.setIgnoreMouseEvents(!0, { forward: !0 })
              : this.overlayWindow.setIgnoreMouseEvents(!1)),
          { success: !0 }
        ),
      ),
      electron_1.ipcMain.handle("set-window-opacity", async (e, t) => {
        try {
          return this.overlayWindow && this.isInterviewMode
            ? (this.overlayWindow.setOpacity(Math.max(0.1, Math.min(1, t))),
              { success: !0 })
            : { success: !1 };
        } catch (e) {
          return { success: !1, error: e.message };
        }
      }),
      electron_1.ipcMain.handle("collapse-to-logo", async () => {
        try {
          return (this.collapseToLogo(), { success: !0 });
        } catch (e) {
          return { success: !1, error: e.message };
        }
      }),
      electron_1.ipcMain.handle("expand-from-logo", async () => {
        try {
          return (this.expandFromLogo(), { success: !0 });
        } catch (e) {
          return { success: !1, error: e.message };
        }
      }),
      electron_1.ipcMain.handle("resize-window", async () => ({ success: !0 })),
      electron_1.ipcMain.handle("request-microphone-permission", async () => ({
        success: !0,
      })),
      electron_1.ipcMain.handle("get-desktop-sources", async () => {
        try {
          const e = await electron_1.desktopCapturer.getSources({
            types: ["screen", "window"],
            thumbnailSize: { width: 500, height: 500 },
          });
          return {
            success: !0,
            sources: e
              .filter(
                (e) =>
                  !e.name.toLowerCase().includes("chiku") &&
                  !e.name.toLowerCase().includes("electron"),
              )
              .map((e) => ({
                id: e.id,
                name: e.name,
                thumbnail: e.thumbnail.toDataURL(),
                type: e.id.includes("screen:") ? "screen" : "window",
              })),
          };
        } catch (e) {
          return { success: !1, error: e.message };
        }
      }),
      electron_1.ipcMain.handle("capture-screen", async () => {
        try {
          const e = await electron_1.desktopCapturer.getSources({
            types: ["screen"],
            thumbnailSize: { width: 150, height: 150 },
          });
          return 0 === e.length
            ? { success: !1, error: "No screen sources available" }
            : { success: !0, sourceId: e[0].id, sourceName: e[0].name };
        } catch (e) {
          return { success: !1, error: e.message };
        }
      }),
      electron_1.ipcMain.handle("generate-ai-response", async (e, t) => {
        try {
          return {
            success: !0,
            response: (
              await this.makeAuthenticatedRequest("/api/desktop-v3/chat", {
                method: "POST",
                body: JSON.stringify(t),
              })
            ).response,
          };
        } catch {
          return { success: !1, error: "Failed to get AI response" };
        }
      }),
      electron_1.ipcMain.handle("generate-ai-response-stream", async (e, t) => {
        const s = t._trigger || "unknown",
          o = Date.now();
        let i = null;
        try {
          const e = this.getAuthToken();
          if (!e) throw new Error("User not authenticated");
          return (
            main_1.default.info(`[AI] ${s} request started`),
            new Promise((n, r) => {
              const a = electron_1.net.request({
                method: "POST",
                url: `${this.WEBAPP_BASE_URL}/api/desktop-v3/chat`,
              });
              (a.setHeader("Content-Type", "application/json"),
                a.setHeader("User-Agent", "ChikuAI-Desktop/1.0"),
                a.setHeader("Authorization", `Bearer ${e}`),
                a.setHeader(
                  "x-app-version",
                  `desktop-v3-${electron_1.app.getVersion()}`,
                ));
              let c = "",
                d = !1;
              (a.on("response", (e) => {
                (e.on("data", (e) => {
                  c += e;
                  const t = c.split("\n");
                  c = t.pop() || "";
                  let r = !1;
                  for (const e of t)
                    if (e.startsWith("data: ")) {
                      const t = e.slice(6);
                      if ("[DONE]" === t) {
                        r = !0;
                        continue;
                      }
                      try {
                        const e = JSON.parse(t);
                        e.content &&
                          this.overlayWindow &&
                          !this.overlayWindow.isDestroyed() &&
                          (null === i && (i = Date.now() - o),
                          this.overlayWindow.webContents.send(
                            "ai-response-chunk",
                            e.content,
                          ));
                      } catch {}
                    }
                  if (r && !d) {
                    d = !0;
                    const e = Date.now() - o;
                    (main_1.default.info(
                      `[AI] ${s} completed | ttft=${i}ms | total=${e}ms`,
                    ),
                      n({ success: !0 }));
                  }
                }),
                  e.on("error", (e) => {
                    if (d) return;
                    d = !0;
                    const t = Date.now() - o;
                    (main_1.default.error(
                      `[AI] ${s} stream error | elapsed=${t}ms | error=${e.message}`,
                    ),
                      this.overlayWindow &&
                        !this.overlayWindow.isDestroyed() &&
                        this.overlayWindow.webContents.send(
                          "ai-response-error",
                          e.message || "Connection lost",
                        ),
                      n({
                        success: !1,
                        error: e.message || "Connection lost",
                      }));
                  }),
                  e.on("end", () => {
                    d || ((d = !0), n({ success: !0 }));
                  }));
              }),
                a.on("error", (e) => {
                  if (d) return;
                  d = !0;
                  const t = Date.now() - o;
                  (main_1.default.error(
                    `[AI] ${s} failed | elapsed=${t}ms | error=${e.message}`,
                  ),
                    this.overlayWindow &&
                      !this.overlayWindow.isDestroyed() &&
                      this.overlayWindow.webContents.send(
                        "ai-response-error",
                        e.message || "Network error",
                      ),
                    n({ success: !1, error: e.message || "Network error" }));
                }));
              const { _trigger: l, ...h } = t;
              (a.write(JSON.stringify({ ...h, stream: !0 })), a.end());
            })
          );
        } catch (e) {
          const t = Date.now() - o;
          return (
            main_1.default.error(
              `[AI] ${s} failed | elapsed=${t}ms | error=${e?.message}`,
            ),
            { success: !1, error: "Failed to get streaming AI response" }
          );
        }
      }),
      electron_1.ipcMain.handle("analyze-screen-content", async (e, t) => {
        try {
          if (!t)
            return { success: !1, error: "Screen image data is required" };
          const e = await this.makeAuthenticatedRequest(
            "/api/desktop-v3/analyze-screen",
            { method: "POST", body: JSON.stringify({ imageData: t }) },
          );
          return {
            success: !0,
            question: e.question,
            isCoding: e.isCoding || !1,
          };
        } catch {
          return { success: !1, error: "Failed to analyze screen" };
        }
      }),
      electron_1.ipcMain.handle("analyze-screen-stream", async (e, t) => {
        try {
          const e = this.getAuthToken();
          if (!e) throw new Error("User not authenticated");
          return new Promise((s, o) => {
            const i = electron_1.net.request({
              method: "POST",
              url: `${this.WEBAPP_BASE_URL}/api/desktop-v3/analyze-screen`,
            });
            (i.setHeader("Content-Type", "application/json"),
              i.setHeader("User-Agent", "ChikuAI-Desktop/1.0"),
              i.setHeader("Authorization", `Bearer ${e}`),
              i.setHeader(
                "x-app-version",
                `desktop-v3-${electron_1.app.getVersion()}`,
              ));
            let n = "",
              r = !1;
            (i.on("response", (e) => {
              (e.on("data", (e) => {
                n += e;
                const t = n.split("\n");
                n = t.pop() || "";
                let o = !1;
                for (const e of t)
                  if (e.startsWith("data: ")) {
                    const t = e.slice(6);
                    if ("[DONE]" === t) {
                      o = !0;
                      continue;
                    }
                    try {
                      const e = JSON.parse(t);
                      e.content &&
                        this.overlayWindow &&
                        !this.overlayWindow.isDestroyed() &&
                        this.overlayWindow.webContents.send(
                          "ai-response-chunk",
                          e.content,
                        );
                    } catch {}
                  }
                o && !r && ((r = !0), s({ success: !0 }));
              }),
                e.on("error", (e) => {
                  r ||
                    ((r = !0),
                    main_1.default.error(
                      `[AI] screen-analysis stream error | error=${e.message}`,
                    ),
                    this.overlayWindow &&
                      !this.overlayWindow.isDestroyed() &&
                      this.overlayWindow.webContents.send(
                        "ai-response-error",
                        e.message || "Connection lost",
                      ),
                    s({ success: !1, error: e.message || "Connection lost" }));
                }),
                e.on("end", () => {
                  r || ((r = !0), s({ success: !0 }));
                }));
            }),
              i.on("error", (e) => {
                r ||
                  ((r = !0),
                  main_1.default.error(
                    `[AI] screen-analysis stream failed | error=${e.message}`,
                  ),
                  this.overlayWindow &&
                    !this.overlayWindow.isDestroyed() &&
                    this.overlayWindow.webContents.send(
                      "ai-response-error",
                      e.message || "Network error",
                    ),
                  s({ success: !1, error: e.message || "Network error" }));
              }),
              i.write(JSON.stringify({ ...t, stream: !0 })),
              i.end());
          });
        } catch {
          return { success: !1, error: "Failed to stream screen analysis" };
        }
      }),
      electron_1.ipcMain.handle("debug-log", (e, t) => {
        console.log("[RENDERER]", t);
      }),
      electron_1.ipcMain.handle("check-cooldown-status", async () => {
        try {
          if (!this.store.get("user"))
            return {
              success: !1,
              error: "User not authenticated",
              isInCooldown: !1,
              cooldownInfo: null,
            };
          const e = await this.makeAuthenticatedRequest("/api/desktop-v3/user");
          if (e.success && e.user) {
            const t = e.user,
              s = new Date(),
              o = t.freeSessionMinutes ?? 10,
              i = t.freeMinutesResetAt ? new Date(t.freeMinutesResetAt) : null,
              n = o <= 0 && i && s < i;
            let r = null;
            if (n && i) {
              const e = i.getTime() - s.getTime(),
                t = Math.ceil(e / 6e4),
                o = Math.ceil(e / 1e3) % 60;
              r = {
                resetAt: i.toISOString(),
                remainingMs: e,
                remainingMinutes: t,
                remainingSeconds: o,
                display: `${t}:${o.toString().padStart(2, "0")}`,
              };
            }
            return {
              success: !0,
              isInCooldown: n,
              cooldownInfo: r,
              remainingMinutes: t.remainingMinutes || 0,
            };
          }
          return {
            success: !1,
            error: "Failed to fetch user data",
            isInCooldown: !1,
            cooldownInfo: null,
          };
        } catch (e) {
          return {
            success: !1,
            error: e.message,
            isInCooldown: !1,
            cooldownInfo: null,
          };
        }
      }),
      electron_1.ipcMain.handle("update-session-minutes", async (e, t) => {
        try {
          return (
            await this.makeAuthenticatedRequest(`/api/sessions/${t}/complete`, {
              method: "POST",
              body: JSON.stringify({ duration: 0, transcription: "" }),
            }),
            { success: !0 }
          );
        } catch (e) {
          return { success: !1, error: e.message };
        }
      }),
      electron_1.ipcMain.handle("save-transcript", async (e, t, s) => {
        try {
          return (
            await this.makeAuthenticatedRequest(
              "/api/desktop-v3/sessions/transcript",
              {
                method: "POST",
                body: JSON.stringify({ sessionId: t, transcript: s }),
              },
            ),
            { success: !0 }
          );
        } catch (e) {
          return { success: !1, error: e.message };
        }
      }),
      electron_1.ipcMain.handle("save-ai-conversation", async (e, t, s) => {
        try {
          return (
            await this.makeAuthenticatedRequest(
              "/api/desktop-v3/sessions/ai-conversation",
              {
                method: "POST",
                body: JSON.stringify({ sessionId: t, entries: s }),
              },
            ),
            { success: !0 }
          );
        } catch (e) {
          return { success: !1, error: e.message };
        }
      }),
      electron_1.ipcMain.handle(
        "open-ai-panel",
        async () => (
          this.overlayWindow &&
            !this.overlayWindow.isDestroyed() &&
            this.overlayWindow.webContents.send("show-ai-panel"),
          { success: !0 }
        ),
      ),
      electron_1.ipcMain.handle(
        "close-ai-panel",
        async () => (
          this.overlayWindow &&
            !this.overlayWindow.isDestroyed() &&
            this.overlayWindow.webContents.send("hide-ai-panel"),
          { success: !0 }
        ),
      ),
      electron_1.ipcMain.handle(
        "open-transcript-panel",
        async () => (
          this.overlayWindow &&
            !this.overlayWindow.isDestroyed() &&
            this.overlayWindow.webContents.send("show-transcript-panel"),
          { success: !0 }
        ),
      ),
      electron_1.ipcMain.handle(
        "close-transcript-panel",
        async () => (
          this.overlayWindow &&
            !this.overlayWindow.isDestroyed() &&
            this.overlayWindow.webContents.send("hide-transcript-panel"),
          { success: !0 }
        ),
      ),
      electron_1.ipcMain.handle("set-ai-panel-opacity", async (e, t) => {
        const s = Math.max(0.2, Math.min(1, t));
        return (
          this.overlayWindow &&
            !this.overlayWindow.isDestroyed() &&
            this.overlayWindow.webContents.send("ai-panel-opacity-changed", s),
          { success: !0, opacity: s }
        );
      }),
      electron_1.ipcMain.handle("resize-ai-panel", async () => ({
        success: !0,
      })),
      electron_1.ipcMain.handle("resize-interview-window", async () => ({
        success: !0,
      })),
      electron_1.ipcMain.handle(
        "move-window-to-position",
        async (e, t) => (
          this.moveWindowToPosition(t),
          { success: !0, position: this.currentPosition }
        ),
      ),
      electron_1.ipcMain.handle("get-window-position", async () => ({
        position: this.currentPosition,
      })),
      electron_1.ipcMain.handle("get-work-area", async () => {
        const e = electron_1.screen.getPrimaryDisplay().workAreaSize;
        return { width: e.width, height: e.height };
      }),
      electron_1.ipcMain.handle("open-position-overlay", async () => {
        if (this.overlayWindow && !this.overlayWindow.isDestroyed()) {
          this.overlayWindow.webContents.send("show-position-overlay");
          try {
            electron_1.globalShortcut.register("Escape", () => {
              (this.overlayWindow &&
                !this.overlayWindow.isDestroyed() &&
                this.overlayWindow.webContents.send("hide-position-overlay"),
                electron_1.globalShortcut.unregister("Escape"));
            });
          } catch (e) {}
        }
        return { success: !0 };
      }),
      electron_1.ipcMain.handle("close-position-overlay", async () => {
        this.overlayWindow &&
          !this.overlayWindow.isDestroyed() &&
          this.overlayWindow.webContents.send("hide-position-overlay");
        try {
          electron_1.globalShortcut.unregister("Escape");
        } catch (e) {}
        return { success: !0 };
      }),
      electron_1.ipcMain.handle(
        "send-ai-response-content",
        async (e, t) => (
          this.overlayWindow &&
            !this.overlayWindow.isDestroyed() &&
            this.overlayWindow.webContents.send("ai-response-content", t),
          { success: !0 }
        ),
      ),
      electron_1.ipcMain.handle(
        "send-transcript-content",
        async (e, t) => (
          this.overlayWindow &&
            !this.overlayWindow.isDestroyed() &&
            this.overlayWindow.webContents.send("transcript-content", t),
          { success: !0 }
        ),
      ),
      electron_1.ipcMain.handle(
        "send-ai-panel-chat-message",
        async (e, t) => (
          this.overlayWindow &&
            !this.overlayWindow.isDestroyed() &&
            this.overlayWindow.webContents.send("ai-panel-chat-message", t),
          { success: !0 }
        ),
      ),
      electron_1.ipcMain.handle(
        "send-chat-stream-update",
        async (e, t) => (
          this.overlayWindow &&
            !this.overlayWindow.isDestroyed() &&
            this.overlayWindow.webContents.send("chat-stream-update", t),
          { success: !0 }
        ),
      ),
      electron_1.ipcMain.handle(
        "notify-ai-panel-chat-complete",
        async () => (
          this.overlayWindow &&
            !this.overlayWindow.isDestroyed() &&
            this.overlayWindow.webContents.send("chat-response-complete"),
          { success: !0 }
        ),
      ),
      electron_1.ipcMain.handle(
        "request-chat-mode",
        async () => (this.enterChatMode(), { success: !0 }),
      ),
      electron_1.ipcMain.handle(
        "exit-chat-mode",
        async () => (this.exitChatMode(), { success: !0 }),
      ),
      electron_1.ipcMain.handle("activate-protection", async () => {
        try {
          return (this.activateProtection(), { success: !0 });
        } catch (e) {
          return { success: !1, error: e.message };
        }
      }),
      electron_1.ipcMain.handle("request-window-focus", async () =>
        this.overlayWindow
          ? (this.overlayWindow.setFocusable(!0),
            this.overlayWindow.setSkipTaskbar(!0),
            { success: !0 })
          : { success: !1 },
      ),
      electron_1.ipcMain.handle("release-window-focus", async () =>
        this.overlayWindow
          ? (this.overlayWindow.setFocusable(!1), { success: !0 })
          : { success: !1 },
      ),
      electron_1.ipcMain.handle("start-system-audio-capture", async () => {
        if ("darwin" !== process.platform)
          return { success: !1, reason: "not-macos" };
        try {
          const { AudioTee: e } = require("audiotee"),
            t = electron_1.app.isPackaged
              ? path.join(process.resourcesPath, "audiotee")
              : void 0;
          this.audioTee = new e({
            sampleRate: 16e3,
            chunkDurationMs: 100,
            binaryPath: t,
          });
          let s = 0,
            o = 0,
            i = !1;
          return (
            this.audioTee.on("data", (e) => {
              if (this.overlayWindow && !this.overlayWindow.isDestroyed()) {
                const t = e.data.buffer.slice(
                  e.data.byteOffset,
                  e.data.byteOffset + e.data.byteLength,
                );
                if (s < 10) {
                  const e = new Int16Array(t);
                  let n = 0;
                  for (let t = 0; t < e.length; t++) {
                    const s = e[t] / 32768;
                    n += s * s;
                  }
                  (Math.sqrt(n / e.length) < 1e-4 ? o++ : (i = !0),
                    9 !== s ||
                      i ||
                      console.warn(
                        "[AudioTee] WARNING: First 10 chunks are silent",
                      ));
                }
                (this.overlayWindow.webContents.send("system-audio-chunk", t),
                  s++);
              }
            }),
            this.audioTee.on("error", (e) =>
              console.error("[AudioTee] error:", e),
            ),
            this.audioTee.on("log", (e, t) =>
              console.log(`[AudioTee][${e}]`, t),
            ),
            await this.audioTee.start(),
            { success: !0 }
          );
        } catch (e) {
          return { success: !1, error: e.message };
        }
      }),
      electron_1.ipcMain.handle("stop-system-audio-capture", async () => {
        if (this.audioTee) {
          try {
            await this.audioTee.stop();
          } catch {}
          this.audioTee = null;
        }
        return { success: !0 };
      }));
  }
  setupUpdater() {
    ((electron_updater_1.autoUpdater.autoDownload = !1),
      (electron_updater_1.autoUpdater.autoInstallOnAppQuit = !1),
      electron_updater_1.autoUpdater.on("checking-for-update", () => {
        this.sendToOverlay("update-checking");
      }),
      electron_updater_1.autoUpdater.on("update-available", async (e) => {
        (main_1.default.info(`[UPDATER] Update available: ${e.version}`),
          this.sendToOverlay("update-available", e));
        try {
          const t = this.store.get("user");
          (
            await this.makeAuthenticatedRequest(
              `/api/desktop-v3/config/update-policy?currentVersion=${electron_1.app.getVersion()}&targetVersion=${e.version}&email=${encodeURIComponent(t?.email || "")}`,
            )
          ).forceUpdate
            ? this.sendToOverlay("update-force-policy", { forceUpdate: !0 })
            : this.sendToOverlay("update-force-policy", { forceUpdate: !1 });
        } catch {
          this.sendToOverlay("update-force-policy", { forceUpdate: !1 });
        }
        electron_updater_1.autoUpdater.downloadUpdate();
      }),
      electron_updater_1.autoUpdater.on("update-not-available", () => {
        this.sendToOverlay("update-not-available");
      }),
      electron_updater_1.autoUpdater.on("download-progress", (e) => {
        this.sendToOverlay("update-download-progress", e);
      }),
      electron_updater_1.autoUpdater.on("update-downloaded", (e) => {
        (console.log(`[UPDATER] Update downloaded: ${e.version}`),
          this.sendToOverlay("update-downloaded", e));
      }),
      electron_updater_1.autoUpdater.on("error", (e) => {
        main_1.default.error("[UPDATER] Error:", e.message);
      }),
      this.overlayWindow &&
        !this.overlayWindow.isDestroyed() &&
        this.overlayWindow.webContents.once("did-finish-load", () => {
          electron_updater_1.autoUpdater.checkForUpdates().catch((e) => {
            console.warn(
              "[UPDATER] checkForUpdates failed (expected in dev):",
              e.message,
            );
          });
        }));
  }
  sendToOverlay(e, t) {
    this.overlayWindow &&
      !this.overlayWindow.isDestroyed() &&
      this.overlayWindow.webContents.send(e, t);
  }
  setupGlobalShortcuts() {
    const e = "darwin" === process.platform ? "Command" : "Control";
    (electron_1.globalShortcut.register(`${e}+Shift+Left`, () =>
      this.cyclePosition("left"),
    ),
      electron_1.globalShortcut.register(`${e}+Shift+Right`, () =>
        this.cyclePosition("right"),
      ),
      electron_1.globalShortcut.register(`${e}+Shift+Up`, () =>
        this.cyclePosition("up"),
      ),
      electron_1.globalShortcut.register(`${e}+Shift+Down`, () =>
        this.cyclePosition("down"),
      ),
      electron_1.globalShortcut.register(`${e}+Return`, () => {
        this.isInterviewMode &&
          this.overlayWindow &&
          !this.overlayWindow.isDestroyed() &&
          this.overlayWindow.webContents.send("trigger-ai-answer");
      }),
      electron_1.globalShortcut.register(`${e}+Shift+Return`, () => {
        this.isInterviewMode &&
          this.overlayWindow &&
          !this.overlayWindow.isDestroyed() &&
          this.overlayWindow.webContents.send("trigger-analyze-screen");
      }),
      electron_1.globalShortcut.register(`${e}+Shift+Backspace`, () => {
        this.isInterviewMode &&
          this.overlayWindow &&
          !this.overlayWindow.isDestroyed() &&
          this.overlayWindow.webContents.send("clear-ai-content");
      }));
    try {
      electron_1.globalShortcut.register(`${e}+Shift+C`, () => {
        this.isCollapsed ? this.expandFromLogo() : this.collapseToLogo();
      });
    } catch (e) {
      console.warn("Failed to register collapse toggle:", e);
    }
    try {
      electron_1.globalShortcut.register(`${e}+Shift+M`, () => {
        this.isInterviewMode &&
          this.overlayWindow &&
          !this.overlayWindow.isDestroyed() &&
          this.overlayWindow.webContents.send("trigger-toggle-mic");
      });
    } catch (e) {
      console.warn("Failed to register toggle mic:", e);
    }
    try {
      electron_1.globalShortcut.register(`${e}+[`, () => {
        this.isInterviewMode &&
          this.overlayWindow &&
          !this.overlayWindow.isDestroyed() &&
          this.overlayWindow.webContents.send("trigger-navigate-ai", -1);
      });
    } catch (e) {
      console.warn("Failed to register navigate prev:", e);
    }
    try {
      electron_1.globalShortcut.register(`${e}+]`, () => {
        this.isInterviewMode &&
          this.overlayWindow &&
          !this.overlayWindow.isDestroyed() &&
          this.overlayWindow.webContents.send("trigger-navigate-ai", 1);
      });
    } catch (e) {
      console.warn("Failed to register navigate next:", e);
    }
    try {
      electron_1.globalShortcut.register(`${e}+Shift+A`, () => {
        this.isInterviewMode &&
          this.overlayWindow &&
          !this.overlayWindow.isDestroyed() &&
          this.overlayWindow.webContents.send("toggle-ai-panel");
      });
    } catch (e) {
      console.warn("Failed to register toggle AI panel:", e);
    }
    try {
      electron_1.globalShortcut.register(`${e}+/`, () => {
        this.isInterviewMode &&
          (this.isChatModeActive ? this.exitChatMode() : this.enterChatMode());
      });
    } catch (e) {
      console.warn("Failed to register chat focus shortcut:", e);
    }
    try {
      electron_1.globalShortcut.register(`${e}+Shift+J`, () => {
        this.isInterviewMode && this.sendToOverlay("scroll-ai-panel", "up");
      });
    } catch (e) {
      console.warn("Failed to register scroll up shortcut:", e);
    }
    try {
      electron_1.globalShortcut.register(`${e}+Shift+K`, () => {
        this.isInterviewMode && this.sendToOverlay("scroll-ai-panel", "down");
      });
    } catch (e) {
      console.warn("Failed to register scroll down shortcut:", e);
    }
    try {
      electron_1.globalShortcut.register(`${e}+Shift+R`, () => {
        this.isInterviewMode && this.sendToOverlay("trigger-re-answer");
      });
    } catch (e) {
      console.warn("Failed to register re-answer shortcut:", e);
    }
    for (let t = 1; t <= 5; t++)
      try {
        electron_1.globalShortcut.register(`${e}+${t}`, () => {
          this.isInterviewMode && this.sendToOverlay("trigger-alt-select", t);
        });
      } catch (e) {
        console.warn(`Failed to register alt-select ${t}:`, e);
      }
    electron_1.app.on("will-quit", () => {
      (this.exitChatMode(), electron_1.globalShortcut.unregisterAll());
    });
  }
}
new ChikuDesktopApp();
