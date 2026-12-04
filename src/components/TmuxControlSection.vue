<script setup>
import { ref } from "vue";

const viewMode = ref("cli"); // "cli" | "chat"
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
            <code class="tmux-code mono">tmux</code> session &mdash; toggle between clean chat and the raw CLI whenever
            you want direct control.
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
                <p>Flip from Chat to the live <code class="tmux-code mono">tmux</code> pane inside the app, or run <code class="tmux-code mono">tmux attach</code> over SSH.</p>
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
                <strong>Same session, both views</strong>
                <p>Steer from your phone or desktop Chat UI, then drop straight into Claude Code&rsquo;s native terminal without missing a beat.</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Column: Interactive Chat <-> Claude Code ASCII Terminal Toggle -->
        <div
          class="tmux-term"
          :class="{ 'is-chat-mode': viewMode === 'chat' }"
          role="region"
          aria-label="Toggle between Chat UI and Claude Code tmux terminal"
        >
          <div class="tmux-term-head">
            <div class="tmux-term-title mono">
              <span class="tmux-claude-dot" aria-hidden="true"></span>
              <span>Claude Code</span>
              <span class="tmux-term-sub">~/contract-a</span>
            </div>

            <div class="tmux-mode-toggle mono" role="tablist" aria-label="Switch session view">
              <button
                type="button"
                role="tab"
                id="tmux-mode-chat"
                class="tmux-mode-btn"
                :class="{ 'is-active': viewMode === 'chat' }"
                :aria-selected="viewMode === 'chat'"
                @click="viewMode = 'chat'"
              >
                Chat
              </button>
              <button
                type="button"
                role="tab"
                id="tmux-mode-cli"
                class="tmux-mode-btn"
                :class="{ 'is-active': viewMode === 'cli' }"
                :aria-selected="viewMode === 'cli'"
                @click="viewMode = 'cli'"
              >
                tmux CLI
              </button>
            </div>
          </div>

          <Transition name="tmux-view" mode="out-in">
            <!-- View A: MetroDeck Clean Chat UI -->
            <div v-if="viewMode === 'chat'" key="chat" class="tmux-chat-view">
              <div class="tmux-chat-messages">
                <div class="tmux-chat-user">
                  Guard invoice.send against duplicate retries on dropped connections.
                </div>

                <div class="tmux-chat-agent">
                  <div class="tmux-chat-worklog mono">
                    <span class="tmux-worklog-dot" aria-hidden="true"></span>
                    <span>Worked &middot; 2 tool calls</span>
                    <span class="tmux-worklog-meta">invoice.rs &middot; cargo test</span>
                  </div>
                  <p>
                    Added a UUIDv7 SQLite ledger check in <code class="tmux-inline-path mono">crates/billing/src/invoice.rs</code>
                    so retried approvals never double-execute. All 4 billing tests pass.
                  </p>
                </div>
              </div>

              <div class="tmux-chat-composer">
                <span class="tmux-chat-placeholder">Message Claude Code…</span>
                <span class="tmux-chat-sync mono">Synced with tmux 0:claude</span>
              </div>
            </div>

            <!-- View B: Authentic ASCII-Drawn Claude Code Terminal in tmux -->
            <div v-else key="cli" class="tmux-ascii-view mono">
              <div class="cc-banner">
                <pre class="cc-mascot" aria-hidden="true"> ▐▛███▜▌
▝▜█████▛▘
  ▘▘ ▝▝</pre>
                <div class="cc-banner-meta">
                  <div class="cc-banner-title">Claude Code <span>v2.1</span></div>
                  <div class="cc-banner-sub">Sonnet 4 &middot; ~/contract-a (feat/invoice-sync)</div>
                </div>
              </div>

              <div class="cc-user-line">
                <span class="cc-gt">&gt;</span> Guard invoice.send against duplicate retries on dropped connections.
              </div>

              <div class="cc-tool-block">
                <div class="cc-tool-row">
                  <span class="cc-bullet">●</span>
                  <strong>Update</strong>(crates/billing/src/invoice.rs)
                </div>
                <div class="cc-tree">⎿  Added UUIDv7 ledger guard (+14 -2)</div>

                <div class="cc-tool-row">
                  <span class="cc-bullet">●</span>
                  <strong>Bash</strong>(cargo test -p billing)
                </div>
                <div class="cc-tree cc-tree--ok">⎿  ok &middot; 4 passed; 0 failed (0.42s)</div>
              </div>

              <div class="cc-reply">
                <span class="cc-bullet cc-bullet--reply">●</span>
                <span>Added a UUIDv7 SQLite ledger check in invoice.rs &mdash; all 4 billing tests pass.</span>
              </div>

              <div class="cc-prompt-box">
                <span class="cc-prompt-chevron">❯</span>
                <span class="tmux-cursor" aria-hidden="true"></span>
                <span class="cc-prompt-hint">? for shortcuts</span>
              </div>
            </div>
          </Transition>

          <!-- Iconic tmux green status bar (visible in CLI mode; subtle footer in Chat mode) -->
          <div class="tmux-statusbar mono" :class="{ 'is-chat-foot': viewMode === 'chat' }">
            <div class="tmux-sb-left">
              <template v-if="viewMode === 'cli'">
                <span class="tmux-sb-session">[metrodeck]</span>
                <span class="tmux-sb-win is-active">0:claude*</span>
                <span class="tmux-sb-win">1:shell-</span>
              </template>
              <template v-else>
                <span>Backing session: tmux attach -t claude</span>
              </template>
            </div>
            <div class="tmux-sb-right">
              <span>homelab</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
