<script setup vapor>
import { ErrorMessage, Field, Form } from 'vee-validate'
import { ref } from 'vue'
import Middle from './Middle.vue'
import TextInput from './TextInput.vue'

function required(value) {
  return value ? true : 'required'
}

// props: the name of an ErrorMessage changes.
const errorName = ref('first')

// events: Form gives the values to @submit and the errors to @invalid-submit.
const submitted = ref('none')
function onSubmit(values) {
  submitted.value = 'submit ' + JSON.stringify(values)
}
function onInvalid({ errors }) {
  submitted.value = 'invalid ' + JSON.stringify(errors)
}

// v-model on Field.
const model = ref('start')

// attrs on Field, which puts them on its input.
const mode = ref('first')
const focused = ref(0)

// slots: the default slot of Form.
const slotText = ref('first')

// template-ref: the API that Form gives through a ref.
const form = ref()
const refResult = ref('none')
async function runRef() {
  form.value.setFieldValue('viaRef', 'set')
  const { valid } = await form.value.validate()
  refResult.value = JSON.stringify({ valid, values: form.value.getValues() })
}

// unmount: a Field that goes away.
const fieldShown = ref(true)
</script>

<template>
  <section class="props">
    <Form :initial-errors="{ first: 'first error', second: 'second error' }">
      <Field name="first" />
      <Field name="second" />
      <ErrorMessage class="props-error" :name="errorName" />
    </Form>
    <button class="props-change" type="button" @click="errorName = 'second'">Change</button>
  </section>

  <section class="events">
    <Form @submit="onSubmit" @invalid-submit="onInvalid">
      <Field class="events-input" name="email" :rules="required" />
      <button class="events-submit" type="submit">Submit</button>
    </Form>
    <p class="events-result">{{ submitted }}</p>
  </section>

  <section class="v-model">
    <Form>
      <Field v-model="model" class="v-model-input" name="model" />
    </Form>
    <p class="v-model-outer">{{ model }}</p>
    <button class="v-model-set" type="button" @click="model = 'outer'">Set</button>
  </section>

  <section class="attrs">
    <Form>
      <Field
        class="attrs-input"
        name="attrs"
        style="width: 120px"
        :data-mode="mode"
        @focus="focused += 1"
      />
    </Form>
    <p class="attrs-focused">{{ focused }}</p>
    <button class="attrs-change" type="button" @click="mode = 'second'">Change</button>
  </section>

  <section class="slots">
    <Form>
      <p class="slots-text">{{ slotText }}</p>
    </Form>
    <button class="slots-change" type="button" @click="slotText = 'second'">Change</button>
  </section>

  <section class="scoped-slots">
    <Form v-slot="{ values, meta }">
      <Field v-slot="{ field, errorMessage }" name="scoped" :rules="required">
        <input class="scoped-input" v-bind="field" />
        <span class="scoped-error">{{ errorMessage ?? 'none' }}</span>
      </Field>
      <p class="scoped-values">{{ JSON.stringify(values) }} {{ meta.dirty }}</p>
    </Form>
  </section>

  <section class="slot-vnodes">
    <Form :initial-errors="{ vnode: 'vnode error' }">
      <Field name="vnode" />
      <div class="vnodes-slotted">
        <ErrorMessage v-slot="{ message }" name="vnode"><b>{{ message }}</b></ErrorMessage>
      </div>
      <div class="vnodes-plain"><ErrorMessage name="vnode" /></div>
      <div class="vnodes-field">
        <Field v-slot="{ field }" name="slotted"><input class="vnodes-input" v-bind="field" /></Field>
      </div>
    </Form>
  </section>

  <section class="provide-inject">
    <Form v-slot="{ values }">
      <Middle />
      <p class="inject-values">{{ JSON.stringify(values) }}</p>
    </Form>
  </section>

  <section class="template-ref">
    <Form ref="form">
      <Field name="viaRef" :rules="required" />
    </Form>
    <button class="ref-run" type="button" @click="runRef">Run</button>
    <p class="ref-result">{{ refResult }}</p>
  </section>

  <section class="user-component">
    <Form v-slot="{ values }">
      <Field :as="TextInput" name="custom" />
      <p class="user-values">{{ JSON.stringify(values) }}</p>
    </Form>
  </section>

  <section class="unmount">
    <Form v-slot="{ values }" :initial-values="{ temp: 'temp value' }">
      <Field v-if="fieldShown" class="unmount-input" name="temp" />
      <p class="unmount-values">{{ JSON.stringify(values) }}</p>
    </Form>
    <button class="unmount-remove" type="button" @click="fieldShown = false">Remove</button>
  </section>
</template>
