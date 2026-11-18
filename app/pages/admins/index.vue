<script setup lang="ts">
definePageMeta({ adminTitle: 'Admin management' })
useSeoMeta({ title: 'Admin management' })

const {
  pending,
  error,
  refresh,
  modules,
  filter,
  visibleAdmins,
  countLabel,
  drawerOpen,
  editing,
  draftRole,
  draftModules,
  changed,
  canChange,
  saving,
  openEdit,
  toggleRole,
  save,
  reactivate,
  confirmOpen,
  confirming,
  confirmError,
  deactivate,
  revokeOpen,
  revoking,
  revokeError,
  revoke,
  resending,
  resend,
} = useAdminManagement()
</script>

<template>
  <div>
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <h2 class="flex items-baseline gap-2 leading-[normal]">
        <span class="text-[22px] font-extrabold tracking-[-0.03em] text-ink">Admins</span>
        <BaseSkeleton
          v-if="pending && !visibleAdmins.length"
          class="h-4 w-16 self-center"
        />
        <span
          v-else-if="!error"
          class="text-[15px] text-soft"
        >{{ countLabel }}</span>
      </h2>
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
        <AdminsFilter v-model="filter" />
        <BaseButton
          to="/admins/new"
          size="md"
          class="px-5 text-[15px]"
        >
          <IconPlus />
          Add admin
        </BaseButton>
      </div>
    </div>

    <div
      v-if="error"
      class="mt-4 flex flex-col items-center gap-4 rounded-card border border-line bg-surface px-5 py-10 text-center"
      role="alert"
    >
      <p class="text-body text-soft">
        {{ apiErrorMessage(error) }}
      </p>
      <BaseButton
        variant="secondary"
        size="md"
        :loading="pending"
        @click="refresh()"
      >
        Try again
      </BaseButton>
    </div>

    <AdminsTable
      v-else
      class="mt-4"
      :admins="visibleAdmins"
      :loading="pending"
      @edit="openEdit"
    />

    <AdminsEditDrawer
      v-model:open="drawerOpen"
      v-model:role="draftRole"
      v-model:ticked="draftModules"
      :admin="editing"
      :modules="modules"
      :can-change="canChange"
      :changed="changed"
      :saving="saving"
      :resending="resending"
      @save="save"
      @toggle-role="toggleRole"
      @deactivate="confirmOpen = true"
      @revoke="revokeOpen = true"
      @resend="resend"
      @reactivate="reactivate"
    />

    <AdminsDeactivateConfirm
      v-model:open="confirmOpen"
      :first-name="editing?.firstName ?? ''"
      :pending="confirming"
      :api-error="confirmError"
      @confirm="deactivate"
    />

    <AdminsRevokeConfirm
      v-model:open="revokeOpen"
      :first-name="editing?.firstName ?? ''"
      :email="editing?.email ?? ''"
      :pending="revoking"
      :api-error="revokeError"
      @confirm="revoke"
    />
  </div>
</template>
