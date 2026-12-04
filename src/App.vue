<script setup>
import { onMounted, onUnmounted } from "vue";
import TelemetryGridCanvas from "./components/TelemetryGridCanvas.vue";
import NavBar from "./components/NavBar.vue";
import HeroSection from "./components/HeroSection.vue";
import TrustBoundarySection from "./components/TrustBoundarySection.vue";
import WorkspaceToolsSection from "./components/WorkspaceToolsSection.vue";
import TmuxControlSection from "./components/TmuxControlSection.vue";
import MachineTerminalsSection from "./components/MachineTerminalsSection.vue";
import SubwayMobileSection from "./components/SubwayMobileSection.vue";
import ProvidersGrid from "./components/ProvidersGrid.vue";
import QuickstartSection from "./components/QuickstartSection.vue";
import SecretsSyncSection from "./components/SecretsSyncSection.vue";
import OpenSourceSection from "./components/OpenSourceSection.vue";
import ComingSoonSection from "./components/ComingSoonSection.vue";
import FaqSection from "./components/FaqSection.vue";
import CtaFooter from "./components/CtaFooter.vue";

const CELL = 48;
let ro = null;
let timerId = 0;
let isSnapping = false;

function snapSectionsToGrid() {
  if (isSnapping) return;
  const main = document.getElementById("top");
  if (!main) return;
  if (window.innerWidth <= 900) {
    for (const el of Array.from(main.children)) {
      if (el.style.paddingBottom) el.style.paddingBottom = "";
      delete el.dataset.basePb;
    }
    return;
  }
  isSnapping = true;
  try {
    const blocks = Array.from(main.children).filter(
      (el) => el.tagName === "SECTION" || el.tagName === "FOOTER"
    );
    for (const el of blocks) {
      // Cache natural CSS paddingBottom once per viewport width
      if (!el.dataset.basePb) {
        el.style.paddingBottom = "";
        el.dataset.basePb = String(parseFloat(window.getComputedStyle(el).paddingBottom) || 0);
      }
      const basePb = parseFloat(el.dataset.basePb) || 0;
      const curPb = parseFloat(el.style.paddingBottom || el.dataset.basePb) || basePb;
      const bottom = Math.round(el.getBoundingClientRect().bottom + window.scrollY);
      const naturalBottom = Math.round(bottom - (curPb - basePb));
      const rem = ((naturalBottom % CELL) + CELL) % CELL;
      const targetPb = rem === 0 ? basePb : basePb + (CELL - rem);
      if (Math.abs(targetPb - curPb) >= 1) {
        el.style.paddingBottom = `${targetPb}px`;
      }
    }
  } finally {
    // Release lock after browser dispatches any observer notifications from our writes
    requestAnimationFrame(() => {
      isSnapping = false;
    });
  }
}

function resetBaseCacheAndSnap() {
  const main = document.getElementById("top");
  if (main) {
    for (const el of Array.from(main.children)) {
      delete el.dataset.basePb;
      el.style.paddingBottom = "";
    }
  }
  scheduleSnap(60);
}

function scheduleSnap(delay = 80) {
  if (isSnapping) return;
  if (timerId) clearTimeout(timerId);
  timerId = window.setTimeout(() => {
    timerId = 0;
    snapSectionsToGrid();
  }, delay);
}

onMounted(() => {
  snapSectionsToGrid();
  window.addEventListener("resize", resetBaseCacheAndSnap, { passive: true });
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => scheduleSnap(20));
  }
  const main = document.getElementById("top");
  if (main && typeof ResizeObserver !== "undefined") {
    ro = new ResizeObserver(() => {
      if (!isSnapping) scheduleSnap(90);
    });
    for (const child of Array.from(main.children)) {
      ro.observe(child);
    }
  }
});

onUnmounted(() => {
  window.removeEventListener("resize", resetBaseCacheAndSnap);
  if (ro) ro.disconnect();
  if (timerId) clearTimeout(timerId);
});
</script>

<template>
  <div class="page">
    <TelemetryGridCanvas />
    <NavBar />
    <main id="top" class="main">
      <HeroSection />
      <WorkspaceToolsSection />
      <TmuxControlSection />
      <MachineTerminalsSection />
      <SubwayMobileSection />
      <QuickstartSection />
      <ProvidersGrid />
      <TrustBoundarySection />
      <SecretsSyncSection />
      <OpenSourceSection />
      <ComingSoonSection />
      <FaqSection />
      <CtaFooter />
    </main>
  </div>
</template>
