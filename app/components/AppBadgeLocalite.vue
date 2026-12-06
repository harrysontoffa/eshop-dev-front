<template>

    <span
        :class="badgeColor[props.color]" class="inline-flex w-fit items-center  gap-1.5 rounded-full bg-[#FCE4DC] px-3 py-1 text-sm font-semibold text-[#E0683A]"
      >
        <Icon name="feather:map-pin" class="size-4" />
        {{ props.text }}
      </span>

</template>
<script setup lang="ts">
const  badgeColor: Record<string, string> = {
    "green": "btn-primary",
    "blue"  : "bg-blue-500",
    "gray": "bg-gray-500",
    "red": "bg-red-500",
    "orange":"bg-[#FCE4DC]"
}

const props = defineProps<{
  text: string
  color: 'blue' | 'gray' | 'red' | 'orange' |'green' // Typage strict des couleurs autorisées
}>()


</script>