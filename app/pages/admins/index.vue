<script setup lang="ts">
definePageMeta({ adminTitle: 'Admin management' })
useSeoMeta({ title: 'Admin management' })

const {
  me,
  filter,
  visibleAdmins,
  countLabel,
  drawerOpen,
  editing,
  draftRole,
  draftModules,
  saving,
  openEdit,
  toggleRole,
  save,
  reactivate,
  confirmOpen,
  confirmKind,
  confirming,
  askConfirm,
  runConfirm,
  loginOpen,
  login,
} = useAdminManagement()
</script>

<template>
  <div>
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <h2 class="flex items-baseline gap-2 leading-[normal]">
        <span class="text-[22px] font-extrabold tracking-[-0.03em] text-ink">Admins</span>
        <span class="text-[15px] text-soft">{{ countLabel }}</span>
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

    <AdminsTable
      class="mt-4"
      :admins="visibleAdmins"
      @edit="openEdit"
    />

    <AdminsEditDrawer
      v-model:open="drawerOpen"
      v-model:role="draftRole"
      v-model:modules="draftModules"
      :admin="editing"
      :is-self="editing?.id === me.id"
      :saving="saving"
      @save="save"
      @toggle-role="toggleRole"
      @reset="askConfirm('reset')"
      @deactivate="askConfirm('deactivate')"
      @reactivate="reactivate"
    />

    <AdminsConfirm
      v-model:open="confirmOpen"
      :kind="confirmKind"
      :first-name="editing?.firstName ?? ''"
      :pending="confirming"
      @confirm="runConfirm"
    />

    <AdminsLoginReady
      v-model:open="loginOpen"
      :login="login"
    />
  </div>
</template>
