<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterView } from 'vue-router'
import { Toaster } from 'vue-sonner'
import { useAuthStore } from '@/stores/auth'
import CookieConsentBanner from '@/components/common/CookieConsentBanner.vue'
import SocialProofToast from '@/components/common/SocialProofToast.vue'
import SkipToContent from '@/components/common/SkipToContent.vue'
import VLibrasWidget from '@/components/common/VLibrasWidget.vue'

const authStore = useAuthStore()

onMounted(() => {
  authStore.hydrateSession()
})
</script>

<template>
  <SkipToContent />
  <Toaster
    position="bottom-right"
    rich-colors
    close-button
    :offset="20"
    :duration="4000"
    :toast-options="{
      style: {
        borderRadius: '14px',
        boxShadow: '0 10px 30px rgba(10, 43, 66, 0.14)',
        fontFamily: 'inherit'
      }
    }"
  />
  <RouterView />
  <CookieConsentBanner />
  <SocialProofToast />
  <VLibrasWidget />
</template>
