<script setup lang="ts">
// A signed-in admin with no modules (the access middleware sends them here, and away once they have one).
definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'No access yet' })

const { user, logOut } = useAdminSession()
const loggingOut = ref(false)

async function onLogOut() {
  loggingOut.value = true
  try {
    await logOut()
  }
  finally {
    loggingOut.value = false
  }
}
</script>

<template>
  <div class="contents">
    <AuthIllustration
      src="/images/auth/login-illustration.svg"
      :width="743"
      :height="642"
    />

    <div class="w-full max-w-auth-card shrink-0">
      <AuthCard>
        <h1 class="mt-7 text-h2 leading-[1.12] text-ink sm:text-h1 sm:leading-[1.12]">
          No access yet
        </h1>
        <p class="mt-2 text-body text-soft">
          Hi {{ user?.firstName }}. You don't have access to any modules yet. Ask your Super admin.
        </p>
        <BaseButton
          class="mt-7"
          variant="secondary"
          block
          :loading="loggingOut"
          @click="onLogOut"
        >
          Log out
        </BaseButton>
      </AuthCard>
    </div>
  </div>
</template>
