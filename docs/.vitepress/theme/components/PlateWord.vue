<script setup lang="ts">
  // The name, printed with four plates. On load the plates come into register one time.
  // A pointer over the word pulls the plates a little out of register, and they settle back when
  // the pointer leaves. In the light theme the plates are inks (cyan, magenta, yellow, key) that
  // multiply. In the dark theme they are lights (red, green, blue, white) that add.
  import { onBeforeUnmount, onMounted, ref } from 'vue';

  const PLATES = ['c', 'm', 'y', 'k'] as const;
  const EASE = 0.14;

  const root = ref<HTMLElement | null>(null);
  let frame = 0;
  let enabled = false;
  const target = { x: 0, y: 0 };
  const now = { x: 0, y: 0 };

  function step(): void {
    now.x += (target.x - now.x) * EASE;
    now.y += (target.y - now.y) * EASE;
    root.value?.style.setProperty('--dx', now.x.toFixed(4));
    root.value?.style.setProperty('--dy', now.y.toFixed(4));
    const moving = Math.abs(target.x - now.x) > 0.0005 || Math.abs(target.y - now.y) > 0.0005;
    frame = moving ? requestAnimationFrame(step) : 0;
  }

  function aim(x: number, y: number): void {
    target.x = x;
    target.y = y;
    if (frame === 0) {
      frame = requestAnimationFrame(step);
    }
  }

  function move(event: PointerEvent): void {
    const box = root.value?.getBoundingClientRect();
    if (!enabled || !box || event.pointerType !== 'mouse') {
      return;
    }
    aim((event.clientX - box.left) / box.width - 0.5, (event.clientY - box.top) / box.height - 0.5);
  }

  function leave(): void {
    if (enabled) {
      aim(0, 0);
    }
  }

  onMounted(() => {
    enabled = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  onBeforeUnmount(() => cancelAnimationFrame(frame));
</script>

<template>
  <div
    ref="root"
    class="plates"
    aria-hidden="true"
    @pointermove="move"
    @pointerleave="leave"
  >
    <span
      v-for="(plate, index) in PLATES"
      :key="plate"
      :class="['plate', plate]"
      :style="{ '--n': index }"
      >vaporfit</span
    >
  </div>
</template>

<style scoped>
  .plates {
    --plate-c: #00aeef;
    --plate-m: #ec008c;
    --plate-y: #ffe600;
    --plate-k: var(--ink-k);
    --blend: multiply;

    display: grid;
    isolation: isolate;
    container-type: inline-size;
    font-family: var(--font-sans);
    font-size: 18.4cqi;
    font-stretch: 125%;
    font-weight: 820;
    line-height: 0.8;
    letter-spacing: -0.045em;
    user-select: none;
  }

  .dark .plates {
    --plate-c: #ff3b5c;
    --plate-m: #2bdc8a;
    --plate-y: #3b7bff;
    --blend: screen;
  }

  .plate {
    grid-area: 1 / 1;
    padding: 0.04em 0 0.13em;
    color: var(--plate);
    mix-blend-mode: var(--blend);
    transform: translate3d(
      calc(var(--dx, 0) * var(--fx) * 1px),
      calc(var(--dy, 0) * var(--fy) * 1px),
      0
    );
    animation: register 1.25s var(--vf-ease) both;
    animation-delay: calc(0.12s + var(--n) * 0.1s);
  }

  .c {
    --plate: var(--plate-c);
    --fx: 16;
    --fy: 7;
    --from: -0.07em 0.035em;
  }

  .m {
    --plate: var(--plate-m);
    --fx: -12;
    --fy: 11;
    --from: 0.06em -0.045em;
  }

  .y {
    --plate: var(--plate-y);
    --fx: 7;
    --fy: -13;
    --from: 0.025em 0.07em;
  }

  /* The key plate is the reference. It does not move with the pointer. */
  .k {
    --plate: var(--plate-k);
    --fx: 0;
    --fy: 0;
    --from: 0 0;
  }

  @keyframes register {
    from {
      opacity: 0;
      translate: var(--from);
    }

    35% {
      opacity: 1;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .plate {
      animation: none;
    }
  }
</style>
