import manifest from '#pkg' with { type: 'json' };

/**
 * The Vue version that the tool pins: the version of `@vue/compiler-sfc`. The docs pages and the
 * badges give a label for this version only. `vp run bump-vue` changes it.
 */
export const TOOL_VUE: string = manifest.dependencies['@vue/compiler-sfc'];
