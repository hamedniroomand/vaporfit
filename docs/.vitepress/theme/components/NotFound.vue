<script setup lang="ts">
  // The page for an address that does not exist: Plume is in the fog, in a piece of night sky,
  // so the pale cloud shows in the light theme too.
  import Plume from './forecast/Plume.vue';
</script>

<template>
  <div class="not-found">
    <div class="sky">
      <Plume
        mood="fog"
        :size="132"
        alive
      />
    </div>
    <p class="code">404</p>
    <h1 class="title vf-display">Fog. This page does not exist.</h1>
    <p class="text">The address may be old, or it may have a typo.</p>
    <div class="links">
      <a
        class="home"
        href="/"
        >Go to the home page</a
      >
      <a href="/libraries/">See the libraries</a>
    </div>
  </div>
</template>

<style scoped>
  .not-found {
    display: grid;
    justify-items: center;
    padding: 6rem 1.5rem 8rem;
    text-align: center;
  }

  .sky {
    display: grid;
    width: 13.5rem;
    aspect-ratio: 1;
    place-items: center;
    background:
      radial-gradient(1.2px 1.2px at 22% 28%, #fff, transparent),
      radial-gradient(1px 1px at 74% 20%, rgb(255 255 255 / 0.8), transparent),
      radial-gradient(1px 1px at 82% 62%, rgb(255 255 255 / 0.6), transparent),
      radial-gradient(1px 1px at 16% 66%, rgb(255 255 255 / 0.5), transparent),
      radial-gradient(70% 45% at 50% 100%, rgb(245 166 35 / 0.28), transparent),
      linear-gradient(180deg, #100d29, #2a1f55 70%, #4a2d5e);
    border-radius: 50%;
    box-shadow:
      0 30px 60px -30px rgb(16 13 41 / 0.6),
      inset 0 0 0 1px rgb(255 255 255 / 0.08);
  }

  .code {
    margin: 1.25rem 0 0;
    font-family: var(--font-mono);
    font-size: 0.8125rem;
    letter-spacing: 0.08em;
    color: var(--faint);
  }

  .title {
    margin: 0.5rem 0 0;
    font-size: clamp(1.75rem, 4vw, 2.5rem);
    font-weight: 650;
    line-height: 1.15;
    color: var(--foreground);
  }

  .text {
    margin: 0.75rem 0 0;
    color: var(--muted-foreground);
  }

  .links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    justify-content: center;
    margin-top: 1.75rem;
  }

  .links a {
    display: inline-flex;
    align-items: center;
    height: 2.75rem;
    padding: 0 1.2rem;
    font-weight: 600;
    color: var(--foreground);
    text-decoration: none;
    border: 1px solid var(--border);
    border-radius: 999px;
    transition:
      border-color 0.2s ease,
      transform 0.16s var(--vf-ease);
  }

  .links a:hover {
    border-color: color-mix(in oklab, var(--vf-lantern) 60%, transparent);
  }

  .links a:active {
    transform: scale(0.97);
  }

  .links .home {
    color: #2a1406;
    background: var(--vf-lantern);
    border-color: var(--vf-lantern);
  }

  @media (prefers-reduced-motion: reduce) {
    .links a {
      transition: none;
    }
  }
</style>
