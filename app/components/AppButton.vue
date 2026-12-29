<template>
<button :disabled="props.isDiabled" type="button" :class="buttonColor[props.color]" class="btn btn-primary mt-2 w-max">
        <Icon name="feather:shopping-cart" class="size-5" />
        {{ props.text }}
      </button>
</template>
<script setup lang="ts">
// Bouton générique : le @click posé par le parent est transmis automatiquement au <button>

const  buttonColor: Record<string, string> = {
    "green": "btn-primary",
    "blue"  : "bg-blue-500",
    "gray": "bg-gray-500",
    "red": "bg-red-500",
    "orange":"bg-orange-500"
}

const props = defineProps<{
  text: string
  isDiabled:boolean
  color: 'blue' | 'gray' | 'red' | 'orange' |'green' // Typage strict des couleurs autorisées
}>()




</script>