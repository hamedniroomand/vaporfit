<script setup vapor>
import StarterKit from '@tiptap/starter-kit'
import { EditorContent, useEditor } from '@tiptap/vue-3'

const editor = useEditor({
  content: '<p>Hello</p>',
  extensions: [StarterKit],
})
</script>

<template>
  <button class="bold" type="button" @click="editor.chain().focus().selectAll().toggleBold().run()">
    Bold
  </button>
  <EditorContent class="content" :editor="editor" />
</template>
