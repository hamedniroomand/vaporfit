<script setup lang="ts">
  // The forecast board: the library table of the home page and of /libraries/.
  // scripts/docs-data.ts writes the rows from data/libraries. The page has the full table without
  // JavaScript. The filter and the sort work in the browser. Each label shows the icon of its
  // weather: ready is clear, partial is partly cloudy, blocked is a storm and unknown is fog.
  // On the home page, `limit` shows the first rows and a link to the rest, and `perch` puts Plume
  // on the board. Plume shows the weather of the filter, and fog when no library matches.
  import { ArrowDown, ArrowUp, ArrowUpDown, Search } from '@lucide/vue';
  import { computed, nextTick, onMounted, ref } from 'vue';

  import table from '../../data/libraries.json';
  import Plume from './forecast/Plume.vue';
  import { MOOD, WEATHER, type Mood } from './forecast/types';
  import WeatherIcon from './forecast/WeatherIcon.vue';

  const props = defineProps<{ limit?: number; perch?: boolean }>();

  type Label = 'ready' | 'partial' | 'blocked' | 'unknown';
  type Row = (typeof table.rows)[number];
  type Key = 'name' | 'interop' | 'pure' | 'breaks' | 'probes' | 'date';

  const LABELS: Label[] = ['ready', 'partial', 'blocked', 'unknown'];
  const ORDER: Record<string, number> = { ready: 0, partial: 1, blocked: 2, unknown: 3 };
  // A narrow screen shows the columns without `wide`.
  const COLUMNS: { key: Key; title: string; numeric?: boolean; wide?: boolean; hint?: string }[] = [
    { key: 'name', title: 'Library' },
    { key: 'interop', title: 'Interop' },
    { key: 'pure', title: 'Pure', wide: true },
    {
      key: 'breaks',
      title: 'Broken',
      numeric: true,
      wide: true,
      hint: 'Features that a probe shows breaking',
    },
    {
      key: 'probes',
      title: 'Probes',
      numeric: true,
      wide: true,
      hint: 'Probe folders in repros/',
    },
    { key: 'date', title: 'Verified' },
  ];

  const query = ref('');
  const shown = ref<Label | null>(null);
  const sortKey = ref<Key>('name');
  const ascending = ref(true);
  const expanded = ref(false);

  const counts = computed(() =>
    Object.fromEntries(
      LABELS.map(label => [label, table.rows.filter(row => row.interop === label).length]),
    ),
  );

  // The rows in fog whose probes pass: no probe tests enough of the library yet.
  const shallow = table.rows.filter(row => row.fog === 'shallow').length;

  // A label from the data is one of the four. Anything else shows as fog.
  function verdict(label: string): Label {
    return (LABELS as string[]).includes(label) ? (label as Label) : 'unknown';
  }

  function compare(left: Row, right: Row, key: Key): number {
    if (key === 'interop' || key === 'pure') {
      return (ORDER[left[key]] ?? 9) - (ORDER[right[key]] ?? 9);
    }
    if (key === 'breaks' || key === 'probes') return left[key] - right[key];
    // A scope sign does not count: @vueuse/core sorts under v.
    const text = (row: Row): string => row[key].replace(/^@/u, '');
    return text(left).localeCompare(text(right), 'en', { sensitivity: 'base' });
  }

  const rows = computed(() => {
    const text = query.value.trim().toLowerCase();
    const matched = table.rows.filter(
      row =>
        (shown.value === null || row.interop === shown.value) &&
        (text === '' ||
          row.name.toLowerCase().includes(text) ||
          row.package.toLowerCase().includes(text)),
    );
    const sign = ascending.value ? 1 : -1;
    return matched.toSorted(
      (left, right) => sign * compare(left, right, sortKey.value) || compare(left, right, 'name'),
    );
  });

  const filtered = computed(() => query.value.trim() !== '' || shown.value !== null);

  // The limit applies only to the full list. A search or a filter shows every match.
  const visible = computed(() =>
    props.limit && !expanded.value && !filtered.value
      ? rows.value.slice(0, props.limit)
      : rows.value,
  );

  const hidden = computed(() => rows.value.length - visible.value.length);

  // Plume reads the board: fog with no match, the weather of the filter, and a look at a search.
  const mood = computed<Mood>(() => {
    if (rows.value.length === 0) return 'fog';
    if (shown.value) return MOOD[shown.value];
    if (query.value.trim() !== '') return 'check';
    return 'idle';
  });

  // A name breaks after the scope: "@vueuse/" then "components".
  function nameParts(name: string): string[] {
    const cut = name.indexOf('/');
    return cut === -1 ? [name] : [name.slice(0, cut + 1), name.slice(cut + 1)];
  }

  function clear(): void {
    query.value = '';
    shown.value = null;
  }

  // Without JavaScript, the control is a link to /libraries/, which has the full table. In the
  // browser it becomes a button that shows the other rows here.
  const hydrated = ref(false);
  const body = ref<HTMLElement | null>(null);
  onMounted(() => {
    hydrated.value = true;
  });

  // The button goes away, so the focus moves to the first row that was hidden.
  async function showAll(): Promise<void> {
    const first = visible.value.length;
    expanded.value = true;
    await nextTick();
    body.value?.querySelectorAll<HTMLElement>('th a')[first]?.focus();
  }

  function sortBy(key: Key): void {
    ascending.value = sortKey.value === key ? !ascending.value : true;
    sortKey.value = key;
  }

  function ariaSort(key: Key): 'ascending' | 'descending' | 'none' {
    if (sortKey.value !== key) return 'none';
    return ascending.value ? 'ascending' : 'descending';
  }

  function toggle(label: Label): void {
    shown.value = shown.value === label ? null : label;
  }
</script>

<template>
  <div :class="['vf-libs', { 'has-perch': perch }]">
    <div
      v-if="perch"
      class="perch"
    >
      <Plume
        :mood="mood"
        :size="104"
        follow
        alive
      />
    </div>
    <div class="board">
      <div class="tools">
        <label class="search">
          <Search
            class="search-icon"
            aria-hidden="true"
          />
          <span class="sr-only">Find a library</span>
          <input
            v-model="query"
            type="search"
            placeholder="Find a library"
            autocomplete="off"
            spellcheck="false"
          />
        </label>
        <div
          class="chips"
          role="group"
          aria-label="Show one interop label"
        >
          <button
            v-for="label in LABELS"
            :key="label"
            type="button"
            :class="['chip', `is-${label}`]"
            :aria-pressed="shown === label"
            :title="WEATHER[label]"
            @click="toggle(label)"
          >
            <WeatherIcon
              :verdict="label"
              class="chip-mark"
            />
            {{ label }}
            <span class="count">{{ counts[label] }}</span>
          </button>
        </div>
      </div>
      <div class="frame">
        <table>
          <caption class="sr-only">
            Vapor mode labels of
            {{ table.rows.length }}
            Vue libraries for Vue
            {{ table.toolVue }}
          </caption>
          <thead>
            <tr>
              <th
                v-for="column in COLUMNS"
                :key="column.key"
                scope="col"
                :aria-sort="ariaSort(column.key)"
                :class="{ numeric: column.numeric, wide: column.wide }"
              >
                <button
                  type="button"
                  :title="column.hint"
                  @click="sortBy(column.key)"
                >
                  {{ column.title }}
                  <component
                    :is="sortKey === column.key ? (ascending ? ArrowUp : ArrowDown) : ArrowUpDown"
                    class="arrow"
                    aria-hidden="true"
                  />
                </button>
              </th>
            </tr>
          </thead>
          <tbody ref="body">
            <tr
              v-for="row in visible"
              :key="row.slug"
            >
              <th scope="row">
                <a :href="`/libraries/${row.slug}`"
                  ><template
                    v-for="(part, index) in nameParts(row.name)"
                    :key="index"
                    ><wbr v-if="index > 0" />{{ part }}</template
                  ></a
                >
                <code
                  v-if="row.name !== row.package"
                  class="package"
                  >{{ row.package }}</code
                >
              </th>
              <td>
                <span
                  :class="['label', `is-${verdict(row.interop)}`]"
                  :title="WEATHER[verdict(row.interop)]"
                >
                  <WeatherIcon
                    :verdict="verdict(row.interop)"
                    class="label-mark"
                  />{{ row.interop }}
                </span>
              </td>
              <td class="wide">
                <span
                  :class="['label', `is-${verdict(row.pure)}`]"
                  :title="WEATHER[verdict(row.pure)]"
                >
                  <WeatherIcon
                    :verdict="verdict(row.pure)"
                    class="label-mark"
                  />{{ row.pure }}
                </span>
              </td>
              <td :class="['numeric', 'wide', { zero: row.breaks === 0 }]">{{ row.breaks }}</td>
              <td :class="['numeric', 'wide', { zero: row.probes === 0 }]">{{ row.probes }}</td>
              <td>
                <div class="verified">
                  <span>{{ row.version }}</span>
                  <span
                    v-if="row.vue !== table.toolVue"
                    class="muted vue"
                    >Vue {{ row.vue }}</span
                  >
                  <span class="muted"
                    >{{ row.date }}<template v-if="row.stale"> · stale</template></span
                  >
                </div>
              </td>
            </tr>
            <tr v-if="rows.length === 0">
              <td
                :colspan="COLUMNS.length"
                class="empty"
              >
                <div class="empty-body">
                  <Plume
                    v-if="!perch"
                    mood="fog"
                    :size="88"
                  />
                  <p>Fog. No library matches.</p>
                  <button
                    type="button"
                    class="clear"
                    @click="clear"
                  >
                    Clear the search and the filter
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <button
        v-if="hidden > 0 && hydrated"
        type="button"
        class="more"
        @click="showAll"
      >
        Show all {{ rows.length }} libraries
        <ArrowDown
          class="more-arrow"
          aria-hidden="true"
        />
      </button>
      <a
        v-else-if="hidden > 0"
        href="/libraries/"
        class="more"
      >
        Show all {{ rows.length }} libraries
        <ArrowDown
          class="more-arrow"
          aria-hidden="true"
        />
      </a>
    </div>
    <p class="note">
      {{ table.rows.length }} libraries. Labels for Vue {{ table.toolVue }}, from the probes in the
      repository. Unproven means <code>unknown</code>, shown as fog.
      <template v-if="shallow > 0">
        {{ shallow === counts.unknown ? 'All' : `${shallow} of the` }}
        {{ counts.unknown }} libraries in fog have probes that pass, but no probe tests enough of
        the library yet to call it <code>ready</code>.
      </template>
      <a href="/libraries/#how-the-labels-work">How the labels work</a>
    </p>
  </div>
</template>

<style scoped>
  .vf-libs {
    position: relative;
    font-family: var(--font-sans);
    color: var(--foreground);
  }

  /* Plume sits on the top edge of the board, at the right. */
  .has-perch {
    margin-top: 3.5rem;
  }

  .perch {
    position: absolute;
    top: -5.25rem;
    right: clamp(1rem, 4vw, 3rem);
    z-index: 1;
    pointer-events: none;
  }

  .perch > :deep(*) {
    pointer-events: auto;
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  /* The board is one panel: the tools on top, then the table. */
  .board {
    overflow: hidden;
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 22px;
    box-shadow:
      0 40px 80px -50px rgb(0 0 0 / 0.6),
      inset 0 1px 0 rgb(255 255 255 / 0.05);
  }

  .vf-home .board {
    background: linear-gradient(180deg, #18143f, #120f33);
  }

  .tools {
    display: flex;
    flex-wrap: wrap;
    gap: 0.9rem 1.25rem;
    align-items: center;
    justify-content: space-between;
    padding: 1.1rem 1.25rem;
    border-bottom: 1px solid var(--border);
  }

  .search {
    position: relative;
    flex: 1 1 14rem;
    max-width: 22rem;
  }

  .search-icon {
    position: absolute;
    top: 50%;
    left: 0.95rem;
    width: 1rem;
    height: 1rem;
    color: var(--faint);
    pointer-events: none;
    transform: translateY(-50%);
  }

  .search input {
    width: 100%;
    height: 2.5rem;
    padding-inline: 2.5rem 1rem;
    font: inherit;
    font-size: 0.9375rem;
    color: var(--foreground);
    background: color-mix(in oklab, var(--background) 60%, transparent);
    border: 1px solid var(--border);
    border-radius: 999px;
    transition: border-color 0.2s ease;
  }

  .search input::placeholder {
    color: var(--faint);
  }

  .search input:hover {
    border-color: color-mix(in oklab, var(--foreground) 30%, transparent);
  }

  .search input:focus-visible,
  .chip:focus-visible,
  th button:focus-visible,
  .frame tbody th a:focus-visible {
    outline: 2px solid var(--ring);
    outline-offset: 2px;
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .chip {
    display: inline-flex;
    gap: 0.4rem;
    align-items: center;
    height: 2rem;
    padding-inline: 0.6rem 0.75rem;
    font-family: var(--font-mono);
    font-size: 0.8125rem;
    font-weight: 500;
    color: var(--wx);
    cursor: pointer;
    background: transparent;
    border: 1px solid color-mix(in oklab, var(--wx) 30%, transparent);
    border-radius: 999px;
    transition:
      background-color 0.2s ease,
      border-color 0.2s ease,
      transform 0.16s var(--vf-ease);
  }

  .chip:hover {
    background: color-mix(in oklab, var(--wx) 8%, transparent);
    border-color: color-mix(in oklab, var(--wx) 55%, transparent);
  }

  .chip:active {
    transform: scale(0.97);
  }

  .chip[aria-pressed='true'] {
    background: color-mix(in oklab, var(--wx) 16%, transparent);
    border-color: var(--wx);
  }

  .chip-mark {
    width: 1.05rem;
    height: 1.05rem;
  }

  .chip .count {
    font-weight: 600;
    color: var(--foreground);
  }

  .is-ready {
    --wx: var(--wx-clear);
  }

  .is-partial {
    --wx: var(--wx-partly);
  }

  .is-blocked {
    --wx: var(--wx-storm);
  }

  .is-unknown {
    --wx: var(--wx-fog);
  }

  /* The frame scrolls on a narrow screen. */
  .frame {
    overflow-x: auto;
  }

  .frame table {
    display: table;
    width: 100%;
    margin: 0;
    font-size: 0.9375rem;
    border-collapse: collapse;
    background: transparent;
    border: 0;
    border-radius: 0;
  }

  .frame tr {
    background: transparent;
    border: 0;
  }

  .frame th,
  .frame td {
    padding: 0.85rem 1.25rem;
    text-align: left;
    vertical-align: middle;
    border: 0;
    border-bottom: 1px solid var(--border);
  }

  .frame tbody tr {
    transition: background-color 0.15s ease;
  }

  .frame tbody tr:hover {
    background: color-mix(in oklab, var(--vf-lantern) 5%, transparent);
  }

  .frame tbody tr:last-child > * {
    border-bottom: 0;
  }

  .frame thead th {
    padding-block: 0.9rem 0.7rem;
    white-space: nowrap;
    background: transparent;
  }

  .frame thead button {
    display: inline-flex;
    gap: 0.35rem;
    align-items: center;
    padding: 0;
    font: inherit;
    font-size: 0.8125rem;
    font-weight: 500;
    color: var(--faint);
    vertical-align: top;
    cursor: pointer;
    background: none;
    border: 0;
  }

  .frame thead button:hover,
  .frame thead th[aria-sort='ascending'] button,
  .frame thead th[aria-sort='descending'] button {
    color: var(--foreground);
  }

  .arrow {
    width: 0.8rem;
    height: 0.8rem;
    opacity: 0.5;
  }

  [aria-sort='ascending'] .arrow,
  [aria-sort='descending'] .arrow {
    color: var(--vf-lantern);
    opacity: 1;
  }

  .frame tbody th {
    font-weight: 500;
  }

  .frame tbody th a {
    font-weight: 600;
    color: var(--foreground);
    text-decoration: underline;
    text-decoration-color: transparent;
    text-underline-offset: 3px;
    transition: text-decoration-color 0.15s ease;
  }

  .frame tbody th a:hover {
    text-decoration-color: var(--vf-lantern);
  }

  .package {
    display: block;
    margin-top: 0.15rem;
    padding: 0;
    font-family: var(--font-mono);
    font-size: 0.75rem;
    font-weight: 400;
    color: var(--faint);
    background: none;
    border: 0;
  }

  .numeric {
    font-variant-numeric: tabular-nums;
  }

  .frame th.numeric,
  .frame td.numeric {
    text-align: right;
  }

  .frame th.numeric button {
    flex-direction: row-reverse;
  }

  .frame td.zero {
    color: var(--faint);
  }

  /* A label is a weather chip: the icon of its weather and the word from the data. */
  .label {
    display: inline-flex;
    gap: 0.35rem;
    align-items: center;
    height: 1.65rem;
    padding: 0 0.65rem 0 0.45rem;
    font-family: var(--font-mono);
    font-size: 0.8125rem;
    font-weight: 500;
    color: var(--wx);
    white-space: nowrap;
    background: color-mix(in oklab, var(--wx) 12%, transparent);
    border: 1px solid color-mix(in oklab, var(--wx) 35%, transparent);
    border-radius: 999px;
  }

  .label-mark {
    flex: none;
    width: 1rem;
    height: 1rem;
  }

  .verified {
    display: grid;
    gap: 0.1rem;
    font-size: 0.875rem;
    white-space: nowrap;
  }

  .package {
    white-space: nowrap;
  }

  /* The columns keep their width when the filter changes the rows. */
  @media (min-width: 40.0625rem) {
    .frame table {
      min-width: 46rem;
      table-layout: fixed;
    }

    .frame thead th:nth-child(1) {
      width: 30%;
    }

    .frame thead th:nth-child(2),
    .frame thead th:nth-child(3) {
      width: 9.5rem;
    }

    .frame thead th:nth-child(4),
    .frame thead th:nth-child(5) {
      width: 6.5rem;
    }

    .frame thead th:nth-child(6) {
      width: 9rem;
    }

    .package {
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  @media (max-width: 40rem) {
    .wide,
    .package,
    .vue {
      display: none;
    }

    .frame table {
      font-size: 0.875rem;
    }

    .frame tbody th a {
      overflow-wrap: break-word;
    }

    /* A date does not break at its hyphens. */
    .verified > span {
      white-space: nowrap;
    }

    .label {
      padding-inline: 0.35rem 0.5rem;
      font-size: 0.75rem;
    }

    .frame th,
    .frame td {
      padding-inline: 0.75rem;
    }

    .chips {
      width: 100%;
    }
  }

  .muted {
    color: var(--faint);
  }

  .frame td.empty {
    padding-block: 2.25rem;
    text-align: center;
  }

  .empty-body {
    display: grid;
    gap: 0.5rem;
    justify-items: center;
  }

  .empty-body p {
    margin: 0;
    font-size: 0.9375rem;
    color: var(--muted-foreground);
  }

  .clear {
    height: 2.25rem;
    padding-inline: 1rem;
    margin-top: 0.4rem;
    font: inherit;
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--foreground);
    cursor: pointer;
    background: transparent;
    border: 1px solid var(--border);
    border-radius: 999px;
    transition:
      border-color 0.2s ease,
      transform 0.16s var(--vf-ease);
  }

  .clear:hover {
    border-color: var(--vf-lantern);
  }

  .clear:active {
    transform: scale(0.97);
  }

  .clear:focus-visible,
  .more:focus-visible {
    outline: 2px solid var(--ring);
    outline-offset: -2px;
  }

  /* The link under the first rows on the home page. */
  .more {
    display: flex;
    width: 100%;
    font: inherit;
    cursor: pointer;
    background: none;
    border: 0;
    gap: 0.5rem;
    align-items: center;
    justify-content: center;
    height: 3.25rem;
    font-size: 0.9375rem;
    font-weight: 600;
    color: var(--vf-glow);
    text-decoration: none;
    border-top: 1px solid var(--border);
    transition: background-color 0.2s ease;
  }

  .more:hover {
    background: color-mix(in oklab, var(--vf-lantern) 7%, transparent);
  }

  .more-arrow {
    width: 1rem;
    height: 1rem;
    transition: transform 0.2s var(--vf-ease);
  }

  .more:hover .more-arrow {
    transform: translateY(2px);
  }

  .note {
    margin: 1.1rem 0 0;
    font-size: 0.875rem;
    line-height: 1.6;
    color: var(--faint);
  }

  .note a {
    color: var(--brand);
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  .note code {
    font-size: 0.85em;
  }

  @media (prefers-reduced-motion: reduce) {
    .clear,
    .more,
    .more-arrow,
    .chip,
    .search input,
    .frame tbody tr,
    .frame tbody th a {
      transition: none;
    }
  }
</style>
