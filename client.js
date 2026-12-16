window.__ModuleLoader__.load({
  id: "@atlas-pad/dsh-plugin",
  factory: (require) => {
    const module = { exports: {} };
    const exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });

    const React = require("react");
    const h = React.createElement;

    const ATLAS_TAB_ID = "atlas";
    const DEFAULT_ATLAS_ORIGIN = "http://127.0.0.1:4317";
    const HOST_CLIENT_NAME = "DeepSeek Harness";

    function toMcpAppEmbedUrl(raw, defaultOrigin) {
      const base = (defaultOrigin || DEFAULT_ATLAS_ORIGIN).replace(/\/$/u, "");
      const trimmed = typeof raw === "string" ? raw.trim() : "";
      let parsed;
      try {
        parsed = new URL(trimmed || "/home", base);
      } catch {
        parsed = new URL("/home", base);
      }
      if (parsed.pathname === "/" || parsed.pathname === "") {
        parsed.pathname = "/home";
      }
      parsed.searchParams.set("embed", "mcp");
      parsed.searchParams.set("hostClient", HOST_CLIENT_NAME);
      return parsed.href;
    }

    function createBoardStore(initialOrigin) {
      let currentUrl = toMcpAppEmbedUrl("/home", initialOrigin);
      let fitSeq = 0;
      let online = false;
      const listeners = new Set();
      function emit(shouldFit) {
        if (shouldFit) fitSeq += 1;
        for (const listener of listeners) {
          try {
            listener(currentUrl, fitSeq, online);
          } catch {
            /* Ignore subscriber errors. */
          }
        }
      }
      return {
        getUrl() {
          return currentUrl;
        },
        isOnline() {
          return online;
        },
        setOnline(nextOnline) {
          const normalized = Boolean(nextOnline);
          if (normalized === online) return;
          online = normalized;
          emit(false);
        },
        setUrl(nextUrl, shouldFit = false) {
          const resolved = toMcpAppEmbedUrl(nextUrl, initialOrigin);
          const changed = resolved !== currentUrl;
          currentUrl = resolved;
          if (changed || shouldFit) emit(shouldFit);
        },
        subscribe(listener) {
          listeners.add(listener);
          return () => {
            listeners.delete(listener);
          };
        },
      };
    }

    function AtlasIcon() {
      return h(
        "svg",
        {
          width: 18,
          height: 18,
          viewBox: "0 0 128 128",
          fill: "none",
          "aria-hidden": "true",
        },
        h("rect", {
          width: 128,
          height: 128,
          rx: 28,
          fill: "#1f4d3a",
        }),
        h("path", {
          d: "M26 79C26 42 42 26 79 26",
          stroke: "#f8f8f5",
          strokeWidth: 15.5,
          strokeLinecap: "round",
        }),
        h("path", {
          d: "M102 49V85L85 102H49",
          stroke: "#c3d9cd",
          strokeWidth: 15.5,
          strokeLinecap: "square",
          strokeLinejoin: "miter",
        }),
        h("path", {
          d: "M64 47.5C73.1127 47.5 80.5 54.8873 80.5 64C80.5 73.1127 73.1127 80.5 64 80.5H51.5C49.2909 80.5 47.5 78.7091 47.5 76.5V64C47.5 54.8873 54.8873 47.5 64 47.5Z",
          fill: "#ffdc4a",
        }),
      );
    }

    function AtlasTabTitle() {
      return h("span", null, "AtlasPad");
    }

    function formatDiscussMessage(msg) {
      if (typeof msg.text === "string" && msg.text.trim()) {
        return msg.text.trim();
      }
      const parts = [];
      if (typeof msg.boardTitle === "string" && msg.boardTitle.trim()) {
        parts.push(`Board: ${msg.boardTitle.trim()}`);
      }
      if (typeof msg.commentId === "string" && msg.commentId.trim()) {
        parts.push(`Comment ID: ${msg.commentId.trim()}`);
      }
      if (typeof msg.content === "string" && msg.content.trim()) {
        parts.push(msg.content.trim());
      }
      return parts.join("\n");
    }

    function AtlasBoardBody(props) {
      const defaultOrigin =
        (props && typeof props.defaultOrigin === "string" && props.defaultOrigin) ||
        DEFAULT_ATLAS_ORIGIN;
      const store = props && props.boardStore;
      const sessionId = props && props.sessionId;
      const sendPrompt = props && props.sendPrompt;
      const frameRef = React.useRef(null);
      const loadFitTimerRef = React.useRef(null);
      const [url, setUrl] = React.useState(
        store ? store.getUrl() : toMcpAppEmbedUrl("/home", defaultOrigin),
      );
      const [status, setStatus] = React.useState("checking");
      const [retryTick, setRetryTick] = React.useState(0);

      React.useEffect(() => {
        if (typeof globalThis.fetch !== "function") {
          setStatus("online");
          return;
        }
        let cancelled = false;
        const controller =
          typeof globalThis.AbortController === "function"
            ? new globalThis.AbortController()
            : undefined;
        const timer = setTimeout(() => controller?.abort(), 3000);
        globalThis
          .fetch(defaultOrigin + "/api/local/active-board", {
            signal: controller?.signal,
          })
          .then((res) => {
            if (!cancelled) setStatus(res.ok ? "online" : "offline");
          })
          .catch(() => {
            if (!cancelled) setStatus("offline");
          })
          .finally(() => {
            clearTimeout(timer);
          });
        return () => {
          cancelled = true;
          clearTimeout(timer);
          controller?.abort();
        };
      }, [defaultOrigin, retryTick, url]);

      const postFitViewport = React.useCallback(() => {
        const frame = frameRef.current;
        if (!frame || !frame.contentWindow) return;
        try {
          frame.contentWindow.postMessage(
            { type: "atlas-mcp-fit-viewport" },
            "*",
          );
        } catch {
          /* Ignore cross-origin postMessage errors. */
        }
      }, []);

      React.useEffect(() => {
        if (!store) return;
        setUrl(store.getUrl());
        if (store.isOnline()) setStatus("online");
        let lastFitSeq = 0;
        let fitTimer;
        const unsubscribe = store.subscribe((next, fitSeq, isOnline) => {
          setUrl(next);
          if (isOnline) setStatus("online");
          if (fitSeq !== lastFitSeq) {
            lastFitSeq = fitSeq;
            clearTimeout(fitTimer);
            fitTimer = setTimeout(postFitViewport, 250);
          }
        });
        return () => {
          clearTimeout(fitTimer);
          clearTimeout(loadFitTimerRef.current);
          unsubscribe();
        };
      }, [store, postFitViewport]);

      const postHostInfo = React.useCallback(() => {
        const frame = frameRef.current;
        if (!frame || !frame.contentWindow) return;
        try {
          frame.contentWindow.postMessage(
            {
              type: "atlas-mcp-host-info",
              ready: true,
              name: HOST_CLIENT_NAME,
              supportsMessage: typeof sendPrompt === "function" && Boolean(sessionId),
            },
            "*",
          );
        } catch {
          /* Ignore cross-origin postMessage errors. */
        }
      }, [sendPrompt, sessionId]);

      React.useEffect(() => {
        if (typeof window === "undefined") return;
        const onMessage = async (event) => {
          const frame = frameRef.current;
          if (!frame || event.source !== frame.contentWindow) return;
          const msg = event.data;
          if (!msg || typeof msg !== "object") return;

          if (msg.type === "atlas-mcp-query-host-info") {
            postHostInfo();
            return;
          }

          if (
            msg.type === "atlas-mcp-open-link" &&
            typeof msg.url === "string" &&
            /^https?:\/\//i.test(msg.url.trim())
          ) {
            window.open(msg.url.trim(), "_blank", "noopener,noreferrer");
            return;
          }

          if (msg.type === "atlas-mcp-reload-board") {
            const target =
              typeof msg.atlasUrl === "string" && msg.atlasUrl.trim()
                ? msg.atlasUrl.trim()
                : "/home";
            if (store) {
              store.setUrl(target, true);
            } else {
              setUrl(toMcpAppEmbedUrl(target, defaultOrigin));
            }
            return;
          }

          if (
            msg.type === "atlas-mcp-send-message" ||
            msg.type === "atlas-mcp-discuss-comment"
          ) {
            const requestId =
              typeof msg.requestId === "string" ? msg.requestId : undefined;
            const text = formatDiscussMessage(msg);
            const reply = (ok, error) => {
              if (!requestId || !frame.contentWindow) return;
              try {
                frame.contentWindow.postMessage(
                  {
                    type: "atlas-mcp-send-message-result",
                    requestId,
                    ok,
                    ...(error ? { error } : {}),
                  },
                  "*",
                );
              } catch {
                /* Ignore reply errors. */
              }
            };

            if (!text) {
              reply(false, "Empty message");
              return;
            }
            if (typeof sendPrompt !== "function" || !sessionId) {
              reply(false, "DeepSeek Harness session bridge is unavailable");
              return;
            }
            try {
              await sendPrompt(sessionId, text);
              reply(true);
            } catch (err) {
              reply(false, err instanceof Error ? err.message : String(err));
            }
          }
        };

        window.addEventListener("message", onMessage);
        return () => {
          window.removeEventListener("message", onMessage);
        };
      }, [defaultOrigin, postHostInfo, sendPrompt, sessionId, store]);

      const rootStyle = {
        display: "flex",
        flexDirection: "column",
        height: "100%",
        minHeight: 0,
        flex: "1 1 auto",
        background: "var(--dsw-alias-bg-base, #ffffff)",
      };
      const iframeStyle = {
        flex: "1 1 auto",
        width: "100%",
        height: "100%",
        border: "0",
        background: "#ffffff",
      };

      if (status === "offline") {
        return h(
          "div",
          {
            style: {
              ...rootStyle,
              alignItems: "center",
              justifyContent: "center",
              padding: "24px",
              textAlign: "center",
              color: "var(--dsw-alias-label-primary, #111827)",
            },
          },
          h(
            "div",
            {
              style: {
                maxWidth: "320px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "12px",
              },
            },
            h(AtlasIcon, null),
            h(
              "div",
              { style: { fontSize: "15px", fontWeight: 600 } },
              "AtlasPad is not running locally",
            ),
            h(
              "div",
              {
                style: {
                  fontSize: "13px",
                  lineHeight: 1.5,
                  color: "var(--dsw-alias-label-secondary, #6b7280)",
                },
              },
              "Start your local AtlasPad service at " +
                defaultOrigin +
                " to open live whiteboards inside DeepSeek Harness.",
            ),
            h(
              "div",
              { style: { display: "flex", gap: "8px", marginTop: "4px" } },
              h(
                "button",
                {
                  type: "button",
                  onClick: () => {
                    setStatus("checking");
                    setRetryTick((n) => n + 1);
                  },
                  style: {
                    height: "32px",
                    padding: "0 14px",
                    borderRadius: "8px",
                    border: "0",
                    background: "#1f4d3a",
                    color: "#ffffff",
                    fontSize: "13px",
                    fontWeight: 500,
                    cursor: "pointer",
                  },
                },
                "Retry connection",
              ),
              h(
                "a",
                {
                  href: "https://atlaspad.ai",
                  target: "_blank",
                  rel: "noopener noreferrer",
                  style: {
                    height: "32px",
                    padding: "0 12px",
                    borderRadius: "8px",
                    border: "1px solid var(--dsw-alias-border-l3, #d1d5db)",
                    color: "inherit",
                    fontSize: "13px",
                    textDecoration: "none",
                    display: "inline-flex",
                    alignItems: "center",
                  },
                },
                "Get AtlasPad",
              ),
            ),
          ),
        );
      }

      return h(
        "div",
        { style: rootStyle },
        h("iframe", {
          ref: frameRef,
          src: url,
          title: "AtlasPad MCP App",
          style: iframeStyle,
          allow: "clipboard-read; clipboard-write",
          onLoad: () => {
            postHostInfo();
            clearTimeout(loadFitTimerRef.current);
            loadFitTimerRef.current = setTimeout(postFitViewport, 250);
          },
        }),
      );
    }

    const inject = ["slots", "sidebarRight", "sidebarRightTabs"];

    function apply(ctx, config = {}) {
      const defaultOrigin =
        typeof config.atlasUrl === "string" && config.atlasUrl.trim()
          ? config.atlasUrl.trim().replace(/\/$/u, "")
          : DEFAULT_ATLAS_ORIGIN;
      const boardStore = createBoardStore(defaultOrigin);

      let promptFn = undefined;
      ctx.inject(["remote.sessionController"], (scope) => {
        const controller = scope.remote?.sessionController;
        if (controller && typeof controller.prompt === "function") {
          promptFn = async (sessionId, text) => {
            await controller.prompt({
              requestId:
                "atlas-" +
                Date.now().toString(36) +
                "-" +
                Math.random().toString(36).slice(2, 8),
              sessionId,
              mode: "queue",
              content: [{ type: "text", text }],
            });
          };
        }
        scope.effect(() => () => {
          promptFn = undefined;
        });
      });

      const sendPrompt = (sessionId, text) => {
        if (!promptFn) {
          return Promise.reject(new Error("Session controller is not ready"));
        }
        return promptFn(sessionId, text);
      };

      function openAtlasSidebar() {
        try {
          const target = ctx.sidebarRight?.commandTarget?.(null);
          if (target !== void 0) {
            ctx.sidebarRight.openTabFromTarget(ATLAS_TAB_ID, target);
            return;
          }
          ctx.sidebarRight?.openTab?.(ATLAS_TAB_ID);
        } catch {
          /* Ignore if no active session is mounted yet. */
        }
      }

      // Subscribe to local Atlas MCP board-open events so board_create and
      // atlas_open_board automatically open and navigate the MCP App panel.
      ctx.effect(() => {
        if (typeof globalThis.EventSource !== "function") return;
        const source = new globalThis.EventSource(
          defaultOrigin + "/api/local/host-events",
        );
        const onOpen = () => {
          boardStore.setOnline(true);
        };
        const onSnapshot = (event) => {
          boardStore.setOnline(true);
          try {
            const data = JSON.parse(event.data);
            if (data && typeof data.url === "string" && data.url) {
              boardStore.setUrl(data.url);
            }
          } catch {
            /* Ignore malformed snapshot. */
          }
        };
        const onBoardOpen = (event) => {
          boardStore.setOnline(true);
          try {
            const data = JSON.parse(event.data);
            if (data && typeof data.url === "string" && data.url) {
              boardStore.setUrl(data.url, data.fit !== false);
              openAtlasSidebar();
            }
          } catch {
            /* Ignore malformed board-open event. */
          }
        };
        source.addEventListener("open", onOpen);
        source.addEventListener("snapshot", onSnapshot);
        source.addEventListener("board-open", onBoardOpen);
        return () => {
          source.removeEventListener("open", onOpen);
          source.removeEventListener("snapshot", onSnapshot);
          source.removeEventListener("board-open", onBoardOpen);
          source.close();
        };
      }, "atlas: local board-open events");

      ctx.inject(["shortcuts"], (scope) => {
        scope.effect(
          () =>
            scope.shortcuts.register({
              id: "atlas.open",
              label: () => "AtlasPad",
              aliases: ["atlaspad", "atlas", "whiteboard", "board"],
              defaults: {},
              regions: ["page", "editable", "terminal"],
              modals: [],
              resolve: ({ target }) => {
                const resolved = ctx.sidebarRight.commandTarget(target);
                if (resolved === void 0) {
                  return {
                    status: "blocked",
                    reason: "Open a session first to show AtlasPad",
                  };
                }
                return {
                  status: "handled",
                  run: () => {
                    ctx.sidebarRight.openTabFromTarget(ATLAS_TAB_ID, resolved);
                  },
                };
              },
            }),
          "atlas: open command",
        );
      });

      ctx.effect(
        () =>
          ctx.sidebarRightTabs.register({
            id: ATLAS_TAB_ID,
            kind: ATLAS_TAB_ID,
            multiple: false,
            title: () => "AtlasPad",
            guide: [
              {
                id: "open",
                commandId: "atlas.open",
                order: 35,
                title: () => "AtlasPad",
                description: () => "Interactive AtlasPad MCP App",
                icon: AtlasIcon,
              },
            ],
          }),
        "atlas: sidebar tab type",
      );

      ctx.effect(
        () =>
          ctx.slots.inject("sidebar.right.pane.tab", () =>
            ctx.slots.register(
              {
                name: "sidebar.right.pane.tab",
                key: ATLAS_TAB_ID,
                inject: (sessionId) => ({
                  defaultOrigin,
                  boardStore,
                  sessionId,
                  sendPrompt,
                }),
              },
              AtlasBoardBody,
            ),
          ),
        "atlas: sidebar tab body",
      );

      ctx.effect(
        () =>
          ctx.slots.inject("sidebar.right.pane.tab.title", () =>
            ctx.slots.register(
              {
                name: "sidebar.right.pane.tab.title",
                key: ATLAS_TAB_ID,
              },
              AtlasTabTitle,
            ),
          ),
        "atlas: sidebar tab title",
      );
    }

    exports.apply = apply;
    exports.inject = inject;
    exports.toMcpAppEmbedUrl = toMcpAppEmbedUrl;
    return module.exports;
  },
});
