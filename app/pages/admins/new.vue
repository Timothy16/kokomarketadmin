<script setup lang="ts">
definePageMeta({
  adminTitle: 'Add admin',
  adminBreadcrumb: { label: 'Admin management', to: '/admins' },
  adminSearch: false,
})
useSeoMeta({ title: 'Add admin' })

const { values, errors, pending, username, managerSelected, selectedLabel, toggleModule, onBlur, submit, loginOpen, login }
  = useAddAdminForm()

const FIELD_IDS = {
  firstName: 'admin-first-name',
  lastName: 'admin-last-name',
  email: 'admin-email',
  phone: 'admin-phone',
  modules: 'module-live-orders',
} as const

async function onSubmit() {
  const result = await submit()
  if (result.firstInvalid) document.getElementById(FIELD_IDS[result.firstInvalid])?.focus()
}
</script>

<template>
  <form
    class="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,4fr)_minmax(0,5fr)]"
    novalidate
    @submit.prevent="onSubmit"
  >
    <section
      class="rounded-panel border border-line bg-surface p-5 sm:p-6"
      aria-labelledby="person-heading"
    >
      <h2
        id="person-heading"
        class="text-[17px] font-bold leading-[normal] text-ink"
      >
        Person
      </h2>
      <div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <BaseInput
          :id="FIELD_IDS.firstName"
          v-model="values.firstName"
          label="First name"
          autocomplete="off"
          compact
          :error="errors.firstName"
          @blur="onBlur('firstName')"
        />
        <BaseInput
          :id="FIELD_IDS.lastName"
          v-model="values.lastName"
          label="Last name"
          autocomplete="off"
          compact
          :error="errors.lastName"
          @blur="onBlur('lastName')"
        />
      </div>
      <div class="mt-4 flex flex-col gap-4">
        <BaseInput
          :id="FIELD_IDS.email"
          v-model="values.email"
          label="Work email"
          type="email"
          inputmode="email"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          compact
          :error="errors.email"
          @blur="onBlur('email')"
        />
        <BasePhoneInput
          :id="FIELD_IDS.phone"
          v-model="values.phone"
          v-model:country="values.country"
          label="Phone"
          :countries="['Kenya', 'Nigeria']"
          autocomplete="off"
          compact
          :error="errors.phone"
          @blur="onBlur('phone')"
        />
        <AdminsUsernameField :username="username" />
      </div>

      <fieldset class="mt-6">
        <legend class="text-[17px] font-bold leading-[normal] text-ink">
          Role
        </legend>
        <div class="mt-3 flex flex-col gap-3">
          <AdminsRoleOption
            v-model="values.role"
            name="admin-role"
            value="operations-manager"
            title="Operations Manager"
            description="Every module, plus Admin management and Approvals."
          />
          <AdminsRoleOption
            v-model="values.role"
            name="admin-role"
            value="team-admin"
            title="Team admin"
            description="Only the modules you tick on the right."
          />
        </div>
      </fieldset>
    </section>

    <section
      class="flex flex-col rounded-panel border border-line bg-surface p-5 sm:p-6"
      aria-labelledby="modules-heading"
    >
      <div class="flex items-baseline justify-between gap-3">
        <h2
          id="modules-heading"
          class="text-[17px] font-bold leading-[normal] text-ink"
        >
          Modules
        </h2>
        <span class="text-[15px] font-semibold leading-[normal] text-soft">{{ selectedLabel }}</span>
      </div>
      <p
        v-if="errors.modules"
        id="modules-error"
        class="mt-2 text-caption text-danger"
      >
        {{ errors.modules }}
      </p>

      <div
        class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2"
        role="group"
        aria-labelledby="modules-heading"
      >
        <AdminsModuleCard
          v-for="module in ADMIN_MODULES"
          :key="module.id"
          :model-value="values.modules.includes(module.id)"
          :module="module"
          :locked="module.managersOnly && !managerSelected"
          :forced="managerSelected"
          :described-by="errors.modules ? 'modules-error' : undefined"
          @update:model-value="toggleModule(module.id, $event)"
        />
      </div>

      <AdminsNote
        v-if="!managerSelected"
        class="mt-4"
      >
        Team admins can ask for big actions, but they need approval: refunds over {{ formatKsh(10_000) }},
        releasing a payout run, suspending a vendor and changing fees.
      </AdminsNote>

      <div class="mt-5 flex gap-3 sm:justify-end">
        <BaseButton
          variant="secondary"
          to="/admins"
          class="flex-1 sm:w-[140px] sm:flex-none"
        >
          Cancel
        </BaseButton>
        <BaseButton
          type="submit"
          class="flex-1 sm:w-[200px] sm:flex-none"
          :loading="pending"
        >
          {{ pending ? 'Creating…' : 'Create admin' }}
        </BaseButton>
      </div>
    </section>

    <AdminsLoginReady
      v-model:open="loginOpen"
      :login="login"
      @done="navigateTo('/admins')"
    />
  </form>
</template>
