<template>
  <router-view />
</template>

<style>
@keyframes flash {
  0%, 100% { opacity: 0; }
  50% { opacity: 1; }
}

.animate-flash {
  animation: flash 0.3s ease-in-out;
}
</style>
