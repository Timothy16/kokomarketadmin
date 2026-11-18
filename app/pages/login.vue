<script setup lang="ts">
definePageMeta({ layout: 'auth', auth: false })

useSeoMeta({
  title: 'Log in',
  description: 'Koko Market admin dashboard. For Kokosend staff only.',
})

const { values, errors, pending, onBlur, submit } = useLoginForm()

const emailField = ref<{ focus: () => void } | null>(null)
const passwordField = ref<{ focus: () => void } | null>(null)

async function onSubmit() {
  const result = await submit()
  if (result.firstInvalid === 'email') emailField.value?.focus()
  else if (result.firstInvalid === 'password') passwordField.value?.focus()
}
</script>

<template>
  <div class="contents">
    <!-- contents: illustration and card sit directly in the layout flex row -->
    <AuthIllustration
      src="/images/auth/login-illustration.svg"
      :width="743"
      :height="642"
    />

    <div class="w-full max-w-auth-card shrink-0">
      <AuthCard>
        <h1 class="mt-7 text-h2 leading-[1.12] text-ink sm:text-h1 sm:leading-[1.12]">
          Log in
        </h1>
        <p class="mt-2 text-body text-soft">
          Koko Market admin dashboard. For Kokosend staff only.
        </p>

        <form
          class="mt-6"
          novalidate
          @submit.prevent="onSubmit"
        >
          <div class="flex flex-col gap-4">
            <BaseInput
              id="login-email"
              ref="emailField"
              v-model="values.email"
              label="Email"
              name="email"
              type="email"
              inputmode="email"
              autocomplete="username"
              autocapitalize="off"
              autocorrect="off"
              spellcheck="false"
              required
              :error="errors.email"
              @blur="onBlur('email')"
            />
            <BasePasswordInput
              id="login-password"
              ref="passwordField"
              v-model="values.password"
              label="Password"
              name="password"
              autocomplete="current-password"
              required
              :error="errors.password"
              @blur="onBlur('password')"
            />
          </div>

          <BaseButton
            class="mt-4"
            type="submit"
            :loading="pending"
            block
          >
            {{ pending ? 'Logging in…' : 'Log in' }}
          </BaseButton>
        </form>

        <p class="mt-4 text-center text-table leading-[1.45] text-soft">
          Forgot your password? Ask your Operations Manager to reset it.
        </p>
      </AuthCard>

      <p class="mt-8 flex items-center justify-center gap-1.5 text-center text-caption leading-[normal] text-faint">
        <IconLock class="shrink-0" />
        Every action is recorded in the activity log
      </p>
    </div>
  </div>
</template>
