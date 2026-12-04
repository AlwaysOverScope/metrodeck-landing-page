<script setup>
import { ref, computed, nextTick } from "vue";

const MACHINES = [
  {
    id: "homelab",
    name: "homelab",
    tag: "Proxmox",
    accent: "#E57000",
    user: "sorrer",
    host: "homelab",
    cwd: "~",
    quickCmds: ["uptime", "qm list", "docker ps", "df -h"],
    initialLines: [
      { kind: "cmd", prompt: "sorrer@homelab:~$", text: "qm list" },
      { kind: "out", text: "VMID  NAME         STATUS    MEM" },
      { kind: "ok", text: " 101  agent-sb-41  running   8G" },
      { kind: "ok", text: " 102  agent-sb-42  running   8G" },
      { kind: "out", text: " 103  postgres     running   4G" },
      { kind: "cmd", prompt: "sorrer@homelab:~$", text: "uptime -p" },
      { kind: "out", text: "up 47 days, 6 hours · load 0.42" },
    ],
  },
  {
    id: "render-farm",
    name: "render-farm",
    tag: "Cloud VM",
    accent: "#58B4FF",
    user: "deploy",
    host: "render-farm",
    cwd: "/srv/app",
    quickCmds: ["uptime", "docker ps", "df -h", "uname -a"],
    initialLines: [
      { kind: "cmd", prompt: "deploy@render-farm:/srv/app$", text: "docker ps --format 'table {{.Names}}\\t{{.Status}}'" },
      { kind: "out", text: "NAMES              STATUS" },
      { kind: "ok", text: "billing-api        Up 14 days (healthy)" },
      { kind: "ok", text: "worker-queue       Up 14 days (healthy)" },
      { kind: "ok", text: "caddy-edge         Up 32 days (healthy)" },
      { kind: "cmd", prompt: "deploy@render-farm:/srv/app$", text: "free -h | awk '/Mem:/ {print $3 \" / \" $2}'" },
      { kind: "out", text: "6.4Gi / 32Gi used · NetBird VPN active" },
    ],
  },
  {
    id: "workstation",
    name: "workstation",
    tag: "Local",
    accent: "#34D399",
    user: "sorrer",
    host: "workstation",
    cwd: "~/contract-a",
    quickCmds: ["git status", "uptime", "df -h", "uname -a"],
    initialLines: [
      { kind: "cmd", prompt: "sorrer@workstation:~/contract-a$", text: "git status -sb" },
      { kind: "ok", text: "## feat/invoice-sync...origin/feat/invoice-sync" },
      { kind: "out", text: " M crates/billing/src/invoice.rs" },
      { kind: "out", text: " M ui/src/views/BillingView.vue" },
      { kind: "cmd", prompt: "sorrer@workstation:~/contract-a$", text: "cargo test -p billing --quiet" },
      { kind: "ok", text: "test result: ok. 42 passed; 0 failed; finished in 0.41s" },
    ],
  },
];

const activeMachineId = ref("homelab");
const cmdInput = ref("");
const termBodyRef = ref(null);
const termInputRef = ref(null);

const historyByMachine = ref(
  Object.fromEntries(MACHINES.map((m) => [m.id, m.initialLines.map((l) => ({ ...l }))]))
);

const activeMachine = computed(
  () => MACHINES.find((m) => m.id === activeMachineId.value) || MACHINES[0]
);

const activeLines = computed(() => historyByMachine.value[activeMachine.value.id] || []);

const promptPrefix = computed(
  () => `${activeMachine.value.user}@${activeMachine.value.host}:${activeMachine.value.cwd}$`
);

function selectMachine(id) {
  activeMachineId.value = id;
  cmdInput.value = "";
}

async function scrollTermBottom() {
  await nextTick();
  const el = termBodyRef.value;
  if (el) el.scrollTop = el.scrollHeight;
}

function evalCommand(machine, raw) {
  const cmd = raw.trim();
  const low = cmd.toLowerCase();

  if (low === "clear") return "CLEAR";
  if (low === "help") {
    return [
      { kind: "out", text: "Available demo commands: uptime, df -h, docker ps, qm list, git status, uname -a, whoami, clear" },
    ];
  }
  if (low === "whoami") {
    return [{ kind: "out", text: machine.user }];
  }
  if (low === "hostname") {
    return [{ kind: "out", text: machine.host }];
  }
  if (low.startsWith("uptime")) {
    const map = {
      homelab: "up 47 days, 6 hours, 19 minutes · load average: 0.42, 0.38, 0.31",
      "render-farm": "up 32 days, 11 hours, 04 minutes · load average: 0.85, 0.72, 0.68",
      workstation: "up 3 days, 14 hours, 22 minutes · load average: 0.51, 0.44, 0.39",
    };
    return [{ kind: "ok", text: map[machine.id] }];
  }
  if (low.startsWith("df")) {
    const map = {
      homelab: "nvme-pool   3.6T  1.1T  2.5T  31%  /storage3",
      "render-farm": "/dev/vda1   160G   42G  118G  27%  /",
      workstation: "/dev/nvme0  1.8T  612G  1.2T  34%  /",
    };
    return [
      { kind: "out", text: "Filesystem  Size  Used Avail Use%  Mounted on" },
      { kind: "ok", text: map[machine.id] },
    ];
  }
  if (low.startsWith("uname")) {
    const map = {
      homelab: "Linux homelab 6.8.12-pve #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux",
      "render-farm": "Linux render-farm 6.8.0-49-generic #49-Ubuntu SMP x86_64 GNU/Linux",
      workstation: "Linux workstation 6.11.4 #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux",
    };
    return [{ kind: "out", text: map[machine.id] }];
  }
  if (low.startsWith("qm")) {
    if (machine.id !== "homelab") {
      return [{ kind: "out", text: `bash: qm: command not found on ${machine.host} (try homelab)` }];
    }
    return [
      { kind: "out", text: "VMID  NAME         STATUS    MEM" },
      { kind: "ok", text: " 101  agent-sb-41  running   8G" },
      { kind: "ok", text: " 102  agent-sb-42  running   8G" },
    ];
  }
  if (low.startsWith("docker")) {
    return [
      { kind: "out", text: "NAMES              STATUS" },
      { kind: "ok", text: machine.id === "homelab" ? "netbird-peer       Up 47 days (healthy)" : "billing-api        Up 14 days (healthy)" },
      { kind: "ok", text: machine.id === "homelab" ? "metrodeck-daemon   Up 12 days (healthy)" : "worker-queue       Up 14 days (healthy)" },
    ];
  }
  if (low.startsWith("git")) {
    return [
      { kind: "ok", text: "## feat/invoice-sync...origin/feat/invoice-sync" },
      { kind: "out", text: " M crates/billing/src/invoice.rs" },
    ];
  }
  if (low === "ls" || low.startsWith("ls ")) {
    const map = {
      homelab: "backups/  compose.yml  scripts/  vm-templates/",
      "render-farm": "Caddyfile  docker-compose.yml  logs/  releases/",
      workstation: "Cargo.toml  crates/  drafts/  ui/",
    };
    return [{ kind: "out", text: map[machine.id] }];
  }

  return [
    { kind: "out", text: `Demo shell on ${machine.host} — try: uptime, df -h, docker ps, ls, or help` },
  ];
}

function runCommand(override) {
  const text = (typeof override === "string" ? override : cmdInput.value).trim();
  if (!text) return;
  const machine = activeMachine.value;
  const list = historyByMachine.value[machine.id];
  const res = evalCommand(machine, text);

  if (res === "CLEAR") {
    historyByMachine.value[machine.id] = [];
  } else {
    list.push({ kind: "cmd", prompt: promptPrefix.value, text });
    list.push(...res);
  }
  cmdInput.value = "";
  scrollTermBottom();
}

function focusTerm() {
  if (typeof window !== "undefined" && window.innerWidth <= 780) return;
  termInputRef.value?.focus();
}
</script>

<template>
  <section id="terminals" class="section">
    <div class="container">
      <div class="section-head">
        <h2>Direct terminals to every machine.</h2>
      </div>

      <div class="mterm-grid">
        <!-- Left Column: Multi-Machine Interactive Terminal -->
        <div class="mterm-stage">
          <div class="mterm-card" @click="focusTerm">
            <!-- Machine Tab Bar -->
            <div class="mterm-head">
              <div class="mterm-tabs" role="tablist" aria-label="Select machine terminal">
                <button
                  v-for="m in MACHINES"
                  :key="m.id"
                  type="button"
                  role="tab"
                  :aria-selected="activeMachineId === m.id"
                  class="mterm-tab mono"
                  :class="{ 'is-active': activeMachineId === m.id }"
                  :style="{ '--mterm-accent': m.accent }"
                  @click.stop="selectMachine(m.id)"
                >
                  <span class="mterm-tab-dot" aria-hidden="true"></span>
                  <span>{{ m.name }}</span>
                  <span class="mterm-tab-tag">{{ m.tag }}</span>
                </button>
              </div>
            </div>

            <!-- Live Terminal Body -->
            <div ref="termBodyRef" class="mterm-body mono">
              <div
                v-for="(line, idx) in activeLines"
                :key="`${activeMachine.id}-${idx}`"
                class="mterm-line"
                :class="`mterm-line--${line.kind}`"
              >
                <template v-if="line.kind === 'cmd'">
                  <span class="mterm-prompt" :style="{ color: activeMachine.accent }">{{ line.prompt }}</span>
                  <span class="mterm-cmd">{{ line.text }}</span>
                </template>
                <template v-else>{{ line.text }}</template>
              </div>

              <form class="mterm-input-row" @submit.prevent="runCommand()">
                <span class="mterm-prompt" :style="{ color: activeMachine.accent }">{{ promptPrefix }}</span>
                <input
                  ref="termInputRef"
                  v-model="cmdInput"
                  type="text"
                  class="mterm-input mono"
                  autocomplete="off"
                  spellcheck="false"
                  :placeholder="`Run a command on ${activeMachine.name}...`"
                  :aria-label="`Terminal input for ${activeMachine.name}`"
                />
              </form>
            </div>

            <!-- Quick Command Chips (desktop only) -->
            <div class="mterm-foot">
              <div class="md-quick-chips mterm-chips">
                <button
                  v-for="c in activeMachine.quickCmds"
                  :key="c"
                  type="button"
                  class="md-quick-chip"
                  @click.stop="runCommand(c)"
                >
                  {{ c }}
                </button>
              </div>
              <span class="mterm-conn-pill mono">
                <span class="mterm-conn-dot" aria-hidden="true"></span>
                SSH · VPN
              </span>
            </div>
          </div>
        </div>

        <!-- Right Column: Why direct machine terminals matter -->
        <div class="tmux-copy-col">
          <p class="tmux-lead">
            Not everything needs an agent. Open a direct shell on your local workstation, homelab servers, or cloud VMs
            straight from MetroDeck &mdash; no juggling SSH configs, IP addresses, or jump hosts.
          </p>

          <div class="tmux-points">
            <div class="tmux-point">
              <span class="tmux-point-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="2" y="3" width="20" height="14" rx="2" />
                  <path d="M6 8l3 2.5L6 13M11 13h5" />
                  <line x1="8" y1="21" x2="16" y2="21" />
                  <line x1="12" y1="17" x2="12" y2="21" />
                </svg>
              </span>
              <div>
                <strong>One click per machine</strong>
                <p>Jump between your laptop, Proxmox nodes, and cloud VPS boxes in dedicated terminal tabs.</p>
              </div>
            </div>

            <div class="tmux-point">
              <span class="tmux-point-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="M9 12l2 2 4-4" />
                </svg>
              </span>
              <div>
                <strong>Persistent shells over your private VPN</strong>
                <p>Connect securely over Tailscale, NetBird, or WireGuard &mdash; shells stay alive even if your laptop sleeps.</p>
              </div>
            </div>

            <div class="tmux-point">
              <span class="tmux-point-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="4" width="18" height="16" rx="2" />
                  <line x1="9" y1="4" x2="9" y2="20" />
                  <path d="M13 10l2 2-2 2M16 14h2" />
                </svg>
              </span>
              <div>
                <strong>Right alongside your coding agents</strong>
                <p>Tail container logs, inspect disks, or restart services without ever leaving your workspace.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
