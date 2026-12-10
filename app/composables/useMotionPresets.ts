/**
 * @description Shared Motion for Vue presets that collapse under reduced motion / SSR
 * @returns {{ fadeUp: ComputedRef<object>, staggerCard: (index: number) => object, heroMotion: ComputedRef<object> }}
 */
/***************************************
 **** Section Module Documentation ****
 **************************************/
//#region Documentation
// Sumaya-style docs: description / params / returns maintained with the file.
//#endregion

import { useReducedMotion as useNexaReducedMotion } from './useReducedMotion'

export function useMotionPresets() {
  const { motionEnabled } = useNexaReducedMotion()

  const staticFade = { initial: { opacity: 1, y: 0 }, enter: { opacity: 1, y: 0 } }
  const staticHero = { initial: { opacity: 1, scale: 1 }, enter: { opacity: 1, scale: 1 } }

  const fadeUp = computed(() =>
    motionEnabled.value
      ? {
          initial: { opacity: 0, y: 24 },
          enter: { opacity: 1, y: 0, transition: { duration: 500, ease: 'easeOut' } }
        }
      : staticFade
  )

  /**
   * @description Staggered card entrance
   * @param {number} index
   * @returns {object}
   */
  function staggerCard(index: number) {
    if (!motionEnabled.value) {
      return { initial: { opacity: 1, y: 0 }, visibleOnce: { opacity: 1, y: 0 } }
    }
    return {
      initial: { opacity: 0, y: 20 },
      visibleOnce: {
        opacity: 1,
        y: 0,
        transition: { delay: Math.min(index, 6) * 70, duration: 450 }
      }
    }
  }

  const heroMotion = computed(() =>
    motionEnabled.value
      ? {
          initial: { opacity: 0, scale: 1.04 },
          enter: { opacity: 1, scale: 1, transition: { duration: 700, ease: 'easeOut' } }
        }
      : staticHero
  )

  return { fadeUp, staggerCard, heroMotion }
}
