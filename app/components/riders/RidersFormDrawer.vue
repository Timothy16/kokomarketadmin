<script setup lang="ts">
import type { Bike, Rider, Shift } from '~/composables/useRiders'

/**
 * Add a rider (name, phone, bike, ID, usual shift), or edit one (bike and shift).
 * Adding creates a 4-digit PIN that is shown once in a pop-up.
 */
const props = defineProps<{ rider?: Rider | null }>()
const open = defineModel<boolean>('open', { default: false })

const { addRider, updateRider } = useRiders()
const { show: toast } = useToast()
const editing = computed(() => !!props.rider)

const name = ref('')
const phone = ref('')
const bike = ref<Bike | ''>('')
const idNumber = ref('')
const shift = ref<Shift | ''>('')
const customShift = ref('')
const errors = reactive<Record<'name' | 'phone' | 'bike' | 'idNumber' | 'shift', string>>({ name: '', phone: '', bike: '', idNumber: '', shift: '' })
const pending = ref(false)
const created = ref<{ name: string, phone: string, pin: string } | null>(null)
const pinOpen = ref(false)

watch(open, (value) => {
  if (!value) return
  const rider = props.rider
  name.value = rider?.name ?? ''
  phone.value = ''
  idNumber.value = ''
  const plainBike = rider?.bike.replace('Shared · ', '')
  bike.value = rider ? (BIKES.find(option => option === plainBike || option === `${plainBike} (shared)`) ?? '') : ''
  const known = SHIFTS.find(option => option === rider?.shift)
  shift.value = rider ? (known ?? 'Custom') : ''
  customShift.value = rider && !known ? rider.shift : ''
  Object.keys(errors).forEach(key => (errors[key as keyof typeof errors] = ''))
}, { immediate: true })

// Clear a field's error as soon as it changes.
watch(name, () => (errors.name = ''))
watch(phone, () => (errors.phone = ''))
watch(bike, () => (errors.bike = ''))
watch(idNumber, () => (errors.idNumber = ''))
watch([shift, customShift], () => (errors.shift = ''))

const shiftText = computed(() => (shift.value === 'Custom' ? customShift.value.trim() : shift.value))

function validate() {
  errors.bike = bike.value ? '' : 'Choose a bike.'
  errors.shift = shiftText.value ? '' : shift.value === 'Custom' ? 'Write the shift, e.g. 6 AM – 2 PM.' : 'Choose a usual shift.'
  if (!editing.value) {
    errors.name = name.value.trim().split(/\s+/).length >= 2 ? '' : 'Enter their first and last name.'
    errors.phone = phone.value.replace(/\D/g, '').length === 9 ? '' : 'Enter a 9-digit Kenyan number, e.g. 712 345 678.'
    errors.idNumber = /^\d{7,8}$/.test(idNumber.value.trim()) ? '' : 'Enter their national ID number (7 or 8 digits).'
  }
  return !Object.values(errors).some(Boolean)
}

async function save() {
  if (!validate() || !bike.value) return
  pending.value = true
  try {
    if (props.rider) {
      await updateRider(props.rider.id, { bike: bike.value.endsWith('(shared)') ? `Shared · ${bike.value.replace(' (shared)', '')}` : bike.value, shift: shiftText.value })
      open.value = false
      toast(`${props.rider.name}'s bike and shift are saved.`)
      return
    }
    const { rider, pin } = await addRider({ name: name.value, phone: phone.value, bike: bike.value, idNumber: idNumber.value, shift: shiftText.value })
    created.value = { name: rider.name, phone: rider.phone, pin }
    open.value = false
    pinOpen.value = true
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <BaseDrawer v-model:open="open">
    <template #header="{ titleId }">
      <h2
        :id="titleId"
        class="text-[22px] font-extrabold leading-[1.2] tracking-[-0.03em] text-ink sm:text-h2 sm:leading-[1.2]"
      >
        {{ rider ? `Edit ${rider.name}` : 'Add a rider' }}
      </h2>
      <p class="mt-1 text-[15px] leading-[1.4] text-soft">
        {{ rider ? `${rider.phone} · they log in with this phone number` : 'They log in to the Koko Rider app with this phone number' }}
      </p>
    </template>

    <div
      role="group"
      aria-label="Rider details"
      class="flex flex-col gap-4"
      @keydown.enter.prevent="save"
    >
      <template v-if="!rider">
        <BaseInput
          id="rider-name"
          v-model="name"
          label="Full name"
          autocomplete="off"
          placeholder="e.g. Daniel Ochieng"
          :error="errors.name"
        />
        <BasePhoneInput
          id="rider-phone"
          v-model="phone"
          label="Phone number"
          autocomplete="off"
          :error="errors.phone"
        />
      </template>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <BaseSelect
          id="rider-bike"
          v-model="bike"
          label="Bike"
          :options="BIKES"
          placeholder="Choose a bike"
          :error="errors.bike"
        />
        <BaseInput
          v-if="!rider"
          id="rider-id"
          v-model="idNumber"
          label="ID number"
          inputmode="numeric"
          autocomplete="off"
          placeholder="e.g. 31234518"
          :error="errors.idNumber"
        />
      </div>
      <fieldset :aria-describedby="errors.shift ? 'rider-shift-error' : undefined">
        <legend class="mb-[7px] text-label leading-[normal] text-ink">
          Usual shift
        </legend>
        <div class="grid grid-cols-2 gap-2.5">
          <BaseRadioCard
            v-for="option in SHIFTS"
            :key="option"
            v-model="shift"
            name="rider-shift"
            :value="option"
            :label="option"
          />
        </div>
        <BaseInput
          v-if="shift === 'Custom'"
          id="rider-custom-shift"
          v-model="customShift"
          class="mt-3"
          label="Custom shift"
          placeholder="e.g. 6 AM – 2 PM"
          autocomplete="off"
        />
        <p
          v-if="errors.shift"
          id="rider-shift-error"
          class="mt-1.5 text-caption text-danger"
        >
          {{ errors.shift }}
        </p>
      </fieldset>
      <p
        v-if="!rider"
        class="flex items-start gap-2.5 rounded-card bg-g-50 px-4 py-3 text-[15px] leading-[1.5] text-ink"
      >
        <IconLock
          :size="17"
          class="mt-0.5 shrink-0 text-g-700"
        />
        <span>When you save, we create a <strong class="font-bold text-g-700">4-digit PIN</strong> and show it once. Tell the rider by phone. They must change it the first time they log in.</span>
      </p>
    </div>

    <template #footer>
      <BaseButton
        variant="secondary"
        class="flex-1 sm:max-w-[140px]"
        @click="open = false"
      >
        Cancel
      </BaseButton>
      <BaseButton
        class="flex-1"
        :loading="pending"
        @click="save"
      >
        <template v-if="rider">
          Save changes
        </template>
        <template v-else>
          <span class="sm:hidden">Add and create PIN</span>
          <span class="hidden sm:inline">Add rider and create PIN</span>
        </template>
      </BaseButton>
    </template>
  </BaseDrawer>

  <BaseModal
    v-model:open="pinOpen"
    :title="`${created?.name.split(' ')[0] ?? ''}'s PIN`"
    description="Shown once. Call the rider and read it to them. They change it the first time they log in."
    :dismissible="false"
    hide-close
  >
    <p
      class="rounded-card bg-g-50 py-5 text-center text-[40px] font-extrabold leading-none tracking-[0.3em] text-g-900"
      aria-live="polite"
    >
      {{ created?.pin }}
    </p>
    <p class="mt-3 text-center text-[15px] text-soft">
      Phone {{ created?.phone }}
    </p>
    <template #footer>
      <BaseButton
        block
        @click="pinOpen = false"
      >
        Done, I've told them
      </BaseButton>
    </template>
  </BaseModal>
</template>
