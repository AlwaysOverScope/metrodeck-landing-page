<script setup>
import { ref, computed } from "vue";

const PROJECTS = ref([
  {
    id: "contract-a",
    name: "Contract A",
    branch: "feat/invoice-sync",
    color: "#8B7DFF",
    file: "Scratchpad.md",
    note: `# Contract A — Q4 Sync Spec\n\n- Guard invoice.send with UUIDv7 idempotency ledger\n- Keep Stripe keys strictly in Bitwarden on host\n- Pause for 1-tap phone approval before sending $4,250`,
  },
  {
    id: "homelab-ops",
    name: "Homelab Ops",
    branch: "main",
    color: "#E57000",
    file: "Runbook.md",
    note: `# Proxmox Cluster Runbook\n\n- Clone dev-vm-104 from Ubuntu Firecracker template\n- Monitor NUT UPS battery threshold (shutdown at 20%)\n- Route remote nodes over NetBird mesh only`,
  },
  {
    id: "side-saas",
    name: "Side SaaS",
    branch: "feat/mobile-offline",
    color: "#34D399",
    file: "Scratchpad.md",
    note: `# Weekend Launch Checklist\n\n- Verify SQLite WAL outbox flush on choppy LTE\n- Run cargo test --workspace before tagging v0.2.0\n- Ship Windows installer first, queue macOS/Linux next`,
  },
]);

const activeProjectId = ref("contract-a");
const notepadMode = ref("edit"); // edit | preview

const activeProject = computed(
  () => PROJECTS.value.find((p) => p.id === activeProjectId.value) || PROJECTS.value[0]
);

const previewBlocks = computed(() => {
  const lines = (activeProject.value.note || "").split("\n");
  return lines.filter((l) => l.trim().length > 0).map((line) => {
    if (line.startsWith("# ")) return { kind: "h", text: line.slice(2) };
    if (line.startsWith("- ")) return { kind: "li", text: line.slice(2) };
    return { kind: "p", text: line };
  });
});
</script>

<template>
  <section id="workspace-tools" class="section">
    <div class="container">
      <div class="section-head">
        <h2>Organize every project. Keep your tools close.</h2>
      </div>

      <div class="wt-grid">
        <!-- Left Column: Multi-Project Tabs + Workspace Capabilities -->
        <div class="wt-left">
          <div class="wt-tabs-block">
            <div class="stack-tower-label mono">PROJECTS</div>
            <div class="wt-project-tabs" role="tablist" aria-label="Switch demo project">
              <button
                v-for="proj in PROJECTS"
                :key="proj.id"
                type="button"
                role="tab"
                class="wt-project-tab"
                :class="{ 'is-active': activeProjectId === proj.id }"
                :aria-selected="activeProjectId === proj.id"
                @click="activeProjectId = proj.id"
              >
                <span class="wt-tab-dot" :style="{ background: proj.color }" aria-hidden="true"></span>
                <span>{{ proj.name }}</span>
              </button>
            </div>
          </div>

          <div class="wt-features">
            <div class="wt-feature-row">
              <span class="wt-feature-icon wt-feature-icon--tabs" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="4" width="18" height="16" rx="2" />
                  <path d="M3 10h18M9 4v6" />
                </svg>
              </span>
              <div>
                <strong>Pinned project workspaces</strong>
                <p>Keep every client repo, homelab stack, and side project in its own isolated tab, branch, and agent pool.</p>
              </div>
            </div>

            <div class="wt-feature-row">
              <span class="wt-feature-icon wt-feature-icon--note" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="8" y1="13" x2="16" y2="13" />
                  <line x1="8" y1="17" x2="13" y2="17" />
                </svg>
              </span>
              <div>
                <strong>Built-in Spec Notepad</strong>
                <p>A per-project markdown scratchpad right next to your agents so specs, checklists, and runbooks stay in sync.</p>
              </div>
            </div>

            <div class="wt-feature-row">
              <span class="wt-feature-icon wt-feature-icon--sdk" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76Z" />
                </svg>
              </span>
              <div>
                <strong>Drop-in custom tools</strong>
                <p>Register your own host scripts, APIs, or CLIs via simple manifests &mdash; gated by the same approval engine.</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Column: Live Interactive Spec Notepad Drawer -->
        <div class="wt-notepad" role="region" aria-label="Interactive Spec Notepad preview">
          <div class="wt-notepad-head">
            <div class="wt-notepad-meta">
              <span class="wt-notepad-eyebrow mono">SPEC NOTEPAD</span>
              <span class="wt-notepad-file mono">
                <i :style="{ background: activeProject.color }"></i>
                {{ activeProject.name }} / {{ activeProject.file }}
              </span>
            </div>

            <div class="wt-mode-toggle mono">
              <button
                type="button"
                class="wt-mode-btn"
                :class="{ 'is-active': notepadMode === 'edit' }"
                @click="notepadMode = 'edit'"
              >
                Edit
              </button>
              <button
                type="button"
                class="wt-mode-btn"
                :class="{ 'is-active': notepadMode === 'preview' }"
                @click="notepadMode = 'preview'"
              >
                Preview
              </button>
            </div>
          </div>

          <textarea
            v-if="notepadMode === 'edit'"
            v-model="activeProject.note"
            class="wt-notepad-editor mono"
            aria-label="Project Spec Notepad editor"
            spellcheck="false"
          ></textarea>

          <div v-else class="wt-notepad-preview">
            <template v-for="(block, idx) in previewBlocks" :key="idx">
              <h4 v-if="block.kind === 'h'">{{ block.text }}</h4>
              <div v-else-if="block.kind === 'li'" class="wt-preview-li">
                <span class="wt-check" aria-hidden="true"></span>
                <span>{{ block.text }}</span>
              </div>
              <p v-else>{{ block.text }}</p>
            </template>
          </div>

          <div class="wt-notepad-foot mono">
            <span>{{ activeProject.branch }}</span>
            <span>Shared with project agents</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
