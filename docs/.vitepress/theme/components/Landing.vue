<script setup lang="ts">
  // The home page. vaporfit is the weather service for Vapor mode. The evening goes down the page:
  // the town at dusk with a light for each library, Plume the cloud that reads the probes, the
  // forecast board at night, and the town asleep before the dawn at the foot of the page.
  import { version } from '../../../../package.json';
  import table from '../../data/libraries.json';
  import probeCount from '../../data/probe-count.md?raw';
  import CopyCommand from './CopyCommand.vue';
  import Barometer from './forecast/Barometer.vue';
  import ForecastHero from './forecast/ForecastHero.vue';
  import NightFooter from './forecast/NightFooter.vue';
  import PlumeSheet from './forecast/PlumeSheet.vue';
  import SkyBand from './forecast/SkyBand.vue';
  import type { Row, Verdict } from './forecast/types';
  import LibraryTable from './LibraryTable.vue';
  import ReportProof from './ReportProof.vue';
  import SilentDemo from './SilentDemo.vue';

  const COMMAND = 'npx vaporfit';
  const rows = table.rows as Row[];
  const libraries = rows.length;
  const probes = Number(probeCount.trim());

  const counts = { ready: 0, partial: 0, blocked: 0, unknown: 0 } satisfies Record<Verdict, number>;
  for (const row of rows) {
    counts[row.interop] += 1;
  }

  // The other commands, under the report.
  const TOOLS = [
    {
      command: 'vaporfit fix --write',
      text: 'Edits the ready components. It writes only when the app already installs <code>vaporInteropPlugin</code>.',
    },
    {
      command: 'vaporfit ui',
      text: 'Opens the report in a browser. <code>vaporfit report</code> writes the same page as static files.',
    },
    {
      command: 'vaporfit mcp',
      text: 'Serves three read-only tools to an agent over stdio. <code>--json</code> prints the report as JSON.',
    },
  ];

  const PAGES = [
    { to: '/guide/', title: 'Guide' },
    { to: '/libraries/', title: 'Libraries' },
    { to: '/rules', title: 'Rules' },
    { to: '/upstream/', title: 'Upstream reports' },
  ];

  // The data of this build, at the foot of the page.
  const STATION = [
    { name: 'vaporfit', value: version },
    { name: 'Vue', value: table.toolVue },
    { name: 'Data', value: table.builtOn },
    { name: 'Libraries', value: String(libraries) },
    { name: 'Probes', value: String(probes) },
  ];
</script>

<template>
  <div class="landing">
    <ForecastHero
      :rows="rows"
      :tool-vue="table.toolVue"
    >
      <h1 class="title vf-display">Which Vue libraries work in Vapor&nbsp;mode?</h1>
      <p class="lead">
        Vapor mode skips some library features with no error and no warning. vaporfit checks your
        components and shows what will silently break.
      </p>
      <div class="actions">
        <a
          href="/guide/"
          class="button"
          >Get started</a
        >
        <CopyCommand :command="COMMAND" />
      </div>
    </ForecastHero>

    <PlumeSheet />

    <SkyBand kind="fog" />

    <section
      class="section container"
      aria-labelledby="vf-weather"
    >
      <div class="weather">
        <Barometer :counts="counts" />
        <div class="section-head">
          <h2
            id="vf-weather"
            class="heading vf-display"
          >
            Four kinds of weather
          </h2>
          <p class="copy">
            Each label comes from a probe in the vaporfit repository: the same case as a VDOM
            component and as a Vapor component, compared in Chrome. When the probes do not test
            enough of a library yet, the forecast is fog.
          </p>
        </div>
      </div>
    </section>

    <section
      class="section container"
      aria-labelledby="vf-board"
    >
      <div class="section-head">
        <h2
          id="vf-board"
          class="heading vf-display"
        >
          Tonight&rsquo;s forecast board
        </h2>
        <p class="copy">
          {{ libraries }} libraries for Vue {{ table.toolVue }}, each with an interop label and a
          pure label. Open a library for the tests and the known broken features.
        </p>
      </div>
      <LibraryTable
        :limit="8"
        perch
      />
    </section>

    <SkyBand kind="hills" />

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
        <p class="copy">Click both buttons. Then look at the HTML and the console.</p>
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

    <SkyBand kind="stars" />

    <section
      class="section container"
      aria-labelledby="vf-report"
    >
      <div class="split">
        <div class="section-head">
          <h2
            id="vf-report"
            class="heading vf-display"
          >
            It points to the place
          </h2>
          <p class="copy">
            For a finding in a component, the report shows the file, the line and the rule. Some
            findings also show a chain of components.
          </p>
          <ul class="tools">
            <li
              v-for="tool in TOOLS"
              :key="tool.command"
            >
              <code class="tool-command">{{ tool.command }}</code>
              <!-- eslint-disable-next-line vue/no-v-html -->
              <p v-html="tool.text" />
            </li>
          </ul>
        </div>
        <ReportProof />
      </div>
    </section>

    <NightFooter>
      <h2
        id="vf-close"
        class="close-title vf-display"
      >
        Check your own project
      </h2>
      <p class="close-copy">
        vaporfit checks the components in your project and reports the problems it knows about, with
        the file, the line and the rule.
      </p>
      <div class="actions">
        <a
          href="/guide/"
          class="button"
          >Get started</a
        >
        <CopyCommand :command="COMMAND" />
      </div>
      <nav
        class="pages"
        aria-label="Documentation"
      >
        <a
          v-for="page in PAGES"
          :key="page.to"
          :href="page.to"
          >{{ page.title }}</a
        >
      </nav>
      <dl class="station">
        <div
          v-for="item in STATION"
          :key="item.name"
        >
          <dt>{{ item.name }}</dt>
          <dd>{{ item.value }}</dd>
        </div>
      </dl>
      <p class="license">
        Released under the
        <a href="https://github.com/hamedniroomand/vaporfit/blob/main/LICENSE">MIT License</a>.
      </p>
    </NightFooter>
  </div>
</template>

<style scoped>
  /* The night gets deeper down the page, and the foot of the page warms toward the dawn. */
  .landing {
    overflow-x: clip;
    font-family: var(--font-sans);
    color: var(--foreground);
    background: linear-gradient(
      180deg,
      #0c0b26 0%,
      #0b0a23 30%,
      #09081e 55%,
      #0d0b25 80%,
      #100d29 100%
    );
  }

  /* The hero starts at the top of the page, under the header. */
  .landing > :first-child {
    margin-top: calc(-1 * var(--vp-nav-height));
  }

  .container {
    width: min(75rem, 100% - clamp(2.5rem, 10vw, 6rem));
    margin-inline: auto;
  }

  /* The hero copy sits in the slot of the hero. */
  .title {
    max-width: 13ch;
    margin: 0;
    font-size: clamp(2.375rem, 4.4vw, 3.75rem);
    font-weight: 650;
    line-height: 1.02;
    letter-spacing: -0.025em;
    color: #fff7f0;
    text-shadow: 0 2px 30px rgb(12 11 38 / 0.5);
  }

  .lead {
    max-width: 34rem;
    margin: 1.1rem 0 0;
    font-size: 1.0625rem;
    line-height: 1.6;
    color: #ddd5f5;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    align-items: center;
    margin-top: 1.75rem;
  }

  .button {
    display: inline-flex;
    align-items: center;
    height: 3rem;
    padding: 0 1.4rem;
    font-size: 0.97rem;
    font-weight: 600;
    color: #2a1406;
    text-decoration: none;
    background: var(--vf-lantern);
    border-radius: 999px;
    box-shadow:
      0 8px 28px -8px rgb(245 166 35 / 0.7),
      inset 0 1px 0 rgb(255 255 255 / 0.45);
    transition:
      transform 0.16s var(--vf-ease),
      background-color 0.2s ease;
  }

  .button:hover {
    background: #ffb53d;
  }

  .button:active {
    transform: scale(0.97);
  }

  .button:focus-visible {
    outline: 2px solid #fff;
    outline-offset: 3px;
  }

  /* Sections */
  .section {
    position: relative;
    padding-top: clamp(5rem, 10vw, 8.5rem);
  }

  /* A band of sky already makes space, so the section after it starts closer. */
  .sb + .section {
    padding-top: clamp(2rem, 4vw, 3.5rem);
  }

  .section + .sb {
    margin-top: clamp(2rem, 4vw, 3.5rem);
  }

  .section-head {
    max-width: 44rem;
    margin-bottom: 2.25rem;
  }

  .heading {
    margin: 0;
    font-size: clamp(2.125rem, 4.2vw, 3.375rem);
    font-weight: 600;
    line-height: 1.05;
    letter-spacing: -0.02em;
    color: #fff7f0;
  }

  .copy {
    max-width: 60ch;
    margin: 0.9rem 0 0;
    font-size: 1.0625rem;
    line-height: 1.6;
    color: var(--muted-foreground);
  }

  .copy code,
  .tools p :deep(code) {
    padding: 0.1em 0.4em;
    font-family: var(--font-mono);
    font-size: 0.85em;
    color: var(--foreground);
    background: var(--muted);
    border-radius: 6px;
  }

  .weather {
    display: grid;
    gap: 2.5rem;
    align-items: start;
  }

  .weather .section-head {
    margin-bottom: 0;
  }

  .split {
    display: grid;
    gap: 2rem;
  }

  @media (min-width: 64rem) {
    .weather {
      grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
      gap: 4rem;
    }

    .weather .section-head {
      position: sticky;
      top: 8rem;
      padding-top: 1.5rem;
    }

    .split {
      grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
      gap: 4rem;
      align-items: start;
    }

    .split .section-head {
      position: sticky;
      top: 6rem;
    }
  }

  /* The other commands, under the report copy. */
  .tools {
    display: grid;
    gap: 1.1rem;
    padding: 1.4rem 0 0;
    margin: 1.75rem 0 0;
    list-style: none;
    border-top: 1px dashed var(--border);
  }

  .tool-command {
    padding: 0;
    font-family: var(--font-mono);
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--vf-glow);
    background: none;
  }

  .tool-command::before {
    margin-right: 0.55em;
    color: var(--faint);
    content: '$';
  }

  .tools p :deep(code) {
    white-space: nowrap;
  }

  .tools p {
    margin: 0.3rem 0 0;
    font-size: 0.9375rem;
    line-height: 1.55;
    color: var(--muted-foreground);
  }

  /* The closing copy sits in the slot of the night footer. */
  .close-title {
    margin: 0;
    font-size: clamp(2rem, 3.6vw, 2.875rem);
    font-weight: 600;
    line-height: 1.08;
    color: #fff7f0;
  }

  .close-copy {
    max-width: 46ch;
    margin: 0.75rem 0 0;
    font-size: 1.0625rem;
    line-height: 1.6;
    color: #ddd5f5;
  }

  .pages {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1.75rem;
    margin-top: 2.75rem;
  }

  .pages a {
    font-size: 0.9375rem;
    font-weight: 500;
    color: #fff7f0;
    text-decoration: underline;
    text-decoration-color: rgb(255 255 255 / 0.25);
    text-underline-offset: 4px;
    transition: text-decoration-color 0.2s ease;
  }

  .pages a:hover {
    text-decoration-color: var(--vf-lantern);
  }

  .pages a:focus-visible {
    outline: 2px solid var(--vf-lantern);
    outline-offset: 3px;
    border-radius: 4px;
  }

  .station {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1.75rem;
    margin: 1.5rem 0 0;
    padding-top: 1.25rem;
    font-size: 0.8125rem;
    border-top: 1px solid rgb(255 255 255 / 0.14);
  }

  .station div {
    display: flex;
    gap: 0.5rem;
  }

  .station dt {
    color: rgb(255 240 230 / 0.66);
  }

  .station dd {
    margin: 0;
    font-family: var(--font-mono);
    color: #fff7f0;
  }

  .license {
    margin: 1rem 0 0;
    font-size: 0.8125rem;
    color: rgb(255 240 230 / 0.66);
  }

  .license a {
    color: #fff7f0;
    text-decoration: underline;
    text-decoration-color: rgb(255 255 255 / 0.35);
    text-underline-offset: 3px;
  }

  @media (prefers-reduced-motion: reduce) {
    .button,
    .pages a {
      transition: none;
    }
  }
</style>
