<script setup>
import { ref, computed, nextTick } from "vue";
import MetroDeckLogo from "./MetroDeckLogo.vue";

const mobileAdded = ref(false);
const sectionRef = ref(null);

async function toggleMobileDevice() {
  const sec = sectionRef.value;
  const topBefore = sec ? sec.getBoundingClientRect().top : null;
  mobileAdded.value = !mobileAdded.value;
  await nextTick();
  if (sec && topBefore !== null) {
    const topAfter = sec.getBoundingClientRect().top;
    const delta = topAfter - topBefore;
    if (Math.abs(delta) > 1) {
      window.scrollBy({ top: delta, behavior: "instant" });
    }
  }
}

const remoteVms = ref([
  {
    id: "render-farm",
    name: "Render Farm",
    connType: "Cloud VM",
    role: "Cloud agents",
    brand: "cloud",
    color: "#58B4FF",
    connected: true,
    baseY: 44,
  },
  {
    id: "homelab",
    name: "Homelab",
    connType: "Proxmox VM",
    role: "Sandboxed agents",
    brand: "proxmox",
    color: "#E57000",
    connected: true,
    baseY: 144,
  },
  {
    id: "second-machine",
    name: "Second Machine",
    connType: "Bare Metal",
    role: "Remote agents",
    brand: "machine",
    color: "#34D399",
    connected: false,
    baseY: 244,
  },
]);

const connectedCount = computed(() => remoteVms.value.filter((vm) => vm.connected).length);

function toggleVm(id) {
  const vm = remoteVms.value.find((item) => item.id === id);
  if (vm) vm.connected = !vm.connected;
}

function toggleAllVms() {
  const shouldConnect = connectedCount.value < remoteVms.value.length;
  for (const vm of remoteVms.value) {
    vm.connected = shouldConnect;
  }
}

// Exact 48px-grid-locked geometry:
// - Normal mode (11 | 3 | 11 = 25 cells, height 288px)
// - Mobile mode (4 | 2 | 8 | 3 | 8 = 25 cells, height 432px)
const bridgeHeight = computed(() => (mobileAdded.value ? 432 : 288));
const remoteShiftY = computed(() => (mobileAdded.value ? 72 : 0));

function computerCurve(baseY) {
  const ty = baseY + remoteShiftY.value;
  if (ty === 144) return "M 0 144 L 144 144";
  return `M 0 144 C 66 144, 78 ${ty}, 144 ${ty}`;
}

function mobileCurve(baseY) {
  const ty = baseY + remoteShiftY.value;
  return `M 0 384 C 68 384, 76 ${ty}, 144 ${ty}`;
}
</script>

<template>
  <section id="quickstart" ref="sectionRef" class="section">
    <div class="container">
      <div class="section-head">
        <h2>Self-hosted. Running in a minute.</h2>
      </div>

      <!-- Grid-Aligned Self-Hosted Topology (25 × 48px = 1200px in both states) -->
      <div
        class="infra-diagram"
        :class="{ 'is-mobile-mode': mobileAdded }"
        aria-label="MetroDeck self-hosted local, Data Sync, mobile, and remote machine infrastructure diagram"
      >
        <!-- Optional Left Area Headers (appear when mobileAdded) -->
        <div v-if="mobileAdded" class="infra-col-head infra-col-head--sync">
          <span class="infra-col-label">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
              <path d="M21 12a9 9 0 0 0-15.5-6.3L3 8" />
              <path d="M3 3v5h5" />
              <path d="M3 12a9 9 0 0 0 15.5 6.3L21 16" />
              <path d="M16 16h5v5" />
            </svg>
            Data Sync
          </span>
        </div>
        <div v-if="mobileAdded" class="infra-col-head infra-col-head--bridge" aria-hidden="true">
          <span class="infra-col-sub mono">PAIR</span>
        </div>

        <!-- Core Headers -->
        <div class="infra-col-head infra-col-head--computer" :class="{ 'is-dimmed': mobileAdded }">
          <span class="infra-col-label">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
              <rect x="3" y="4" width="18" height="12" rx="2" />
              <path d="M2 20h20" />
            </svg>
            Your Computer
          </span>
          <span v-if="mobileAdded" class="pill pill--muted">Sleeping</span>
        </div>

        <div class="infra-col-head infra-col-head--bridge" aria-hidden="true">
          <span class="infra-col-sub mono">NETWORK / VPN</span>
        </div>

        <div class="infra-col-head infra-col-head--remote">
          <span class="infra-col-label">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
              <rect x="3" y="4" width="18" height="6" rx="1.5" />
              <rect x="3" y="14" width="18" height="6" rx="1.5" />
              <circle cx="7" cy="7" r="1" fill="currentColor" stroke="none" />
              <circle cx="7" cy="17" r="1" fill="currentColor" stroke="none" />
            </svg>
            Other Machines
          </span>
          <button type="button" class="infra-toggle-btn mono" @click="toggleAllVms">
            {{ connectedCount === remoteVms.length ? "Local only" : "Connect all" }}
          </button>
        </div>

        <!-- Extra Left Area: Data Sync + Left Pairing Bridge -->
        <div v-if="mobileAdded" class="infra-datasync-wrap">
          <div class="infra-datasync-card">
            <div class="infra-datasync-head">
              <span class="infra-icon infra-icon--sync" aria-hidden="true">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 12a9 9 0 0 0-15.5-6.3L3 8" />
                  <path d="M3 3v5h5" />
                  <path d="M3 12a9 9 0 0 0 15.5 6.3L21 16" />
                  <path d="M16 16h5v5" />
                </svg>
              </span>
              <strong>Data Sync</strong>
            </div>

            <div class="infra-conn-pills mono">
              <span class="infra-conn-pill"><i style="background:#8B7DFF"></i>Projects</span>
              <span class="infra-conn-pill"><i style="background:#58B4FF"></i>Machines</span>
              <span class="infra-conn-pill"><i style="background:#34D399"></i>E2EE state</span>
            </div>

            <span class="infra-datasync-port" aria-hidden="true"></span>
          </div>
        </div>

        <div v-if="mobileAdded" class="infra-bridge infra-bridge--left" aria-hidden="true">
          <svg class="infra-bridge-svg" viewBox="0 0 96 432" preserveAspectRatio="none">
            <path
              d="M 0 216 C 48 216, 48 144, 96 144"
              class="infra-curve is-dimmed"
              fill="none"
              vector-effect="non-scaling-stroke"
            />
            <path
              d="M 0 216 C 48 216, 48 384, 96 384"
              class="infra-curve is-connected"
              style="--curve-color: #34D399"
              fill="none"
              vector-effect="non-scaling-stroke"
            />
          </svg>
        </div>

        <!-- Center-Left Stack: Your Computer (top) + Your Phone (bottom) -->
        <div class="infra-left-stack">
          <div class="infra-host-box" :class="{ 'is-dimmed': mobileAdded }">
            <span v-if="mobileAdded" class="infra-host-left-port" aria-hidden="true"></span>
            <span
              class="infra-port-dot"
              :class="{ 'is-active': connectedCount > 0 && !mobileAdded }"
              aria-hidden="true"
            ></span>

            <div class="infra-node infra-node--ui">
              <div class="infra-node-main">
                <MetroDeckLogo :size="20" />
                <div>
                  <strong>MetroDeck App</strong>
                  <span class="mono">Desktop &amp; Mobile UI</span>
                </div>
              </div>
              <span class="infra-tag mono">UI</span>
            </div>

            <div class="infra-internal-link" aria-hidden="true">
              <span class="infra-vline"></span>
            </div>

            <div class="infra-node infra-node--daemon">
              <div class="infra-node-main">
                <span class="infra-icon infra-icon--daemon" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4" />
                  </svg>
                </span>
                <div>
                  <strong>metrodeck-daemon</strong>
                  <span class="mono">127.0.0.1:8420 · SQLite</span>
                </div>
              </div>
            </div>

            <div class="infra-internal-link" aria-hidden="true">
              <span class="infra-vline"></span>
            </div>

            <div class="infra-node infra-node--agents">
              <div class="infra-node-main">
                <span class="infra-icon infra-icon--local" aria-hidden="true">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
                    <polyline points="4 17 10 11 4 5" />
                    <line x1="12" y1="19" x2="20" y2="19" />
                  </svg>
                </span>
                <div>
                  <strong>Local Agents</strong>
                  <div class="infra-agent-chips">
                    <span class="infra-chip"><i style="background:#E07A57"></i>Claude</span>
                    <span class="infra-chip"><i style="background:#10A37F"></i>Codex</span>
                    <span class="infra-chip"><i style="background:#58B4FF"></i>Antigravity</span>
                  </div>
                </div>
              </div>
              <span class="infra-tag mono">LOCAL</span>
            </div>
          </div>

          <template v-if="mobileAdded">
            <div class="infra-col-head infra-phone-head">
              <span class="infra-col-label">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <rect x="6" y="2" width="12" height="20" rx="2.5" />
                  <line x1="11" y1="18" x2="13" y2="18" />
                </svg>
                Your Phone
              </span>
              <span class="pill pill--ok">Paired</span>
            </div>

            <div class="infra-mobile-card">
              <span class="infra-mobile-left-port" aria-hidden="true"></span>
              <span class="infra-mobile-right-port" aria-hidden="true"></span>

              <div class="infra-node infra-node--ui">
                <div class="infra-node-main">
                  <MetroDeckLogo :size="20" />
                  <div>
                    <strong>MetroDeck App</strong>
                    <span class="mono">Mobile App</span>
                  </div>
                </div>
                <span class="infra-tag mono">App</span>
              </div>
            </div>
          </template>
        </div>

        <!-- Right Bridge: Network / VPN lines into Other Machines -->
        <div class="infra-bridge infra-bridge--right" aria-hidden="true">
          <svg
            class="infra-bridge-svg"
            :viewBox="`0 0 144 ${bridgeHeight}`"
            preserveAspectRatio="none"
          >
            <g v-for="vm in remoteVms" :key="`pc-${vm.id}`">
              <path
                :d="computerCurve(vm.baseY)"
                class="infra-curve"
                :class="{
                  'is-connected': vm.connected && !mobileAdded,
                  'is-dimmed': mobileAdded,
                }"
                :style="{ '--curve-color': vm.color }"
                fill="none"
                vector-effect="non-scaling-stroke"
              />
            </g>

            <template v-if="mobileAdded">
              <g v-for="vm in remoteVms" :key="`mob-${vm.id}`">
                <path
                  :d="mobileCurve(vm.baseY)"
                  class="infra-curve"
                  :class="{ 'is-connected': vm.connected }"
                  :style="{ '--curve-color': vm.color }"
                  fill="none"
                  vector-effect="non-scaling-stroke"
                />
              </g>
            </template>
          </svg>

          <!-- Only render link counter when >= 1 machine is connected; anchored smoothly with zero jump -->
          <span
            v-if="connectedCount > 0"
            class="infra-bridge-pill mono"
            :class="{ 'infra-bridge-pill--sync': mobileAdded }"
          >
            {{ connectedCount }} linked
          </span>
        </div>

        <!-- Right Column: Other Machines -->
        <div class="infra-remote-wrap" :class="{ 'is-centered-between': mobileAdded }">
          <div class="infra-remote-col">
            <button
              v-for="vm in remoteVms"
              :key="vm.id"
              type="button"
              class="infra-vm-card"
              :class="{ 'is-connected': vm.connected }"
              :style="{ '--vm-accent': vm.color }"
              :aria-pressed="vm.connected"
              @click="toggleVm(vm.id)"
            >
              <span class="infra-vm-port" aria-hidden="true"></span>

              <span class="infra-vm-icon" :class="`infra-vm-icon--${vm.brand}`" aria-hidden="true">
                <svg v-if="vm.brand === 'cloud'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M17.5 19H9a5 5 0 1 1 .9-9.9A6 6 0 0 1 21 11.5a4.5 4.5 0 0 1-3.5 7.5Z" />
                </svg>
                <svg v-else-if="vm.brand === 'proxmox'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M5 7l5 5-5 5" />
                  <path d="M19 7l-5 5 5 5" />
                </svg>
                <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="4" y="3" width="16" height="18" rx="2" />
                  <line x1="8" y1="7" x2="16" y2="7" />
                  <line x1="8" y1="11" x2="16" y2="11" />
                  <circle cx="12" cy="16.5" r="1" fill="currentColor" stroke="none" />
                </svg>
              </span>

              <div class="infra-vm-body">
                <div class="infra-vm-top">
                  <strong>{{ vm.name }}</strong>
                  <span class="infra-vm-state mono" :class="{ 'is-on': vm.connected }">
                    {{ vm.connected ? "Connected" : "Add +" }}
                  </span>
                </div>
                <div class="infra-vm-badges mono">
                  <span class="infra-type-badge" :style="{ '--badge-dot': vm.color }">
                    <i></i>{{ vm.connType }}
                  </span>
                  <span class="infra-vm-agents-pill">
                    <span class="infra-agent-dots" aria-hidden="true">
                      <i style="background:#E07A57"></i>
                      <i style="background:#10A37F"></i>
                      <i style="background:#58B4FF"></i>
                    </span>
                    {{ vm.role }}
                  </span>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      <div class="infra-device-bar">
        <button
          type="button"
          id="infra-add-device-btn"
          class="btn btn-secondary infra-add-device-btn"
          :class="{ 'is-active': mobileAdded }"
          @click="toggleMobileDevice"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="6" y="2" width="12" height="20" rx="2.5" />
            <line x1="11" y1="18" x2="13" y2="18" />
          </svg>
          <span>{{ mobileAdded ? "Remove mobile device" : "Add mobile device" }}</span>
        </button>
      </div>
    </div>
  </section>
</template>
