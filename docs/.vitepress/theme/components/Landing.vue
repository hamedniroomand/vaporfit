<script setup lang="ts">
  // The home page. It is a proof sheet: crop marks on each frame, registration marks on the
  // rules, a control strip of the inks, and a slug line with the data of this build.
  import { version } from '../../../../package.json';
  import table from '../../data/libraries.json';
  import probeCount from '../../data/probe-count.md?raw';
  import ColorBar from './ColorBar.vue';
  import CopyCommand from './CopyCommand.vue';
  import LibraryTable from './LibraryTable.vue';
  import PlateWord from './PlateWord.vue';
  import ReportProof from './ReportProof.vue';
  import SilentDemo from './SilentDemo.vue';

  const COMMAND = 'npx vaporfit';
  const libraries = table.rows.length;
  const probes = Number(probeCount.trim());

  // `figure` is a command, or a number with its unit.
  const FEATURES: {
    title: string;
    text: string;
    command?: string;
    count?: { value: number; unit: string };
  }[] = [
    {
      title: 'Finds silent failures',
      text: 'A lost listener gives no error and no warning. For a finding in a component, the report shows the file, the line and the rule.',
      command: 'npx vaporfit',
    },
    {
      title: 'Knows the libraries',
      text: 'The <a href="/libraries/">library table</a> has the verified version, the tests and the known broken features of each library.',
      count: { value: libraries, unit: 'libraries' },
    },
    {
      title: 'Shows the evidence',
      text: 'A row gets its data from a probe in <code>repros/</code>, a maintainer text or an issue link. The <a href="/upstream/">upstream reports</a> have the steps.',
      count: { value: probes, unit: 'probes' },
    },
    {
      title: 'Edits the ready components',
      text: '<code>vaporfit fix</code> prints the changes. <code>--write</code> writes them only when the app already installs <code>vaporInteropPlugin</code>.',
      command: 'vaporfit fix --write',
    },
    {
      title: 'Opens a local report',
      text: '<code>vaporfit ui</code> opens the report in a browser. <code>vaporfit report</code> writes the same page as static files.',
      command: 'vaporfit ui',
    },
    {
      title: 'Works with agents',
      text: '<code>vaporfit mcp</code> serves three read-only tools over stdio. <code>--json</code> prints the report as JSON.',
      command: 'vaporfit mcp',
    },
  ];

  const PAGES = [
    { to: '/guide/', title: 'Get started', text: 'The commands, the options and the exit codes.' },
    { to: '/libraries/', title: 'Libraries', text: 'The known broken features of each library.' },
    { to: '/rules', title: 'Rules', text: 'Each rule, with the failure type and the sources.' },
    {
      to: '/upstream/',
      title: 'Upstream reports',
      text: 'The steps and the cause of each failure.',
    },
  ];

  const SLUG = [
    { name: 'vaporfit', value: version },
    { name: 'Vue', value: table.toolVue },
    { name: 'Data', value: table.builtOn },
    { name: 'Libraries', value: String(libraries) },
    { name: 'Probes', value: String(probes) },
  ];
</script>

<template>
  <div class="landing">
    <section
      class="hero container"
      aria-labelledby="vf-title"
    >
      <div
        class="trim"
        aria-hidden="true"
      >
        <span class="vf-reg" />
        <span class="trim-line" />
        <ColorBar />
        <span class="trim-line" />
        <span class="vf-reg" />
      </div>
      <PlateWord />
      <div class="intro">
        <h1
          id="vf-title"
          class="title vf-display"
        >
          Which Vue libraries work in Vapor mode?
        </h1>
        <div class="intro-side">
          <p class="lead">
            Each label comes from a probe in the vaporfit repository: the same case as a VDOM
            component and as a Vapor component, compared in Chrome. Unproven means
            <code>unknown</code>.
          </p>
          <div class="actions">
            <a
              href="/guide/"
              class="button"
              >Get started</a
            >
            <CopyCommand :command="COMMAND" />
          </div>
        </div>
      </div>
      <LibraryTable />
    </section>

    <div class="container">
      <div class="vf-rule"><span class="vf-reg" /></div>
    </div>

    <section
      class="section container"
      aria-labelledby="vf-demo"
    >
      <div class="section-head">
        <h2
          id="vf-demo"
          class="heading vf-display"
        >
          The same button, with and without vapor
        </h2>
        <p class="copy">
          The only difference is the <code>vapor</code> attribute on
          <code>&lt;script setup&gt;</code>. Click each button.
        </p>
      </div>
      <SilentDemo>
        <p class="m-0">
          This is an illustration of the probe <code>repros/reka-ui-as-child</code>. It does not run
          Reka UI. The two components have the same content. The only difference is the
          <code>vapor</code> attribute on <code>&lt;script setup&gt;</code>.
        </p>
        <p class="mt-2 mb-0">
          The VDOM button has <code>aria-haspopup="dialog"</code>, and a click opens the dialog.
          With Vue 3.6.0-rc.14 or older, the Vapor button has no attributes and no listener. A click
          does nothing. The console is empty. There is no Vue warning. Vue 3.6.0-rc.15 fixes this,
          and vaporfit names that version in the finding.
          <a href="/upstream/reka-ui-as-child">Read the Reka UI report</a>
        </p>
      </SilentDemo>
    </section>

    <div class="container">
      <div class="vf-rule"><span class="vf-reg" /></div>
    </div>

    <section
      class="section container"
      aria-labelledby="vf-report"
    >
      <div class="section-head">
        <h2
          id="vf-report"
          class="heading vf-display"
        >
          The report shows the place
        </h2>
        <div class="copy">
          <p>
            For a finding in a component, the report shows the file, the line and the rule. Some
            findings also show a chain of components.
          </p>
          <p>"ready" means that vaporfit found no known problem. It does not test behavior.</p>
        </div>
      </div>
      <ReportProof />
    </section>

    <div class="container">
      <div class="vf-rule"><span class="vf-reg" /></div>
    </div>

    <section
      class="section container"
      aria-labelledby="vf-does"
    >
      <div class="section-head">
        <h2
          id="vf-does"
          class="heading vf-display"
        >
          What vaporfit does
        </h2>
      </div>
      <ul class="ticket">
        <li
          v-for="feature in FEATURES"
          :key="feature.title"
        >
          <h3 class="vf-display">{{ feature.title }}</h3>
          <!-- eslint-disable-next-line vue/no-v-html -->
          <p v-html="feature.text" />
          <div class="figure">
            <code v-if="feature.command">{{ feature.command }}</code>
            <template v-else-if="feature.count">
              <span class="count vf-display">{{ feature.count.value }}</span>
              <span class="unit">{{ feature.count.unit }}</span>
            </template>
          </div>
        </li>
      </ul>
    </section>

    <div class="container">
      <div class="vf-rule"><span class="vf-reg" /></div>
    </div>

    <section
      class="section container"
      aria-labelledby="vf-pages"
    >
      <div class="section-head">
        <h2
          id="vf-pages"
          class="heading vf-display"
        >
          Read the pages
        </h2>
      </div>
      <ul class="contents">
        <li
          v-for="page in PAGES"
          :key="page.to"
        >
          <a :href="page.to">
            <span class="entry vf-display">{{ page.title }}</span>
            <span
              class="leader"
              aria-hidden="true"
            />
            <span class="path">{{ page.to }}</span>
            <span class="about">{{ page.text }}</span>
          </a>
        </li>
      </ul>
    </section>

    <section
      class="close"
      aria-labelledby="vf-close"
    >
      <div
        class="halftone"
        aria-hidden="true"
      >
        <span />
      </div>
      <div class="close-body container">
        <div>
          <h2
            id="vf-close"
            class="heading vf-display"
          >
            Check your own project
          </h2>
          <p class="copy">
            Vue 3.6 can compile a component that has <code>vapor</code> and print nothing when a
            feature is skipped. vaporfit checks the components in a project and reports the problems
            it knows about.
          </p>
        </div>
        <div class="close-actions">
          <CopyCommand
            :command="COMMAND"
            large
          />
          <a
            href="/guide/"
            class="button"
            >Get started</a
          >
        </div>
      </div>
    </section>

    <div class="container">
      <footer class="slug">
        <span
          class="vf-reg"
          aria-hidden="true"
        />
        <dl>
          <div
            v-for="item in SLUG"
            :key="item.name"
          >
            <dt>{{ item.name }}</dt>
            <dd>{{ item.value }}</dd>
          </div>
        </dl>
        <ColorBar />
        <span
          class="vf-reg"
          aria-hidden="true"
        />
      </footer>
    </div>
  </div>
</template>

<style scoped>
  .landing {
    overflow-x: clip;
    font-family: var(--font-sans);
    color: var(--foreground);
  }

  .container {
    max-width: 80rem;
    padding-inline: 1.25rem;
    margin-inline: auto;
  }

  @media (min-width: 48rem) {
    .container {
      padding-inline: 2.5rem;
    }
  }

  .landing code,
  .ticket p :deep(code) {
    padding: 0.1em 0.35em;
    font-family: var(--font-mono);
    font-size: 0.86em;
    background: var(--muted);
    border: 1px solid var(--border);
    border-radius: 3px;
  }

  .figure code {
    padding: 0.2em 0.5em;
  }

  .ticket p :deep(a) {
    color: var(--brand);
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 0.22em;
  }

  .ticket p :deep(a:hover) {
    text-decoration-thickness: 2px;
  }

  /* The hero: the trim line, the name in four plates, the question and the table. */
  .hero {
    padding-top: 1.5rem;
    padding-bottom: 5rem;
  }

  .trim {
    display: flex;
    gap: 0.75rem;
    align-items: center;
    margin-bottom: 1.25rem;
    color: var(--mark);
  }

  .trim .vf-reg {
    font-size: 1.125rem;
  }

  .trim-line {
    flex: 1;
    height: 1px;
    background: currentcolor;
    opacity: 0.35;
  }

  .intro {
    display: grid;
    gap: 1.5rem 3rem;
    align-items: end;
    padding-top: 2rem;
    margin-top: 1.75rem;
    margin-bottom: 3.5rem;
    border-top: 1.5px solid var(--foreground);
  }

  .title {
    max-width: 15ch;
    margin: 0;
    font-size: clamp(2.25rem, 5.2vw, 4rem);
    font-stretch: 115%;
    font-weight: 750;
    line-height: 0.98;
    letter-spacing: -0.035em;
  }

  .lead {
    max-width: 34rem;
    margin: 0;
    font-size: 1.0625rem;
    line-height: 1.6;
    color: var(--muted-foreground);
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    margin-top: 1.5rem;
  }

  .button {
    display: inline-flex;
    align-items: center;
    height: 2.75rem;
    padding-inline: 1.25rem;
    font-size: 0.9375rem;
    font-weight: 650;
    color: var(--background);
    text-decoration: none;
    background: var(--foreground);
    border-radius: 4px;
    transition:
      background-color 0.2s ease,
      transform 0.16s var(--vf-ease);
  }

  .button:hover {
    background: var(--brand);
  }

  .button:active {
    transform: scale(0.97);
  }

  .button:focus-visible {
    outline: 2px solid var(--ring);
    outline-offset: 3px;
  }

  @media (min-width: 64rem) {
    .intro {
      grid-template-columns: 7fr 5fr;
    }
  }

  /* A section: a wide heading at the left, and the short text at the right. */
  .section {
    padding-block: 5rem 5.5rem;
  }

  .section-head {
    display: grid;
    gap: 1rem 3rem;
    align-items: end;
    margin-bottom: 2.75rem;
  }

  @media (min-width: 64rem) {
    .section-head {
      grid-template-columns: 7fr 5fr;
    }
  }

  .heading {
    max-width: 18ch;
    margin: 0;
    font-size: clamp(1.875rem, 3.6vw, 2.75rem);
    font-stretch: 115%;
    font-weight: 750;
    line-height: 1.02;
    letter-spacing: -0.03em;
  }

  .copy {
    max-width: 34rem;
    margin: 0;
    line-height: 1.65;
    color: var(--muted-foreground);
  }

  .copy p {
    margin: 0;
  }

  .copy p + p {
    margin-top: 0.75rem;
  }

  /* What vaporfit does: the rows of a job ticket. */
  .ticket {
    padding: 0;
    margin: 0;
    list-style: none;
    border-top: 1.5px solid var(--foreground);
  }

  .ticket li {
    display: grid;
    gap: 0.5rem 2rem;
    padding-block: 1.5rem;
    border-bottom: 1px solid var(--border);
  }

  .ticket h3 {
    margin: 0;
    font-size: 1.1875rem;
    font-stretch: 112%;
    font-weight: 700;
    line-height: 1.3;
  }

  .ticket p {
    max-width: 38rem;
    margin: 0;
    line-height: 1.65;
    color: var(--muted-foreground);
  }

  .figure {
    display: flex;
    gap: 0.45rem;
    align-items: baseline;
  }

  .figure code {
    font-size: 0.8125rem;
    color: var(--foreground);
    white-space: nowrap;
  }

  .count {
    font-size: 2rem;
    font-stretch: 125%;
    font-weight: 750;
    line-height: 1;
    letter-spacing: -0.03em;
  }

  .unit {
    font-size: 0.875rem;
    color: var(--muted-foreground);
  }

  @media (min-width: 56rem) {
    .ticket li {
      grid-template-columns: 15rem 1fr 13rem;
      align-items: baseline;
    }

    .figure {
      justify-content: flex-end;
    }
  }

  /* Read the pages: a table of contents with dot leaders. */
  .contents {
    padding: 0;
    margin: 0;
    list-style: none;
    border-top: 1.5px solid var(--foreground);
  }

  .contents a {
    display: grid;
    grid-template-columns: auto 1fr auto;
    gap: 0.35rem 1rem;
    align-items: baseline;
    padding-block: 1.35rem;
    color: inherit;
    text-decoration: none !important;
    border-bottom: 1px solid var(--border);
  }

  .entry {
    font-size: clamp(1.25rem, 2.4vw, 1.75rem);
    font-stretch: 115%;
    font-weight: 700;
    line-height: 1.1;
    letter-spacing: -0.02em;
    transition: color 0.18s ease;
  }

  .leader {
    align-self: end;
    height: 0.4rem;
    margin-bottom: 0.3rem;
    color: color-mix(in oklab, var(--foreground) 35%, transparent);
    background: radial-gradient(circle, currentcolor 1px, transparent 1.4px) left center / 0.5rem
      0.4rem repeat-x;
    transition: color 0.18s ease;
  }

  .path {
    font-family: var(--font-mono);
    font-size: 0.8125rem;
    color: var(--muted-foreground);
    transition:
      color 0.18s ease,
      transform 0.25s var(--vf-ease);
  }

  .about {
    grid-column: 1 / -1;
    color: var(--muted-foreground);
  }

  .contents a:hover .entry,
  .contents a:focus-visible .entry {
    color: var(--brand);
  }

  .contents a:hover .leader,
  .contents a:focus-visible .leader {
    color: var(--ink-m);
  }

  .contents a:hover .path,
  .contents a:focus-visible .path {
    color: var(--foreground);
    transform: translateX(-0.25rem);
  }

  .contents a:focus-visible {
    outline: 2px solid var(--ring);
    outline-offset: 4px;
  }

  @media (min-width: 56rem) {
    .about {
      grid-column: 1;
    }
  }

  /* The close: the command on a field of magenta halftone. */
  .close {
    position: relative;
    isolation: isolate;
    padding-block: 5.5rem;
    background: var(--card);
    border-block: 1px solid var(--border);
  }

  /*
   * A halftone screen: the dots grow from nothing at the left to large at the right. The span is a
   * soft dot screen over a ramp, made hard with contrast. The group then turns black into magenta.
   * In the dark theme the screen is inverted and the group adds light instead of ink.
   */
  .halftone {
    position: absolute;
    inset: 0 0 0 30%;
    z-index: -1;
    overflow: hidden;
    background: var(--ink-m);
    opacity: 0.7;
    mix-blend-mode: multiply;
  }

  .halftone span {
    position: absolute;
    inset: 0;
    background:
      radial-gradient(closest-side, #000, #fff 150%) 0 0 / 10px 10px,
      linear-gradient(to right, #808080 4%, #000);
    background-blend-mode: screen;
    filter: contrast(24);
    mix-blend-mode: screen;
  }

  /* On a narrow screen the text takes the full width, so the halftone is a band at the foot. */
  @media (max-width: 63.99rem) {
    .close {
      padding-bottom: 8rem;
    }

    .halftone {
      inset: auto 0 0;
      height: 5rem;
    }
  }

  .dark .halftone {
    opacity: 0.55;
    mix-blend-mode: screen;
  }

  .dark .halftone span {
    filter: contrast(24) invert(1);
    mix-blend-mode: multiply;
  }

  .close-body {
    display: grid;
    gap: 2rem 3rem;
    align-items: end;
  }

  .close .copy {
    margin-top: 1rem;
  }

  .close-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    align-items: center;
  }

  .close-actions .button {
    height: 3.5rem;
    padding-inline: 1.5rem;
    font-size: 1rem;
  }

  @media (min-width: 64rem) {
    .close-body {
      grid-template-columns: 7fr 5fr;
    }

    .close-actions {
      justify-content: flex-end;
    }
  }

  /* The slug line: the data of this build, at the foot of the sheet. */
  .slug {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem 1.5rem;
    align-items: center;
    padding-block: 2rem 1rem;
    color: var(--mark);
  }

  .slug dl {
    display: flex;
    flex: 1;
    flex-wrap: wrap;
    gap: 0.5rem 0;
    margin: 0;
  }

  .slug dl > div {
    display: flex;
    gap: 0.4rem;
    padding-inline: 1rem;
    white-space: nowrap;
    font-family: var(--font-mono);
    font-size: 0.6875rem;
    border-left: 1px solid var(--border);
  }

  .slug dl > div:first-child {
    padding-left: 0;
    border-left: 0;
  }

  @media (max-width: 47.99rem) {
    .slug {
      justify-content: space-between;
    }

    .slug dl {
      flex-basis: 100%;
      order: -1;
    }

    .slug dl > div,
    .slug dl > div:first-child {
      padding: 0 1rem 0 0;
      border-left: 0;
    }
  }

  .slug dt {
    color: var(--muted-foreground);
  }

  .slug dd {
    margin: 0;
    color: var(--foreground);
  }

  @media (prefers-reduced-motion: reduce) {
    .button,
    .entry,
    .leader,
    .path {
      transition: none;
    }
  }
</style>
