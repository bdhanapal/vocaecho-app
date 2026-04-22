"use strict";
Object.defineProperty(exports, "__esModule", { value: !0 });
const electron_1 = require("electron");
electron_1.contextBridge.exposeInMainWorld("electronAPI", {
    setIgnoreMouseEvents: (e) =>
        electron_1.ipcRenderer.invoke("set-ignore-mouse-events", e),
    onShowAIPanel: (e) => {
        electron_1.ipcRenderer.on("show-ai-panel", () => e());
    },
    onHideAIPanel: (e) => {
        electron_1.ipcRenderer.on("hide-ai-panel", () => e());
    },
    onShowTranscriptPanel: (e) => {
        electron_1.ipcRenderer.on("show-transcript-panel", () => e());
    },
    onHideTranscriptPanel: (e) => {
        electron_1.ipcRenderer.on("hide-transcript-panel", () => e());
    },
    login: () => electron_1.ipcRenderer.invoke("login"),
    logout: () => electron_1.ipcRenderer.invoke("logout"),
    getAuthStatus: () => electron_1.ipcRenderer.invoke("get-auth-status"),
    getAppVersion: () => electron_1.ipcRenderer.invoke("get-app-version"),
    openExternal: (e) => electron_1.ipcRenderer.invoke("open-external", e),
    fetchSessions: () => electron_1.ipcRenderer.invoke("fetch-sessions"),
    fetchUserData: () => electron_1.ipcRenderer.invoke("fetch-user-data"),
    fetchResumes: () => electron_1.ipcRenderer.invoke("fetch-resumes"),
    fetchResumeById: (e) =>
        electron_1.ipcRenderer.invoke("fetch-resume-by-id", e),
    fetchUserInstructions: () =>
        electron_1.ipcRenderer.invoke("fetch-user-instructions"),
    saveUserInstructions: (e, n) =>
        electron_1.ipcRenderer.invoke("save-user-instructions", e, n),
    startInterviewSession: (e) =>
        electron_1.ipcRenderer.invoke("start-interview-session", e),
    endInterviewSession: () =>
        electron_1.ipcRenderer.invoke("end-interview-session"),
    setWindowOpacity: (e) =>
        electron_1.ipcRenderer.invoke("set-window-opacity", e),
    collapseToLogo: () => electron_1.ipcRenderer.invoke("collapse-to-logo"),
    expandFromLogo: () => electron_1.ipcRenderer.invoke("expand-from-logo"),
    resizeWindow: (e, n) => {
        (electron_1.ipcRenderer.invoke("resize-window", e, n),
            globalThis.postMessage(
                { type: "v3-resize-ui-card", width: e, height: n },
                "*",
            ));
    },
    debugLog: (e) => electron_1.ipcRenderer.invoke("debug-log", e),
    requestMicrophonePermission: () =>
        electron_1.ipcRenderer.invoke("request-microphone-permission"),
    getDesktopSources: () => electron_1.ipcRenderer.invoke("get-desktop-sources"),
    captureScreen: () => electron_1.ipcRenderer.invoke("capture-screen"),
    generateAIResponse: (e) =>
        electron_1.ipcRenderer.invoke("generate-ai-response", e),
    generateAIResponseStream: (e) =>
        electron_1.ipcRenderer.invoke("generate-ai-response-stream", e),
    analyzeScreenContent: (e) =>
        electron_1.ipcRenderer.invoke("analyze-screen-content", e),
    analyzeScreenStream: (e) =>
        electron_1.ipcRenderer.invoke("analyze-screen-stream", e),
    submitSessionRating: (e) =>
        electron_1.ipcRenderer.invoke("submit-session-rating", e),
    updateSessionMinutes: (e, n) =>
        electron_1.ipcRenderer.invoke("update-session-minutes", e, n),
    saveTranscript: (e, n) =>
        electron_1.ipcRenderer.invoke("save-transcript", e, n),
    saveAIConversation: (e, n) =>
        electron_1.ipcRenderer.invoke("save-ai-conversation", e, n),
    checkCooldownStatus: () =>
        electron_1.ipcRenderer.invoke("check-cooldown-status"),
    openAIPanel: () => electron_1.ipcRenderer.invoke("open-ai-panel"),
    closeAIPanel: () => electron_1.ipcRenderer.invoke("close-ai-panel"),
    setAIPanelOpacity: (e) =>
        electron_1.ipcRenderer.invoke("set-ai-panel-opacity", e),
    sendAIResponseContent: (e) =>
        electron_1.ipcRenderer.invoke("send-ai-response-content", e),
    resizeInterviewWindow: (e, n) =>
        electron_1.ipcRenderer.invoke("resize-interview-window", e, n),
    onAIPanelClosed: (e) => {
        (electron_1.ipcRenderer.on("ai-panel-closed", () => e()),
            globalThis.addEventListener("v3-ai-panel-closed", () => e()));
    },
    openTranscriptPanel: () =>
        electron_1.ipcRenderer.invoke("open-transcript-panel"),
    closeTranscriptPanel: () =>
        electron_1.ipcRenderer.invoke("close-transcript-panel"),
    sendTranscriptContent: (e) =>
        electron_1.ipcRenderer.invoke("send-transcript-content", e),
    onTranscriptPanelClosed: (e) => {
        (electron_1.ipcRenderer.on("transcript-panel-closed", () => e()),
            globalThis.addEventListener("v3-transcript-panel-closed", () => e()));
    },
    onTranscriptContent: (e) => {
        electron_1.ipcRenderer.on("transcript-content", (n, r) => e(r));
    },
    activateProtection: () =>
        electron_1.ipcRenderer.invoke("activate-protection"),
    requestWindowFocus: () =>
        electron_1.ipcRenderer.invoke("request-window-focus"),
    releaseWindowFocus: () =>
        electron_1.ipcRenderer.invoke("release-window-focus"),
    moveWindowToPosition: (e) =>
        electron_1.ipcRenderer.invoke("move-window-to-position", e),
    getWindowPosition: () => electron_1.ipcRenderer.invoke("get-window-position"),
    getWorkArea: () => electron_1.ipcRenderer.invoke("get-work-area"),
    openPositionOverlay: () =>
        electron_1.ipcRenderer.invoke("open-position-overlay"),
    closePositionOverlay: () =>
        electron_1.ipcRenderer.invoke("close-position-overlay"),
    onPositionChanged: (e) => {
        electron_1.ipcRenderer.on("position-changed", (n, r) => e(r));
    },
    onAuthStatusChanged: (e) => {
        electron_1.ipcRenderer.on("auth-status-changed", (n, r) => e(r));
    },
    onModeChanged: (e) => {
        electron_1.ipcRenderer.on("mode-changed", (n, r) => e(r));
    },
    onAudioData: (e) => {
        electron_1.ipcRenderer.on("audio-data", (n, r) => e(r));
    },
    onTranscriptUpdate: (e) => {
        electron_1.ipcRenderer.on("transcript-update", (n, r) => e(r));
    },
    onSessionTimerUpdate: (e) => {
        electron_1.ipcRenderer.on("session-timer-update", (n, r) => e(r));
    },
    onAIResponseChunk: (e) => {
        electron_1.ipcRenderer.on("ai-response-chunk", (n, r) => e(r));
    },
    onAIResponseError: (e) => {
        electron_1.ipcRenderer.on("ai-response-error", (n, r) => e(r));
    },
    onAIResponseContent: (e) => {
        electron_1.ipcRenderer.on("ai-response-content", (n, r) => e(r));
    },
    onTriggerAIAnswer: (e) => {
        electron_1.ipcRenderer.on("trigger-ai-answer", () => e());
    },
    onTriggerAnalyzeScreen: (e) => {
        electron_1.ipcRenderer.on("trigger-analyze-screen", () => e());
    },
    onClearAIContent: (e) => {
        electron_1.ipcRenderer.on("clear-ai-content", () => e());
    },
    onTriggerToggleMic: (e) => {
        electron_1.ipcRenderer.on("trigger-toggle-mic", () => e());
    },
    onTriggerNavigateAI: (e) => {
        electron_1.ipcRenderer.on("trigger-navigate-ai", (n, r) => e(r));
    },
    onScrollAIPanel: (e) => {
        electron_1.ipcRenderer.on("scroll-ai-panel", (n, r) => e(r));
    },
    onTriggerReAnswer: (e) => {
        electron_1.ipcRenderer.on("trigger-re-answer", () => e());
    },
    onTriggerAltSelect: (e) => {
        electron_1.ipcRenderer.on("trigger-alt-select", (n, r) => e(r));
    },
    onShowWhatsNew: (e) => {
        electron_1.ipcRenderer.on("show-whats-new", (n, r) => e(r));
    },
    getWhatsNew: () => electron_1.ipcRenderer.invoke("get-whats-new"),
    onUpdateOpacitySlider: (e) => {
        electron_1.ipcRenderer.on("update-opacity-slider", (n, r) => e(r));
    },
    resizeAIPanel: (e, n) =>
        electron_1.ipcRenderer.invoke("resize-ai-panel", e, n),
    sendAIPanelChatMessage: (e) =>
        electron_1.ipcRenderer.invoke("send-ai-panel-chat-message", e),
    sendChatStreamUpdate: (e) =>
        electron_1.ipcRenderer.invoke("send-chat-stream-update", e),
    notifyAIPanelChatComplete: () =>
        electron_1.ipcRenderer.invoke("notify-ai-panel-chat-complete"),
    onAIPanelChatMessage: (e) => {
        electron_1.ipcRenderer.on("ai-panel-chat-message", (n, r) => e(r));
    },
    onFocusChatInput: (e) => {
        electron_1.ipcRenderer.on("focus-chat-input", () => e());
    },
    onChatStreamUpdate: (e) => {
        electron_1.ipcRenderer.on("chat-stream-update", (n, r) => e(r));
    },
    onChatResponseComplete: (e) => {
        electron_1.ipcRenderer.on("chat-response-complete", () => e());
    },
    onChatModeChanged: (e) => {
        electron_1.ipcRenderer.on("chat-mode-changed", (n, r) => e(r));
    },
    onChatModeUpdate: (e) => {
        electron_1.ipcRenderer.on("chat-mode-update", (n, r) => e(r));
    },
    onChatModeSubmit: (e) => {
        electron_1.ipcRenderer.on("chat-mode-submit", (n, r) => e(r));
    },
    onChatModeSelectAll: (e) => {
        electron_1.ipcRenderer.on("chat-mode-select-all", () => e());
    },
    requestChatMode: () => electron_1.ipcRenderer.invoke("request-chat-mode"),
    exitChatMode: () => electron_1.ipcRenderer.invoke("exit-chat-mode"),
    startSystemAudioCapture: () =>
        electron_1.ipcRenderer.invoke("start-system-audio-capture"),
    stopSystemAudioCapture: () =>
        electron_1.ipcRenderer.invoke("stop-system-audio-capture"),
    onSystemAudioChunk: (e) => {
        electron_1.ipcRenderer.on("system-audio-chunk", (n, r) => e(r));
    },
    removeSystemAudioChunkListener: () => {
        electron_1.ipcRenderer.removeAllListeners("system-audio-chunk");
    },
    getPlatform: () => process.platform,
    onResizeUICard: (e) => {
        globalThis.addEventListener("message", (n) => {
            n.data &&
                "v3-resize-ui-card" === n.data.type &&
                e({ width: n.data.width, height: n.data.height });
        });
    },
    onCollapseStateChanged: (e) => {
        electron_1.ipcRenderer.on("collapse-state-changed", (n, r) => e(r));
    },
    onShowPositionOverlay: (e) => {
        electron_1.ipcRenderer.on("show-position-overlay", () => e());
    },
    onHidePositionOverlay: (e) => {
        electron_1.ipcRenderer.on("hide-position-overlay", () => e());
    },
    onAIPanelOpacityChanged: (e) => {
        electron_1.ipcRenderer.on("ai-panel-opacity-changed", (n, r) => e(r));
    },
    onToggleAIPanel: (e) => {
        electron_1.ipcRenderer.on("toggle-ai-panel", () => e());
    },
    rendererLog: (e, ...n) =>
        electron_1.ipcRenderer.invoke("renderer-log", e, ...n),
    getLogPath: () => electron_1.ipcRenderer.invoke("get-log-path"),
    onUpdateChecking: (e) => {
        electron_1.ipcRenderer.on("update-checking", () => e());
    },
    onUpdateAvailable: (e) => {
        electron_1.ipcRenderer.on("update-available", (n, r) => e(r));
    },
    onUpdateNotAvailable: (e) => {
        electron_1.ipcRenderer.on("update-not-available", () => e());
    },
    onUpdateDownloadProgress: (e) => {
        electron_1.ipcRenderer.on("update-download-progress", (n, r) => e(r));
    },
    onUpdateDownloaded: (e) => {
        electron_1.ipcRenderer.on("update-downloaded", (n, r) => e(r));
    },
    installUpdate: () => electron_1.ipcRenderer.invoke("install-update"),
    cancelUpdate: () => electron_1.ipcRenderer.invoke("cancel-update"),
    onUpdateForcePolicy: (e) => {
        electron_1.ipcRenderer.on("update-force-policy", (n, r) => e(r));
    },
});
