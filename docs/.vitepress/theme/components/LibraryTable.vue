<script setup lang="ts">
  // The library table of the home page and of /libraries/. scripts/docs-data.ts writes the rows
  // from data/libraries. The page has the full table without JavaScript. The filter and the
  // sort work in the browser.
  import {
    ArrowDown,
    ArrowUp,
    ArrowUpDown,
    Check,
    CircleDashed,
    Contrast,
    Search,
    X,
  } from '@lucide/vue';
  import { computed, ref } from 'vue';

  import table from '../../data/libraries.json';

  type Label = 'ready' | 'partial' | 'blocked' | 'unknown';
  type Row = (typeof table.rows)[number];
  type Key = 'name' | 'interop' | 'pure' | 'breaks' | 'probes' | 'date';

  const LABELS: Label[] = ['ready', 'partial', 'blocked', 'unknown'];
  const ORDER: Record<string, number> = { ready: 0, partial: 1, blocked: 2, unknown: 3 };
  // Each label has a mark, so the label does not depend on its color only.
  const MARKS = { ready: Check, partial: Contrast, blocked: X, unknown: CircleDashed };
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

  const counts = computed(() =>
    Object.fromEntries(
      LABELS.map(label => [label, table.rows.filter(row => row.interop === label).length]),
    ),
  );

  function mark(label: string): (typeof MARKS)[Label] {
    return MARKS[label as Label] ?? CircleDashed;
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
  <div class="vf-libs">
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
          @click="toggle(label)"
        >
          <component
            :is="mark(label)"
            class="chip-mark"
            aria-hidden="true"
          />
          {{ label }}
          <span class="count">{{ counts[label] }}</span>
        </button>
      </div>
    </div>
    <div class="vf-crop sheet">
      <!-- The share of each interop label, as a color bar on the edge of the sheet. -->
      <div
        class="share"
        aria-hidden="true"
      >
        <span
          v-for="label in LABELS"
          :key="label"
          :class="`is-${label}`"
          :style="{ flexGrow: counts[label] }"
          :data-dim="shown !== null && shown !== label"
        />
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
          <tbody>
            <tr
              v-for="row in rows"
              :key="row.slug"
            >
              <th scope="row">
                <a :href="`/libraries/${row.slug}`">{{ row.name }}</a>
                <code
                  v-if="row.name !== row.package"
                  class="package"
                  >{{ row.package }}</code
                >
              </th>
              <td>
                <span :class="['label', `is-${row.interop}`]">
                  <component
                    :is="mark(row.interop)"
                    class="label-mark"
                    aria-hidden="true"
                  />{{ row.interop }}
                </span>
              </td>
              <td class="wide">
                <span :class="['label', `is-${row.pure}`]">
                  <component
                    :is="mark(row.pure)"
                    class="label-mark"
                    aria-hidden="true"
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
                No library matches.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <p class="note">
      {{ table.rows.length }} libraries. Labels for Vue {{ table.toolVue }}, from the probes in the
      repository. Unproven means <code>unknown</code>.
      <a href="/libraries/#how-the-labels-work">How the labels work</a>
    </p>
  </div>
</template>

<style scoped>
  .vf-libs {
    --label-ready: var(--success);
    --label-ready-bg: var(--success-tint);
    --label-partial: var(--warning);
    --label-partial-bg: var(--warning-tint);
    --label-blocked: var(--danger);
    --label-blocked-bg: var(--danger-tint);
    --label-unknown: var(--muted-foreground);
    --label-unknown-bg: var(--muted);

    font-family: var(--font-sans);
    color: var(--foreground);
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .tools {
    display: flex;
    flex-wrap: wrap;
    gap: 0.9rem 1.5rem;
    align-items: flex-end;
    justify-content: space-between;
    margin-bottom: 1.75rem;
  }

  .search {
    position: relative;
    flex: 1 1 14rem;
    max-width: 21rem;
  }

  .search-icon {
    position: absolute;
    top: 50%;
    left: 0.8rem;
    width: 1rem;
    height: 1rem;
    color: var(--muted-foreground);
    pointer-events: none;
    transform: translateY(-50%);
  }

  .search input {
    width: 100%;
    height: 2.5rem;
    padding-inline: 2.3rem 0.9rem;
    font: inherit;
    font-size: 0.9375rem;
    color: var(--foreground);
    background: var(--background);
    border: 1px solid color-mix(in oklab, var(--foreground) 22%, transparent);
    border-radius: 4px;
    transition: border-color 0.2s ease;
  }

  .search input::placeholder {
    color: var(--muted-foreground);
  }

  .search input:hover {
    border-color: color-mix(in oklab, var(--foreground) 45%, transparent);
  }

  .search input:focus-visible,
  .chip:focus-visible,
  th button:focus-visible {
    outline: 2px solid var(--ring);
    outline-offset: 2px;
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }

  .chip {
    display: inline-flex;
    gap: 0.4rem;
    align-items: center;
    height: 2rem;
    padding-inline: 0.6rem 0.7rem;
    font-family: var(--font-mono);
    font-size: 0.75rem;
    font-weight: 500;
    color: var(--label);
    cursor: pointer;
    background: var(--background);
    border: 1px solid var(--border);
    border-radius: 3px;
    transition:
      background-color 0.2s ease,
      border-color 0.2s ease,
      transform 0.16s var(--vf-ease);
  }

  .chip:hover {
    border-color: color-mix(in oklab, var(--label) 55%, transparent);
  }

  .chip:active {
    transform: scale(0.97);
  }

  .chip[aria-pressed='true'] {
    background: var(--label-bg);
    border-color: var(--label);
  }

  .chip-mark {
    width: 0.85rem;
    height: 0.85rem;
  }

  .chip .count {
    font-variant-numeric: tabular-nums;
    color: var(--muted-foreground);
  }

  /* The share bar: one segment for each label, as wide as its count. */
  .share {
    display: flex;
    gap: 2px;
    height: 4px;
    margin-bottom: 3px;
  }

  .share span {
    flex-basis: 0;
    min-width: 0;
    background: var(--label);
    transition: opacity 0.2s ease;
  }

  .share span[data-dim='true'] {
    opacity: 0.2;
  }

  .share .is-unknown {
    background: color-mix(in oklab, var(--label-unknown) 55%, transparent);
  }

  .is-ready {
    --label: var(--label-ready);
    --label-bg: var(--label-ready-bg);
  }

  .is-partial {
    --label: var(--label-partial);
    --label-bg: var(--label-partial-bg);
  }

  .is-blocked {
    --label: var(--label-blocked);
    --label-bg: var(--label-blocked-bg);
  }

  .is-unknown {
    --label: var(--label-unknown);
    --label-bg: var(--label-unknown-bg);
  }

  /* The sheet has crop marks. The frame inside it scrolls on a narrow screen. */
  .sheet {
    background: var(--background);
  }

  .frame {
    position: relative;
    z-index: 1;
    overflow-x: auto;
    border: 1px solid var(--border);
  }

  .frame table {
    display: table;
    width: 100%;
    margin: 0;
    font-size: 0.875rem;
    border-collapse: collapse;
    background: transparent;
    border: 0;
    border-radius: 0;
    box-shadow: none;
  }

  .frame tr {
    background: transparent;
    border: 0;
  }

  .frame th,
  .frame td {
    padding: 0.65rem 1rem;
    text-align: left;
    vertical-align: top;
    border: 0;
    border-bottom: 1px solid var(--border);
  }

  .frame tbody tr {
    transition: background-color 0.15s ease;
  }

  .frame tbody tr:hover {
    background: color-mix(in oklab, var(--muted) 70%, transparent);
  }

  .frame tbody tr:last-child > * {
    border-bottom: 0;
  }

  /* The head of the table sits on a rule of key ink. */
  .frame thead th {
    padding-block: 0.7rem;
    font-weight: 650;
    white-space: nowrap;
    background: var(--card);
    border-bottom: 1.5px solid var(--foreground);
  }

  .frame thead button {
    display: inline-flex;
    vertical-align: top;
    gap: 0.35rem;
    align-items: center;
    padding: 0;
    font: inherit;
    font-size: 0.8125rem;
    font-stretch: 108%;
    color: var(--muted-foreground);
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
    opacity: 0.45;
  }

  [aria-sort='ascending'] .arrow,
  [aria-sort='descending'] .arrow {
    color: var(--brand);
    opacity: 1;
  }

  .frame tbody th {
    font-weight: 500;
  }

  .frame tbody th a {
    font-weight: 600;
    color: var(--foreground);
    text-decoration: underline;
    text-decoration-color: var(--border);
    text-underline-offset: 3px;
    transition: text-decoration-color 0.15s ease;
  }

  .frame tbody th a:hover {
    text-decoration-color: var(--ink-m);
  }

  .package {
    display: block;
    margin-top: 0.2rem;
    padding: 0;
    font-size: 0.75rem;
    font-weight: 400;
    color: var(--muted-foreground);
    background: none;
    border: 0;
  }

  .numeric {
    text-align: right;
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
    color: color-mix(in oklab, var(--muted-foreground) 70%, transparent);
  }

  /* A label is a stamp: a frame with an inner rule. */
  .label {
    display: inline-flex;
    gap: 0.3rem;
    align-items: center;
    padding: 0.18rem 0.5rem 0.18rem 0.4rem;
    font-family: var(--font-mono);
    font-size: 0.75rem;
    font-weight: 500;
    line-height: 1.3;
    color: var(--label);
    background: var(--label-bg);
    border: 1px solid color-mix(in oklab, var(--label) 40%, transparent);
    border-radius: 3px;
    box-shadow: inset 0 0 0 1.5px var(--label-bg);
  }

  .label-mark {
    width: 0.8rem;
    height: 0.8rem;
    flex: none;
  }

  .verified {
    display: flex;
    flex-direction: column;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .frame tbody th a,
  .package {
    white-space: nowrap;
  }

  @media (max-width: 40rem) {
    .wide,
    .package,
    .vue {
      display: none;
    }

    .frame table {
      font-size: 0.8125rem;
    }

    .frame tbody th a {
      white-space: normal;
      overflow-wrap: anywhere;
    }

    .verified {
      white-space: normal;
    }

    .label {
      padding-inline: 0.35rem 0.45rem;
      font-size: 0.6875rem;
    }

    .frame th,
    .frame td {
      padding-inline: 0.6rem;
    }

    .chips {
      width: 100%;
    }
  }

  .muted {
    color: var(--muted-foreground);
  }

  .frame td.empty {
    color: var(--muted-foreground);
    text-align: center;
  }

  .note {
    margin: 1.25rem 0 0;
    font-size: 0.875rem;
    line-height: 1.6;
    color: var(--muted-foreground);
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
    .chip,
    .search input,
    .share span,
    .frame tbody tr {
      transition: none;
    }
  }
</style>
