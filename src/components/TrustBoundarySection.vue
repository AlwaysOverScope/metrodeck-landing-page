<script setup>
const SECURITY_LAYERS = [
  {
    id: "sandbox",
    tier: "LAYER 01",
    badge: "LOCKED DOWN",
    tone: "ok",
    kicker: "ISOLATED SANDBOX · LOCK-AI",
    title: "Sealed sandbox, zero internet.",
    desc: "Agents run inside disposable microVMs or locked namespaces with kernel-blocked networking and isolated profiles. Even a prompt-injected agent cannot roam your disk, read host credentials, or dial the internet directly.",
    specs: [
      { label: "Disk & Secrets", value: "Workspace only · No host secrets" },
      { label: "Network", value: "Blocked (brokered only)" },
      { label: "Policy", value: "Default deny · Explicit export" },
    ],
    tags: ["Firecracker", "Bubblewrap", "QEMU"],
  },
  {
    id: "guarded",
    tier: "LAYER 02",
    badge: "GUARDED",
    tone: "accent",
    kicker: "READ ALLOWED · SCOPED GRANTS",
    title: "Read freely. Grant on demand.",
    desc: "Agents inspect repos, read allowlisted docs, and draft changes with minimal friction. Privileged tools, external APIs, and real-world side effects pause for 1-tap approval with time-boxed TTL grants and a full audit log.",
    specs: [
      { label: "Disk & Secrets", value: "Read-only safe · Host-masked" },
      { label: "Network", value: "Allowlisted GET & tools" },
      { label: "Policy", value: "1-tap approval · Scoped TTL" },
    ],
    tags: ["Default / Auto", "Scoped TTL", "Audit log"],
  },
  {
    id: "spicy",
    tier: "LAYER 03",
    badge: "OPT-IN · SPICY",
    tone: "warn",
    kicker: "UNRESTRICTED · DIRECT SHELL",
    title: "Free them at your own risk.",
    desc: "Skip the sandbox and permission prompts whenever you trust the repo or run on a dedicated throwaway VM. Full YOLO speed straight on your host or homelab node, still live in tmux with instant kill and detach.",
    specs: [
      { label: "Disk & Secrets", value: "Direct host or dedicated VM" },
      { label: "Network", value: "Unrestricted machine access" },
      { label: "Policy", value: "YOLO mode · Zero prompts" },
    ],
    tags: ["Direct Host", "Dedicated VM", "YOLO mode"],
  },
];
</script>

<template>
  <section id="trust-boundary" class="section" aria-labelledby="trust-boundary-heading">
    <div class="container">
      <div class="section-head">
        <h2 id="trust-boundary-heading">Agents work in a box. You control the door.</h2>
        <p>
          Choose the exact security layer per project or session, from zero-internet sandboxes to guarded read-and-approve workflows or full unrestricted speed.
        </p>
      </div>

      <!-- Security Spectrum Indicator -->
      <div class="iso-spectrum mono" aria-hidden="true">
        <span class="iso-spectrum-stop iso-spectrum-stop--ok">
          <i></i>
          Maximum isolation
        </span>
        <span class="iso-spectrum-rail"></span>
        <span class="iso-spectrum-stop iso-spectrum-stop--accent">
          <i></i>
          Read &amp; grant approvals
        </span>
        <span class="iso-spectrum-rail"></span>
        <span class="iso-spectrum-stop iso-spectrum-stop--warn">
          <i></i>
          Spicy unrestricted
        </span>
      </div>

      <!-- 3 Selectable Security Layer Cards -->
      <div class="iso-layers-grid">
        <article
          v-for="layer in SECURITY_LAYERS"
          :key="layer.id"
          class="iso-card"
          :class="`iso-card--${layer.id}`"
        >
          <div class="iso-card-head">
            <div class="ss-eyebrow">
              <span class="iso-icon" :class="`iso-icon--${layer.id}`" aria-hidden="true">
                <!-- Isolated Sandbox: sealed cube -->
                <svg v-if="layer.id === 'sandbox'" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
                  <path d="m3.3 7 8.7 5 8.7-5M12 22V12" />
                </svg>
                <!-- Guarded / Scoped Permissions: shield check -->
                <svg v-else-if="layer.id === 'guarded'" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 3 5 6v6c0 4.6 3 7.8 7 9 4-1.2 7-4.4 7-9V6l-7-3Z" />
                  <path d="m9.5 12 1.8 1.8 3.6-3.8" />
                </svg>
                <!-- Spicy Unrestricted: flame -->
                <svg v-else width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 2c.5 4.2-3 6.2-3 10a5 5 0 0 0 10 0c0-3.2-2.2-5.4-3-7-.4 1.6-1.5 2.5-2.5 2.5.4-1.8.2-3.8-1.5-5.5Z" />
                </svg>
              </span>
              <span class="iso-tier-label mono">{{ layer.tier }}</span>
            </div>

            <span class="iso-layer-pill mono" :class="`iso-layer-pill--${layer.tone}`">
              {{ layer.badge }}
            </span>
          </div>

          <span class="ss-kicker mono">{{ layer.kicker }}</span>
          <h3 class="ss-headline">{{ layer.title }}</h3>
          <p class="ss-copy">{{ layer.desc }}</p>

          <dl class="iso-spec-list">
            <div v-for="spec in layer.specs" :key="spec.label" class="iso-spec-row">
              <dt class="mono">{{ spec.label }}</dt>
              <dd>{{ spec.value }}</dd>
            </div>
          </dl>

          <div class="iso-tags mono">
            <span v-for="tag in layer.tags" :key="tag">{{ tag }}</span>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
