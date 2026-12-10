/**
 * @description Detect prefers-reduced-motion for SSR-safe animation toggles
 * @returns {{ prefersReduced: Ref<boolean>, motionEnabled: ComputedRef<boolean> }}
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

export function useReducedMotion() {
  // Prefer reduced on SSR; enable only after client mount when allowed
  const prefersReduced = ref(true)
  const mounted = ref(false)

  onMounted(() => {
    mounted.value = true
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    prefersReduced.value = mq.matches
    const onChange = (event: MediaQueryListEvent) => {
      prefersReduced.value = event.matches
    }
    mq.addEventListener('change', onChange)
    onBeforeUnmount(() => mq.removeEventListener('change', onChange))
  })

  const motionEnabled = computed(() => mounted.value && !prefersReduced.value)

  return { prefersReduced, motionEnabled }
}
