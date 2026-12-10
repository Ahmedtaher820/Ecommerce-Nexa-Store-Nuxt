<script setup lang="ts">
/**
 * @description Thin-stroke line icon set (Lucide-like) for storefront + admin chrome
 * @returns {void}
 */
/***************************************
 **** Section Documentation ***********
 **************************************/
//#region Documentation
// Single consistent SVG icon component — stroke icons only, 24 viewBox, no mixed glyph fonts.
//#endregion

/***************************************
 **** Section Props Declaration  ******
 **************************************/
//#region Props
const props = withDefaults(
  defineProps<{
    name:
      | 'search'
      | 'user'
      | 'heart'
      | 'heart-filled'
      | 'bag'
      | 'menu'
      | 'close'
      | 'chevron-down'
      | 'chevron-left'
      | 'chevron-right'
      | 'globe'
      | 'dashboard'
      | 'package'
      | 'clipboard'
      | 'users'
      | 'star'
      | 'chart'
      | 'settings'
      | 'logout'
      | 'tag'
      | 'folder'
      | 'message'
      | 'home'
    size?: number | string
    strokeWidth?: number | string
    className?: string
  }>(),
  {
    size: 22,
    strokeWidth: 1.5,
    className: ''
  }
)
//#endregion

/***************************************
 **** Section Computed Variables  ******
 **************************************/
//#region Computed
const px = computed(() => `${props.size}`)
//#endregion
</script>

<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    :width="px"
    :height="px"
    viewBox="0 0 24 24"
    fill="none"
    :stroke-width="strokeWidth"
    stroke="currentColor"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
    :class="['inline-block shrink-0', className]"
  >
    <template v-if="name === 'search'">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </template>
    <template v-else-if="name === 'user'">
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5.5 19.5a6.5 6.5 0 0 1 13 0" />
    </template>
    <template v-else-if="name === 'heart'">
      <path d="M12 20s-7-4.5-7-9.2A3.8 3.8 0 0 1 12 7.2a3.8 3.8 0 0 1 7 3.6C19 15.5 12 20 12 20z" />
    </template>
    <template v-else-if="name === 'heart-filled'">
      <path
        fill="currentColor"
        stroke="none"
        d="M12 20s-7-4.5-7-9.2A3.8 3.8 0 0 1 12 7.2a3.8 3.8 0 0 1 7 3.6C19 15.5 12 20 12 20z"
      />
    </template>
    <template v-else-if="name === 'bag'">
      <path d="M6 8h12l-.8 11.2a2 2 0 0 1-2 1.8H8.8a2 2 0 0 1-2-1.8L6 8z" />
      <path d="M9 8V7a3 3 0 0 1 6 0v1" />
    </template>
    <template v-else-if="name === 'menu'">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </template>
    <template v-else-if="name === 'close'">
      <path d="M6 6l12 12M18 6 6 18" />
    </template>
    <template v-else-if="name === 'chevron-down'">
      <path d="m6 9 6 6 6-6" />
    </template>
    <template v-else-if="name === 'chevron-left'">
      <path d="m15 6-6 6 6 6" />
    </template>
    <template v-else-if="name === 'chevron-right'">
      <path d="m9 6 6 6-6 6" />
    </template>
    <template v-else-if="name === 'globe'">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </template>
    <template v-else-if="name === 'dashboard'">
      <rect x="3.5" y="3.5" width="7" height="7" rx="1" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1" />
    </template>
    <template v-else-if="name === 'package'">
      <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3z" />
      <path d="M12 12 4 7.5M12 12l8-4.5M12 12v9" />
    </template>
    <template v-else-if="name === 'clipboard'">
      <rect x="6" y="5" width="12" height="15" rx="2" />
      <path d="M9 5V4h6v1" />
      <path d="M9 10h6M9 14h6" />
    </template>
    <template v-else-if="name === 'users'">
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M16 19a4.5 4.5 0 0 1 4.5-4.2" />
    </template>
    <template v-else-if="name === 'star'">
      <path d="m12 3.5 2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 15.8 7.2 18.4l.9-5.4L4.2 9.2l5.4-.8L12 3.5z" />
    </template>
    <template v-else-if="name === 'chart'">
      <path d="M4 19h16" />
      <path d="M7 16V10M12 16V6M17 16v-4" />
    </template>
    <template v-else-if="name === 'settings'">
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3.5v2M12 18.5v2M4.9 6.5l1.4 1.4M17.7 16.1l1.4 1.4M3.5 12h2M18.5 12h2M4.9 17.5l1.4-1.4M17.7 7.9l1.4-1.4" />
    </template>
    <template v-else-if="name === 'logout'">
      <path d="M10 5H7a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3" />
      <path d="M15 16l4-4-4-4M9 12h10" />
    </template>
    <template v-else-if="name === 'tag'">
      <path d="M3 12V5a2 2 0 0 1 2-2h7l9 9-9 9-9-9z" />
      <circle cx="8.5" cy="8.5" r="1.2" />
    </template>
    <template v-else-if="name === 'folder'">
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
    </template>
    <template v-else-if="name === 'message'">
      <path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9l-4 3v-3H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z" />
    </template>
    <template v-else-if="name === 'home'">
      <path d="m4 11 8-7 8 7" />
      <path d="M6 10.5V19h12v-8.5" />
    </template>
  </svg>
</template>
