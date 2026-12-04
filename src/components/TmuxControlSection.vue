<script setup>
import { ref, computed } from "vue";

const SESSIONS = [
  {
    id: "claude",
    win: "0:claude",
    agent: "claude",
    path: "~/contract-a",
    branch: "feat/invoice-sync",
    host: "homelab",
    status: "running",
    lines: [
      { kind: "ok", text: "✓ Added UUIDv7 idempotency check in invoice.rs" },
      { kind: "ok", text: "✓ 4 billing tests passed (0.42s)" },
      { kind: "dim", text: "Waiting for next prompt — also live in MetroDeck UI" },
    ],
  },
  {
    id: "codex",
    win: "1:codex",
    agent: "codex",
    path: "~/homelab-ops",
    branch: "main",
    host: "pve-01",
    status: "idle",
    lines: [
      { kind: "ok", text: "✓ Verified Firecracker template vm-104" },
      { kind: "ok", text: "✓ NetBird peer ACL rules up to date" },
      { kind: "dim", text: "Idle — ready for direct CLI input" },
    ],
  },
  {
    id: "antigravity",
    win: "2:agy",
    agent: "antigravity",
    path: "~/side-saas",
    branch: "feat/mobile-offline",
    host: "render-vm",
    status: "running",
    lines: [
      { kind: "ok", text: "✓ Replayed 3 queued SQLite WAL mutations" },
      { kind: "ok", text: "✓ Outbox flushed with 0 duplicate commits" },
      { kind: "dim", text: "Synced with desktop & mobile app" },
    ],
  },
];

const activeSessionId = ref("claude");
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

        <!-- Right Column: Clean, Spacious tmux Terminal Preview -->
        <div class="tmux-term" role="region" aria-label="Interactive tmux session preview">
          <div class="tmux-term-head">
            <div class="tmux-term-title mono">
              <span class="tmux-dots" aria-hidden="true"><i></i><i></i><i></i></span>
              <span>{{ activeSession.host }} &mdash; tmux</span>
            </div>

            <div class="tmux-term-actions mono">
              <button type="button" class="tmux-cmd-btn" @click="toggleAttach">
                {{ isAttached ? "Detach" : "Attach" }}
              </button>
              <button
                type="button"
                class="tmux-cmd-btn tmux-cmd-btn--copy"
                :title="`Copy ${attachCmd}`"
                @click="copyAttachCmd"
              >
                {{ copiedCmd ? "Copied" : "Copy" }}
              </button>
            </div>
          </div>

          <!-- Attached View: Clean single-pane output -->
          <div v-if="isAttached" class="tmux-screen mono">
            <div class="tmux-cmd-line">
              <span class="tmux-ps1">$</span> {{ attachCmd }}
            </div>

            <div class="tmux-session-meta">
              <strong>{{ activeSession.agent }}</strong>
              <span>{{ activeSession.path }}</span>
              <span class="tmux-branch">{{ activeSession.branch }}</span>
            </div>

            <div class="tmux-output-lines">
              <div
                v-for="(line, idx) in activeSession.lines"
                :key="idx"
                class="tmux-line"
                :class="`tmux-line--${line.kind}`"
              >
                {{ line.text }}
              </div>
            </div>

            <div class="tmux-prompt-line">
              <span class="tmux-ps1">❯</span>
              <span class="tmux-cursor" aria-hidden="true"></span>
            </div>
          </div>

          <!-- Detached View: Clean tmux ls list -->
          <div v-else class="tmux-screen tmux-screen--ls mono">
            <div class="tmux-cmd-line"><span class="tmux-ps1">$</span> tmux ls</div>

            <div class="tmux-ls-list">
              <button
                v-for="s in SESSIONS"
                :key="s.id"
                type="button"
                class="tmux-ls-row"
                :class="{ 'is-selected': activeSessionId === s.id }"
                @click="selectSession(s.id)"
              >
                <span class="tmux-ls-name">{{ s.id }}</span>
                <span class="tmux-ls-meta">{{ s.status }} &middot; {{ s.host }}</span>
                <span class="tmux-ls-cta">attach →</span>
              </button>
            </div>

            <div class="tmux-prompt-line">
              <span class="tmux-ps1">$</span> {{ attachCmd }}<span class="tmux-cursor" aria-hidden="true"></span>
            </div>
          </div>

          <!-- Iconic tmux Green Status Bar (clickable window switcher) -->
          <div class="tmux-statusbar mono" role="tablist" aria-label="Switch tmux window">
            <div class="tmux-sb-left">
              <span class="tmux-sb-session">[metrodeck]</span>
              <button
                v-for="s in SESSIONS"
                :key="s.id"
                type="button"
                role="tab"
                class="tmux-sb-win"
                :class="{ 'is-active': activeSessionId === s.id }"
                :aria-selected="activeSessionId === s.id"
                @click="selectSession(s.id)"
              >
                {{ s.win }}{{ activeSessionId === s.id ? "*" : "" }}
              </button>
            </div>
            <div class="tmux-sb-right">
              <span>{{ activeSession.host }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
