<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";

const syncPhase = ref("ready"); // ready | offline_queued | ambiguous_retry | verified_once

const BAR_COUNT = 54;
let tickCounter = 0;
let intervalId = 0;

function sampleForPhase(phase, step) {
  if (phase === "offline_queued") {
    // Dead-zone tunnel: mostly flat 1s with rare faint blip
    const level = step % 11 === 0 ? 2 : 1;
    return { level, tone: "tunnel" };
  }
  if (phase === "ambiguous_retry") {
    // Choppy subway signal: erratic drops to 0-1 mixed with brief spikes
    const pattern = [1, 5, 1, 1, 3, 1, 6, 1, 1, 2, 1, 4, 1, 1];
    return { level: pattern[step % pattern.length], tone: "choppy" };
  }
  if (phase === "verified_once") {
    // Station arrival: strong steady high bars
    const pattern = [6, 7, 8, 7, 7, 8, 6, 8];
    return { level: pattern[step % pattern.length], tone: "station" };
  }
  // Normal Express: organic rolling subway waves
  const wave = [2, 4, 6, 5, 3, 2, 3, 5, 7, 6, 4, 2];
  return { level: wave[step % wave.length], tone: "express" };
}

// Deterministic SSR-safe initial time-series buffer
const trackBars = ref(
  Array.from({ length: BAR_COUNT }, (_, idx) => sampleForPhase("ready", idx))
);

function setPhase(nextPhase) {
  syncPhase.value = nextPhase;
  // Push a fresh sample immediately so the user sees the new wave enter from the left right away
  tickCounter += 1;
  const next = sampleForPhase(syncPhase.value, tickCounter);
  trackBars.value = [next, ...trackBars.value.slice(0, BAR_COUNT - 1)];
}

onMounted(() => {
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  intervalId = window.setInterval(() => {
    tickCounter += 1;
    const next = sampleForPhase(syncPhase.value, tickCounter);
    // New samples enter from the LEFT (ahead of the left-facing train) and flow RIGHT underneath the wheels
    trackBars.value = [next, ...trackBars.value.slice(0, BAR_COUNT - 1)];
  }, 105);
});

onUnmounted(() => {
  if (intervalId) window.clearInterval(intervalId);
});

const signalLabel = computed(() => {
  if (syncPhase.value === "offline_queued") return "TUNNEL";
  if (syncPhase.value === "ambiguous_retry") return "CHOPPY";
  if (syncPhase.value === "verified_once") return "STATION";
  return "LIVE SIGNAL";
});

const phoneStatus = computed(() => {
  if (syncPhase.value === "offline_queued") {
    return {
      pillCls: "pill--warn",
      pill: "Offline",
      title: "Queued locally",
      sub: "Prompts saved in outbox",
      dotCls: "is-warn",
    };
  }
  if (syncPhase.value === "ambiguous_retry") {
    return {
      pillCls: "pill--voice",
      pill: "Retrying",
      title: "Safe retry",
      sub: "No duplicate sends",
      dotCls: "is-voice",
    };
  }
  if (syncPhase.value === "verified_once") {
    return {
      pillCls: "pill--ok",
      pill: "Synced ✓",
      title: "Caught up",
      sub: "Outbox flushed cleanly",
      dotCls: "is-ok",
    };
  }
  return {
    pillCls: "pill--sky",
    pill: "Connected",
    title: "Live sync",
    sub: "Agents & approvals ready",
    dotCls: "is-accent",
  };
});
</script>

<template>
  <section id="subway-mode" class="section">
    <div class="container">
      <div class="subway-grid">
        <!-- Interactive ASCII NYC Subway Train with Minimal Status Phone + Live Time-Series Signal Track -->
        <div
          class="ascii-train-stage"
          :class="{
            'is-tunnel': syncPhase === 'offline_queued',
            'is-choppy': syncPhase === 'ambiguous_retry',
            'is-synced': syncPhase === 'verified_once',
          }"
          role="region"
          aria-label="Interactive ASCII NYC subway train with live signal-bar time-series track"
        >
          <!-- Tunnel Ceiling Telemetry -->
          <div class="ascii-tunnel-bar mono" aria-hidden="true">
            <span class="ascii-tunnel-tag">M LINE</span>
            <span class="ascii-signal">{{ signalLabel }}</span>
          </div>

          <!-- Precision 63ch ASCII Subway Locomotive / Car -->
          <div class="ascii-train-rig">
            <div class="ascii-headlight-beam" aria-hidden="true"></div>

            <pre class="ascii-art ascii-art--roof" aria-hidden="true">                  .-------------.         .-------------.
             .____|  <span class="ascii-dim">=========</span>  |_________|  <span class="ascii-dim">=========</span>  |_____.
           ./  <span class="ascii-badge">(M)</span>  METRODECK                                 |
         ./   .------.========================================|</pre>

            <!-- Cabin Row: Angled Front Cab (22ch) + Clean Status Phone Window (32ch) + Rear Door (9ch) -->
            <div class="ascii-train-body">
              <pre class="ascii-cab" aria-hidden="true">        /   /|      ||
       /   / |      ||
      |<span class="ascii-headlight">(O)</span>|  |      ||
      |<span class="ascii-stripe">===</span>|  |______||
      |   |  |      ||
      |   |  |  <span class="ascii-dim">[]</span>  ||
      |   |  |      ||
      |___|__|______||</pre>

              <!-- Minimal Status Phone Shape Riding Inside the Window -->
              <div class="train-window">
                <div class="train-phone train-phone--minimal">
                  <div class="train-phone-notch" aria-hidden="true"></div>
                  <div class="train-phone-status mono">
                    <span>MetroDeck</span>
                    <span id="phone-sync-pill" class="pill train-phone-pill" :class="phoneStatus.pillCls">
                      {{ phoneStatus.pill }}
                    </span>
                  </div>

                  <div class="train-phone-screen-body">
                    <span class="train-phone-orb" :class="phoneStatus.dotCls" aria-hidden="true"></span>
                    <strong class="train-phone-title">{{ phoneStatus.title }}</strong>
                    <span class="train-phone-sub mono">{{ phoneStatus.sub }}</span>
                  </div>

                  <div class="train-phone-homebar" aria-hidden="true"></div>
                </div>
              </div>

              <pre class="ascii-rear" aria-hidden="true">|.----.||
||    |||
|| <span class="ascii-dim">[]</span> |||
||    |||
||    |||
||    |||
||    |<span class="ascii-tail">*</span>|
|'----'||</pre>
            </div>

            <!-- Undercarriage, Wheels & Couplers -->
            <pre class="ascii-art ascii-art--chassis" aria-hidden="true">      |======[======]================================[====]===|
  <span class="ascii-dim">[==]</span> '--<span class="ascii-wheel">(●)===(●)</span>-----------------------------<span class="ascii-wheel">(●)===(●)</span>--' <span class="ascii-dim">[=]</span></pre>
          </div>

          <!-- Live Flowing Time-Series Signal-Bar Train Track (new bars enter left, flow right under wheels) -->
          <div class="ts-track" aria-hidden="true">
            <span
              v-for="(bar, idx) in trackBars"
              :key="idx"
              class="ts-bar"
              :class="`ts-bar--${bar.tone}`"
              :style="{ height: `${bar.level * 2}px` }"
            ></span>
          </div>

          <!-- Interactive Train Signal Controls -->
          <div class="train-controls train-controls--4" role="tablist" aria-label="Simulate subway signal">
            <button
              type="button"
              role="tab"
              :aria-selected="syncPhase === 'ready'"
              class="train-ctrl-btn train-ctrl-btn--express"
              :class="{ 'is-selected': syncPhase === 'ready' }"
              @click="setPhase('ready')"
            >
              <span class="train-ctrl-dot" aria-hidden="true"></span>
              Express
            </button>
            <button
              type="button"
              role="tab"
              :aria-selected="syncPhase === 'offline_queued'"
              class="train-ctrl-btn train-ctrl-btn--tunnel"
              :class="{ 'is-selected': syncPhase === 'offline_queued' }"
              @click="setPhase('offline_queued')"
            >
              <span class="train-ctrl-dot" aria-hidden="true"></span>
              Tunnel
            </button>
            <button
              type="button"
              role="tab"
              :aria-selected="syncPhase === 'ambiguous_retry'"
              class="train-ctrl-btn train-ctrl-btn--choppy"
              :class="{ 'is-selected': syncPhase === 'ambiguous_retry' }"
              @click="setPhase('ambiguous_retry')"
            >
              <span class="train-ctrl-dot" aria-hidden="true"></span>
              Choppy
            </button>
            <button
              type="button"
              role="tab"
              :aria-selected="syncPhase === 'verified_once'"
              class="train-ctrl-btn train-ctrl-btn--station"
              :class="{ 'is-selected': syncPhase === 'verified_once' }"
              @click="setPhase('verified_once')"
            >
              <span class="train-ctrl-dot" aria-hidden="true"></span>
              Station
            </button>
          </div>
        </div>

        <div class="subway-copy-col">
          <div class="section-head" style="margin-bottom: 20px">
            <h2>Develop on the go, with your phone.</h2>
          </div>

          <blockquote class="founder-note">
            <p>
              &ldquo;Commuting around NYC taught me that choppy subway signal breaks almost every dev tool.
              MetroDeck handles the tunnels cleanly &mdash; and lets you keep shipping half-asleep from bed
              (you might have an addiction).&rdquo;
            </p>
          </blockquote>

          <div class="subway-steps">
            <div class="subway-step">
              <strong>Built for choppy subway signal</strong>
            </div>
            <div class="subway-step">
              <strong>Never double-sends on retry</strong>
            </div>
            <div class="subway-step">
              <strong>Catches up the instant signal returns</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
