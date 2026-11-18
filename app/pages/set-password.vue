<script setup lang="ts">
// Opened from the invite email: the person has no session yet.
definePageMeta({ layout: 'auth', auth: false })

useSeoMeta({ title: 'Set your own password' })

const { values, errors, rules, pending, link, email, onBlur, submit } = useSetPasswordForm()

const passwordField = ref<{ focus: () => void } | null>(null)
const confirmField = ref<{ focus: () => void } | null>(null)

// Screen readers hear the rules with the field, and the error first when there is one.
const passwordDescribedBy = computed(() =>
  errors.password ? 'new-password-error new-password-rules' : 'new-password-rules',
)

async function onSubmit() {
  const result = await submit()
  if (result.firstInvalid === 'password') passwordField.value?.focus()
  else if (result.firstInvalid === 'confirm') confirmField.value?.focus()
}
</script>

<template>
  <div class="contents">
    <!-- contents: illustration and card sit directly in the layout flex row -->
    <AuthIllustration
      src="/images/auth/set-password-illustration.svg"
      :width="708"
      :height="501"
    />

    <div class="w-full max-w-auth-card shrink-0">
      <AuthCard>
        <BaseTag
          tone="warning"
          class="mt-7"
        >
          First log in
        </BaseTag>
        <h1 class="mt-3 text-h2 leading-[1.12] text-ink sm:text-h1 sm:leading-[1.12]">
          Set your own password
        </h1>
        <p
          v-if="link === 'expired'"
          class="mt-2 text-body text-soft"
          role="alert"
        >
          This link has expired. Ask your Super admin for a new invite.
        </p>
        <p
          v-else
          class="mt-2 text-body text-soft"
        >
          Choose a password<template v-if="email">
            for <span class="font-semibold text-ink">{{ email }}</span>
          </template> to finish setting up your account. You'll use it with your email to log in.
        </p>

        <BaseButton
          v-if="link === 'expired'"
          class="mt-7"
          variant="secondary"
          to="/login"
          block
        >
          Go to log in
        </BaseButton>
        <form
          v-else
          class="mt-7"
          novalidate
          @submit.prevent="onSubmit"
        >
          <BasePasswordInput
            id="new-password"
            ref="passwordField"
            v-model="values.password"
            label="New password"
            name="new-password"
            autocomplete="new-password"
            required
            :error="errors.password"
            :aria-describedby="passwordDescribedBy"
            @blur="onBlur('password')"
          />
          <AuthPasswordRules
            id="new-password-rules"
            class="mt-3"
            :rules="rules"
          />

          <!-- BaseInput passes class to the <input>, so spacing goes on a wrapper. -->
          <div class="mt-6">
            <BaseInput
              id="confirm-password"
              ref="confirmField"
              v-model="values.confirm"
              label="Type it again"
              name="confirm-password"
              type="password"
              placeholder="Confirm new password"
              autocomplete="new-password"
              required
              :error="errors.confirm"
              :class="{ 'tracking-[3px]': values.confirm }"
              @blur="onBlur('confirm')"
            />
          </div>

          <BaseButton
            class="mt-4"
            type="submit"
            :loading="pending || link === 'checking'"
            block
          >
            {{ pending ? 'Saving…' : 'Save and continue' }}
          </BaseButton>
        </form>
      </AuthCard>
    </div>
  </div>
</template>
