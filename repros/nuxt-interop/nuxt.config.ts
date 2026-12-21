// The probe page opens from a folder, so asset URLs are relative and the payload stays in the page.
export default defineNuxtConfig({
  app: { cdnURL: './' },
  experimental: { payloadExtraction: false },
  vue: { vapor: true },
  telemetry: false,
})
