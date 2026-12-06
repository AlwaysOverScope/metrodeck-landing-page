<script setup>
const SECURITY_LAYERS = [
  {
    id: "sandbox",
    step: "01",
    badge: "LOCKED DOWN",
    tone: "ok",
    title: "Isolated sandbox",
    desc: "Zero direct internet, workspace-only mount, and no host secrets inside Firecracker, Bubblewrap, or QEMU.",
    chips: ["Zero internet", "Workspace only", "Default deny"],
  },
  {
    id: "guarded",
    step: "02",
    badge: "GUARDED",
    tone: "accent",
    title: "Read allowed & scoped grants",
    desc: "Inspect repos and allowlisted docs freely; privileged tools pause for 1-tap approval with time-boxed TTL grants.",
    chips: ["Read-only safe", "1-tap approvals", "Scoped TTL"],
  },
  {
    id: "spicy",
    step: "03",
    badge: "OPT-IN · SPICY",
    tone: "warn",
    title: "Unrestricted YOLO",
    desc: "Skip the sandbox and prompts on trusted repos or dedicated VMs for maximum speed with zero friction.",
    chips: ["Direct host / VM", "Zero prompts", "Full speed"],
  },
];
</script>

<template>
  <section id="trust-boundary" class="section" aria-labelledby="trust-boundary-heading">
    <div class="container">
      <div class="section-head">
        <h2 id="trust-boundary-heading">Agents work in a box. You control the door.</h2>
        <p>Pick the security layer per project or session.</p>
      </div>

      <ol class="iso-layer-list">
        <li
          v-for="layer in SECURITY_LAYERS"
          :key="layer.id"
          class="iso-row"
          :class="`iso-row--${layer.id}`"
        >
          <div class="iso-row-left">
            <span class="iso-icon" :class="`iso-icon--${layer.id}`" aria-hidden="true">
              <!-- Isolated Sandbox -->
              <svg v-if="layer.id === 'sandbox'" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
                <path d="m3.3 7 8.7 5 8.7-5M12 22V12" />
              </svg>
              <!-- Guarded / Scoped Grants -->
              <svg v-else-if="layer.id === 'guarded'" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 3 5 6v6c0 4.6 3 7.8 7 9 4-1.2 7-4.4 7-9V6l-7-3Z" />
                <path d="m9.5 12 1.8 1.8 3.6-3.8" />
              </svg>
              <!-- Spicy Unrestricted -->
              <svg v-else width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 2c.5 4.2-3 6.2-3 10a5 5 0 0 0 10 0c0-3.2-2.2-5.4-3-7-.4 1.6-1.5 2.5-2.5 2.5.4-1.8.2-3.8-1.5-5.5Z" />
              </svg>
            </span>

            <div class="iso-row-copy">
              <div class="iso-row-titleline">
                <span class="iso-tier-label mono">{{ layer.step }}</span>
                <h3>{{ layer.title }}</h3>
                <span class="iso-layer-pill mono" :class="`iso-layer-pill--${layer.tone}`">
                  {{ layer.badge }}
                </span>
              </div>
              <p>{{ layer.desc }}</p>
            </div>
          </div>

          <div class="iso-row-chips mono" aria-label="Layer permissions">
            <span v-for="chip in layer.chips" :key="chip">{{ chip }}</span>
          </div>
        </li>
      </ol>
    </div>
  </section>
</template>
