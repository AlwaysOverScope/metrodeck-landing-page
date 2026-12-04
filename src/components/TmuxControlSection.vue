<script setup>
import { ref, computed } from "vue";

const SESSIONS = [
  {
    id: "sb-41-claude",
    win: "0:claude*",
    agent: "Claude Code",
    project: "Contract A",
    branch: "feat/invoice-sync",
    host: "homelab",
    status: "running",
    lines: [
      { kind: "dim", text: "╭─ claude-code · /workspace/contract-a (feat/invoice-sync)" },
      { kind: "out", text: "│ Running cargo test -p billing -- invoice::idempotency" },
      { kind: "ok", text: "│ test invoice::tests::uuidv7_blocks_duplicate_send ... ok" },
      { kind: "ok", text: "│ test result: ok. 4 passed; 0 failed; finished in 0.42s" },
      { kind: "prompt", text: "❯ " },
    ],
    shellLine: "git diff --stat crates/billing/src/invoice.rs",
    shellOut: " crates/billing/src/invoice.rs | 28 +++++++++++++++++++++++++---",
  },
  {
    id: "sb-42-codex",
    win: "1:codex*",
    agent: "Codex CLI",
    project: "Homelab Ops",
    branch: "main",
    host: "pve-01",
    status: "idle",
    lines: [
      { kind: "dim", text: "╭─ codex · /workspace/homelab-ops (main)" },
      { kind: "out", text: "│ Verified Firecracker template vm-104 & NetBird peer ACLs." },
      { kind: "ok", text: "│ Ready for next instruction (waiting on stdin)." },
      { kind: "prompt", text: "❯ " },
    ],
    shellLine: "qm status 104",
    shellOut: "status: running (lock-ai sandbox · 0 outbound routes)",
  },
  {
    id: "sb-43-agy",
    win: "2:agy*",
    agent: "Antigravity",
    project: "Side SaaS",
    branch: "feat/mobile-offline",
    host: "render-vm",
    status: "running",
    lines: [
      { kind: "dim", text: "╭─ antigravity · /workspace/side-saas (feat/mobile-offline)" },
      { kind: "out", text: "│ Replaying 3 queued SQLite WAL mutations after LTE reconnect" },
      { kind: "ok", text: "│ Outbox flushed cleanly · 0 duplicate commits." },
      { kind: "prompt", text: "❯ " },
    ],
    shellLine: "sqlite3 outbox.db 'select count(*) from pending_ops;'",
    shellOut: "0",
  },
];

const activeSessionId = ref("sb-41-claude");
const isAttached = ref(true);
const copiedCmd = ref(false);

const activeSession = computed(
  () => SESSIONS.find((s) => s.id === activeSessionId.value) || SESSIONS[0]
);

const attachCmd = computed(() => `tmux attach -t ${activeSession.value.id}`);

function selectSession(id) {
  activeSessionId.value = id;
  isAttached.value = true;
}

function toggleAttach() {
  isAttached.value = !isAttached.value;
}

function copyAttachCmd() {
  if (typeof navigator !== "undefined" && navigator.clipboard) {
    navigator.clipboard.writeText(attachCmd.value).catch(() => {});
  }
  copiedCmd.value = true;
  setTimeout(() => {
    copiedCmd.value = false;
  }, 1500);
}
</script>

<template>
  <section id="tmux" class="section">
    <div class="container">
      <div class="section-head">
        <h2>Built on tmux. Drop into the CLI any time.</h2>
      </div>

      <div class="tmux-grid">
        <!-- Left Column: Why tmux matters -->
        <div class="tmux-copy-col">
          <div class="tmux-badge-row mono">
            <span class="tmux-eyebrow-pill">
              <i></i>
              POWERED BY TMUX
            </span>
            <span class="tmux-eyebrow-sub">Zero GUI lock-in</span>
          </div>

          <p class="tmux-lead">
            MetroDeck doesn&rsquo;t trap your agents inside a proprietary wrapper. Every agent runs in a real, detached
            <code class="tmux-code mono">tmux</code> session &mdash; use the UI when you want visual clarity, or attach
            straight from your terminal for direct CLI control.
          </p>

          <div class="tmux-points">
            <div class="tmux-point">
              <span class="tmux-point-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="4 17 10 11 4 5" />
                  <line x1="12" y1="19" x2="20" y2="19" />
                </svg>
              </span>
              <div>
                <strong>Instant direct CLI takeover</strong>
                <p>Run <code class="tmux-code mono">tmux attach</code> locally or over SSH to type straight into any agent or open a split pane alongside it.</p>
              </div>
            </div>

            <div class="tmux-point">
              <span class="tmux-point-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                  <path d="M3 3v5h5" />
                  <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
                  <path d="M16 16h5v5" />
                </svg>
              </span>
              <div>
                <strong>Sessions outlive everything</strong>
                <p>Close the desktop app, restart the daemon, or lose Wi-Fi on the train &mdash; your detached tmux sessions keep running untouched.</p>
              </div>
            </div>

            <div class="tmux-point">
              <span class="tmux-point-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="4" width="18" height="16" rx="2" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="12" y1="12" x2="12" y2="20" />
                </svg>
              </span>
              <div>
                <strong>UI and CLI stay in sync</strong>
                <p>Steer from your phone or desktop UI, then drop into raw terminal keybindings whenever you want hands-on debugging.</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Column: Interactive tmux Terminal Window -->
        <div class="tmux-term" role="region" aria-label="Interactive tmux session preview">
          <div class="tmux-term-head">
            <div class="tmux-term-title mono">
              <span class="tmux-dots" aria-hidden="true"><i></i><i></i><i></i></span>
              <span>{{ activeSession.host }} &mdash; {{ isAttached ? activeSession.id : "tmux ls" }}</span>
            </div>

            <div class="tmux-term-actions mono">
              <button
                type="button"
                class="tmux-cmd-btn"
                @click="toggleAttach"
              >
                {{ isAttached ? "Detach (⌃B D)" : "Attach" }}
              </button>
              <button
                type="button"
                class="tmux-cmd-btn tmux-cmd-btn--copy"
                :title="`Copy ${attachCmd}`"
                @click="copyAttachCmd"
              >
                {{ copiedCmd ? "Copied" : "Copy cmd" }}
              </button>
            </div>
          </div>

          <!-- Session Picker Pills -->
          <div class="tmux-session-strip mono" role="tablist" aria-label="Switch tmux session">
            <button
              v-for="s in SESSIONS"
              :key="s.id"
              type="button"
              role="tab"
              class="tmux-session-pill"
              :class="{ 'is-active': activeSessionId === s.id }"
              :aria-selected="activeSessionId === s.id"
              @click="selectSession(s.id)"
            >
              <i :class="s.status === 'running' ? 'is-live' : ''"></i>
              <span>{{ s.id }}</span>
            </button>
          </div>

          <!-- Attached View: Split Pane (Agent Pane + Raw Shell Pane) -->
          <div v-if="isAttached" class="tmux-panes mono">
            <div class="tmux-pane tmux-pane--agent">
              <div class="tmux-pane-label">
                <span>pane 0 · {{ activeSession.agent }}</span>
                <span class="tmux-sync-tag">mirrored in MetroDeck UI</span>
              </div>
              <div
                v-for="(line, idx) in activeSession.lines"
                :key="idx"
                class="tmux-line"
                :class="`tmux-line--${line.kind}`"
              >
                <span>{{ line.text }}</span>
                <span v-if="line.kind === 'prompt'" class="tmux-cursor" aria-hidden="true"></span>
              </div>
            </div>

            <div class="tmux-pane-divider" aria-hidden="true"></div>

            <div class="tmux-pane tmux-pane--shell">
              <div class="tmux-pane-label">
                <span>pane 1 · direct shell</span>
                <span>{{ activeSession.branch }}</span>
              </div>
              <div class="tmux-line tmux-line--cmd">
                <span class="tmux-ps1">$</span> {{ activeSession.shellLine }}
              </div>
              <div class="tmux-line tmux-line--out">{{ activeSession.shellOut }}</div>
            </div>
          </div>

          <!-- Detached View: tmux ls output -->
          <div v-else class="tmux-panes tmux-panes--ls mono">
            <div class="tmux-line tmux-line--cmd"><span class="tmux-ps1">$</span> tmux ls</div>
            <button
              v-for="s in SESSIONS"
              :key="s.id"
              type="button"
              class="tmux-ls-row"
              :class="{ 'is-selected': activeSessionId === s.id }"
              @click="selectSession(s.id)"
            >
              <span class="tmux-ls-name">{{ s.id }}:</span>
              <span class="tmux-ls-meta">2 panes (running · {{ s.project }})</span>
              <span class="tmux-ls-cta">attach →</span>
            </button>
            <div class="tmux-line tmux-line--cmd tmux-ls-cmd">
              <span class="tmux-ps1">$</span> {{ attachCmd }}<span class="tmux-cursor" aria-hidden="true"></span>
            </div>
          </div>

          <!-- Iconic tmux Status Bar -->
          <div class="tmux-statusbar mono">
            <div class="tmux-sb-left">
              <span class="tmux-sb-session">[{{ activeSession.id }}]</span>
              <span class="tmux-sb-win is-active">{{ activeSession.win }}</span>
              <span class="tmux-sb-win">1:shell-</span>
            </div>
            <div class="tmux-sb-right">
              <span>"{{ activeSession.host }}"</span>
              <span>{{ isAttached ? "attached" : "detached" }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
