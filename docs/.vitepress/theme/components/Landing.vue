<script setup lang="ts">
  import {
    ArrowUpRight,
    Bot,
    Check,
    Copy,
    FlaskConical,
    LayoutDashboard,
    Library,
    Rocket,
    VolumeX,
    WandSparkles,
  } from 'lucide-vue-next';
  import { onBeforeUnmount, onMounted, ref, watchEffect } from 'vue';

  import { useReveal } from '../reveal';
  import LibraryTable from './LibraryTable.vue';
  import ReportTerminal from './ReportTerminal.vue';
  import SilentDemo from './SilentDemo.vue';
  import VaporScene from './VaporScene.vue';

  const COMMAND = 'npx vaporfit';
  const COPIED_MS = 1600;

  // The letters of "vapor" go in and out of view. The letters of "fit" do not move.
  const LETTERS = [...'vaporfit'].map((letter, index) => ({ letter, vapor: index < 5 }));

  const FEATURES = [
    {
      icon: VolumeX,
      title: 'Finds silent failures',
      text: 'A lost listener gives no error and no warning. For a finding in a component, the report shows the file, the line and the rule.',
    },
    {
      icon: Library,
      title: 'Knows the libraries',
      text: 'The <a href="/libraries">library table</a> has the verified version, the tests and the known broken features of each library.',
    },
    {
      icon: FlaskConical,
      title: 'Shows the evidence',
      text: 'A row gets its data from a probe in <code>repros/</code>, a maintainer text or an issue link. The <a href="/upstream">upstream reports</a> have the steps.',
    },
    {
      icon: WandSparkles,
      title: 'Edits the ready components',
      text: '<code>vaporfit fix</code> prints the changes. <code>--write</code> writes them only when the app already installs <code>vaporInteropPlugin</code>.',
    },
    {
      icon: LayoutDashboard,
      title: 'Opens a local report',
      text: '<code>vaporfit ui</code> opens the report in a browser. <code>vaporfit report</code> writes the same page as static files.',
    },
    {
      icon: Bot,
      title: 'Works with agents',
      text: '<code>vaporfit mcp</code> serves three read-only tools over stdio. <code>--json</code> prints the report as JSON.',
    },
  ];

  const PAGES = [
    { to: '/guide/', title: 'Get started', text: 'The commands, the options and the exit codes.' },
    { to: '/libraries', title: 'Libraries', text: 'The known broken features of each library.' },
    { to: '/rules', title: 'Rules', text: 'Each rule, with the failure type and the sources.' },
    {
      to: '/upstream/',
      title: 'Upstream reports',
      text: 'The steps and the cause of each failure.',
    },
  ];

  // True while the sky is behind the header. The header then uses light text on the dark sky.
  // The table card is light, so the header goes back to its normal colors when the card is under it.
  const card = ref<HTMLElement | null>(null);
  const overHero = ref(true);

  function measure(): void {
    overHero.value = (card.value?.getBoundingClientRect().top ?? 0) > 64;
  }

  watchEffect(() => {
    if (!import.meta.env.SSR) {
      document.documentElement.toggleAttribute('data-vf-hero', overHero.value);
    }
  });

  onMounted(() => {
    measure();
    addEventListener('scroll', measure, { passive: true });
  });

  onBeforeUnmount(() => {
    removeEventListener('scroll', measure);
    document.documentElement.removeAttribute('data-vf-hero');
  });

  const copied = ref(false);

  async function copy(): Promise<void> {
    await navigator.clipboard.writeText(COMMAND);
    copied.value = true;
    setTimeout(() => {
      copied.value = false;
    }, COPIED_MS);
  }

  const pitch = ref<HTMLElement | null>(null);
  const pitchReveal = useReveal(pitch);
  const report = ref<HTMLElement | null>(null);
  const features = ref<HTMLElement | null>(null);
  const pages = ref<HTMLElement | null>(null);
  const reportReveal = useReveal(report);
  const featuresReveal = useReveal(features);
  const pagesReveal = useReveal(pages);
</script>

<template>
  <div class="landing">
    <section class="hero">
      <VaporScene />
      <div class="vf-container">
        <div class="hero-body">
          <h1 class="title vf-display">Which Vue libraries work in Vapor mode?</h1>
          <p class="lead">
            Each label comes from a probe in the vaporfit repository: the same case as a VDOM
            component and as a Vapor component, compared in Chrome. Unproven means
            <code>unknown</code>.
          </p>
          <div
            ref="card"
            class="table-card"
          >
            <LibraryTable />
          </div>
        </div>
      </div>
    </section>

    <div class="vf-container">
      <section
        ref="pitch"
        class="block-pitch"
        :data-reveal="pitchReveal"
      >
        <h2
          class="word"
          aria-label="vaporfit"
        >
          <span
            v-for="(item, index) in LETTERS"
            :key="index"
            :class="{ vapor: item.vapor }"
            :style="{ '--i': index }"
            aria-hidden="true"
            >{{ item.letter }}</span
          >
        </h2>
        <p class="tag vf-display vf-r">Check your own project</p>
        <p
          class="copy vf-r"
          style="--i: 1"
        >
          Vue 3.6 can compile a component that has <code>vapor</code> and print nothing when a
          feature is skipped. vaporfit checks the components in a project and reports the problems
          it knows about.
        </p>
        <div
          class="actions vf-r"
          style="--i: 2"
        >
          <a
            href="/guide/"
            class="pill pill-main"
          >
            <Rocket class="size-4" />
            Get started
          </a>
          <button
            type="button"
            class="pill pill-code"
            @click="copy"
          >
            <code>{{ COMMAND }}</code>
            <component
              :is="copied ? Check : Copy"
              class="size-4"
            />
            <span
              class="sr-only"
              aria-live="polite"
              >{{ copied ? 'Copied' : 'Copy the command' }}</span
            >
          </button>
        </div>
      </section>

      <section class="block-demo">
        <h2 class="heading">The same button, with and without vapor</h2>
        <SilentDemo>
          <p class="m-0">
            This is an illustration of the probe <code>repros/reka-ui-as-child</code>. It does not
            run Reka UI. The two components have the same content. The only difference is the
            <code>vapor</code> attribute on <code>&lt;script setup&gt;</code>.
          </p>
          <p class="mt-2 mb-0">
            The VDOM button has <code>aria-haspopup="dialog"</code>, and a click opens the dialog.
            With Vue 3.6.0-rc.14 or older, the Vapor button has no attributes and no listener. A
            click does nothing. The console is empty. There is no Vue warning. Vue 3.6.0-rc.15 fixes
            this, and vaporfit names that version in the finding.
            <a
              href="/upstream/reka-ui-as-child"
              class="text-brand underline underline-offset-4"
            >
              Read the Reka UI report
            </a>
          </p>
        </SilentDemo>
      </section>

      <section
        ref="report"
        class="block-report"
        :data-reveal="reportReveal"
      >
        <div>
          <h2 class="heading vf-r">The report shows the place</h2>
          <p
            class="copy vf-r"
            style="--i: 1"
          >
            For a finding in a component, the report shows the file, the line and the rule. Some
            findings also show a chain of components.
          </p>
          <p
            class="copy vf-r"
            style="--i: 2"
          >
            "ready" means that vaporfit found no known problem. It does not test behavior.
          </p>
        </div>
        <ReportTerminal />
      </section>

      <section
        ref="features"
        class="block-features"
        :data-reveal="featuresReveal"
      >
        <h2 class="heading vf-r">What vaporfit does</h2>
        <ul class="features">
          <li
            v-for="(feature, index) in FEATURES"
            :key="feature.title"
            class="vf-r"
            :style="{ '--i': index + 1 }"
          >
            <component
              :is="feature.icon"
              class="text-brand size-6"
            />
            <h3>{{ feature.title }}</h3>
            <!-- eslint-disable-next-line vue/no-v-html -->
            <p v-html="feature.text" />
          </li>
        </ul>
      </section>

      <section
        ref="pages"
        class="block-pages"
        :data-reveal="pagesReveal"
      >
        <h2 class="heading vf-r">Read the pages</h2>
        <ul class="pages">
          <li
            v-for="(page, index) in PAGES"
            :key="page.to"
            class="vf-r"
            :style="{ '--i': index + 1 }"
          >
            <a :href="page.to">
              <span class="vf-display">{{ page.title }}</span>
              <span>{{ page.text }}</span>
              <ArrowUpRight class="arrow size-5" />
            </a>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<style scoped>
  .landing {
    font-family: var(--font-sans);
  }

  .vf-container {
    max-width: 80rem;
    padding-inline: 1.5rem;
    margin-inline: auto;
  }

  @media (min-width: 48rem) {
    .vf-container {
      padding-inline: 2.5rem;
    }
  }

  /* The hero goes up behind the header, which has no background at the top of the page. */
  .hero {
    position: relative;
    isolation: isolate;
    display: flex;
    min-height: 100svh;
    margin-top: -4rem;
    padding-top: 4rem;
    align-items: center;
    color: #fff;
  }

  /* The hero is a flex box. Its content must not grow wider than the screen. */
  .hero > .vf-container {
    flex: 1;
    min-width: 0;
  }

  .hero-body {
    width: 100%;
    padding-block: 5rem 8rem;
    text-align: center;
  }

  .title {
    max-width: 52rem;
    margin: 0 auto;
    font-size: clamp(2rem, 4.6vw, 3.5rem);
    font-weight: 500;
    line-height: 1.05;
    letter-spacing: -0.02em;
    color: #fff;
    text-shadow: 0 0 60px rgb(255 220 170 / 0.3);
    animation: vf-rise 0.9s var(--vf-ease) 0.1s both;
  }

  /* The table is on a solid card, so it reads the same on the sky in each theme. */
  .table-card {
    max-width: 68rem;
    margin: 2.5rem auto 0;
    padding: 1rem;
    text-align: left;
    background: var(--background);
    border: 1px solid rgb(255 255 255 / 0.2);
    border-radius: 1.5rem;
    box-shadow: 0 30px 80px -20px rgb(13 16 48 / 0.55);
    animation: vf-rise 0.9s var(--vf-ease) 0.35s both;
  }

  @media (max-width: 40rem) {
    .hero > .vf-container {
      padding-inline: 0.75rem;
    }

    .table-card {
      padding: 0.6rem;
      border-radius: 1.1rem;
    }
  }

  @media (min-width: 48rem) {
    .table-card {
      padding: 1.5rem;
    }
  }

  .block-pitch {
    padding-block: 6rem 3rem;
    text-align: center;
  }

  .word {
    margin: 0;
    font-size: clamp(4.5rem, 21vw, 19rem);
    font-weight: 600;
    font-variation-settings:
      'SOFT' 100,
      'WONK' 0;
    padding-bottom: 0.13em;
    line-height: 1.02;
    letter-spacing: -0.04em;
    color: var(--foreground);
  }

  /* When the block comes into view, each letter comes out of the vapor. */
  .word span {
    display: inline-block;
  }

  [data-reveal='out'] .word span {
    opacity: 0;
  }

  [data-reveal='in'] .word span {
    animation: condense 1.5s var(--vf-ease) both;
    animation-delay: calc(0.15s + var(--i) * 80ms);
  }

  [data-reveal='in'] .word .vapor {
    animation:
      condense 1.5s var(--vf-ease) both,
      shimmer 7s ease-in-out infinite;
    animation-delay: calc(0.15s + var(--i) * 80ms), calc(2.4s + var(--i) * 0.5s);
  }

  @keyframes condense {
    from {
      opacity: 0;
      filter: blur(24px);
      transform: translateY(0.18em) scale(1.1);
    }
  }

  @keyframes shimmer {
    50% {
      opacity: 0.55;
      filter: blur(3px);
      transform: translateY(-0.04em);
    }
  }

  .tag {
    margin: 0.5rem 0 0;
    font-size: clamp(1.5rem, 3.4vw, 2.5rem);
    font-weight: 400;
    line-height: 1.15;
    color: var(--foreground);
  }

  .block-pitch .copy {
    margin-inline: auto;
  }

  .lead {
    max-width: 38rem;
    margin: 1.25rem auto 0;
    font-size: 1.0625rem;
    line-height: 1.65;
    color: rgb(255 255 255 / 0.9);
    text-shadow: 0 1px 12px rgb(13 16 48 / 0.45);
    animation: vf-rise 0.9s var(--vf-ease) 0.2s both;
  }

  .lead code {
    font-size: 0.95em;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    justify-content: center;
    margin-top: 2.25rem;
  }

  .pill {
    display: inline-flex;
    gap: 0.6rem;
    align-items: center;
    height: 3rem;
    padding-inline: 1.4rem;
    font-size: 0.9375rem;
    font-weight: 500;
    color: var(--foreground);
    cursor: pointer;
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 999px;
    transition:
      background-color 0.2s,
      transform 0.2s var(--vf-ease);
  }

  .pill:hover {
    background: var(--accent);
    transform: translateY(-2px);
  }

  .pill:focus-visible {
    outline: 2px solid var(--ring);
    outline-offset: 3px;
  }

  .pill-main {
    color: var(--background);
    background: var(--foreground);
    border-color: var(--foreground);
  }

  .pill-main:hover {
    background: color-mix(in oklab, var(--foreground) 85%, var(--background));
  }

  .pill-code code {
    font-size: 0.875rem;
  }

  .heading {
    margin: 0;
    font-size: clamp(1.75rem, 3.6vw, 2.75rem);
    font-weight: 500;
    line-height: 1.1;
    color: var(--foreground);
  }

  .copy {
    max-width: 34rem;
    margin: 1rem 0 0;
    line-height: 1.7;
    color: var(--muted-foreground);
  }

  .block-demo {
    max-width: 60rem;
    padding-block: 2rem 5rem;
    margin-inline: auto;
  }

  .block-demo .heading {
    margin-bottom: 1.75rem;
    text-align: center;
  }

  .block-report {
    display: grid;
    gap: 2.5rem;
    align-items: center;
    padding-block: 5rem;
  }

  /* A long report line scrolls in the terminal and does not make the page wide. */
  .block-report > * {
    min-width: 0;
  }

  .block-features,
  .block-pages {
    padding-block: 5rem;
  }

  .features {
    display: grid;
    gap: 2.5rem 3rem;
    padding: 0;
    margin: 2.5rem 0 0;
    list-style: none;
  }

  .features li {
    padding-top: 1.5rem;
    border-top: 1px solid var(--border);
  }

  .features h3 {
    margin: 0.9rem 0 0.4rem;
    font-size: 1.0625rem;
    font-weight: 600;
    color: var(--foreground);
  }

  .features p {
    margin: 0;
    line-height: 1.65;
    color: var(--muted-foreground);
  }

  .features :deep(a) {
    color: var(--brand);
    text-decoration: underline;
    text-underline-offset: 4px;
  }

  .features :deep(code),
  .copy code {
    padding: 0.1em 0.35em;
    font-size: 0.875em;
    background: var(--muted);
    border: 1px solid var(--border);
    border-radius: 0.375rem;
  }

  .pages {
    padding: 0;
    margin: 2rem 0 0;
    list-style: none;
    border-top: 1px solid var(--border);
  }

  .pages a {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 0.25rem 1rem;
    align-items: center;
    padding: 1.4rem 0.25rem;
    color: var(--muted-foreground);
    border-bottom: 1px solid var(--border);
    transition:
      padding 0.3s var(--vf-ease),
      color 0.2s;
  }

  .pages a span:first-child {
    grid-row: 1;
    grid-column: 1;
    font-size: clamp(1.375rem, 2.6vw, 2rem);
    color: var(--foreground);
  }

  .pages a span:nth-child(2) {
    grid-row: 2;
    grid-column: 1;
  }

  .pages .arrow {
    grid-row: 1 / span 2;
    grid-column: 2;
    transition: transform 0.3s var(--vf-ease);
  }

  .pages a:hover,
  .pages a:focus-visible {
    padding-inline: 1rem 0.25rem;
    color: var(--foreground);
  }

  .pages a:hover .arrow,
  .pages a:focus-visible .arrow {
    color: var(--brand);
    transform: translate(3px, -3px);
  }

  @media (min-width: 48rem) {
    .features {
      grid-template-columns: repeat(2, 1fr);
    }

    .pages a {
      grid-template-columns: 16rem 1fr auto;
    }

    .pages a span:nth-child(2) {
      grid-row: 1;
      grid-column: 2;
    }

    .pages .arrow {
      grid-row: 1;
      grid-column: 3;
    }
  }

  @media (min-width: 64rem) {
    .block-report {
      grid-template-columns: 5fr 7fr;
      gap: 4rem;
    }

    .features {
      grid-template-columns: repeat(3, 1fr);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    [data-reveal] .word span,
    [data-reveal] .word .vapor,
    .title,
    .lead,
    .table-card {
      animation: none;
    }

    .pill,
    .pages a,
    .pages .arrow {
      transition: none;
    }
  }
</style>
