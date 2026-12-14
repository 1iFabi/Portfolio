import { driver, type Driver } from 'driver.js'
import 'driver.js/dist/driver.css'
import { useCallback, useEffect, useRef } from 'react'
import { content } from '../content'
import { useLang } from '../i18n'
import { prefersReducedMotion } from '../webgl'
import { storage } from '../storage'

const SEEN = 'menuTour'

/**
 * The main-menu guide (driver.js, as in GenomIA), told by Fabi's Tee. It opens by itself on the first
 * visit to the menu; `start` reopens it from the "?" hint. While it is open, App ignores the menu keys.
 */
export function useMenuTour() {
  const { t } = useLang()
  const active = useRef<Driver | null>(null)

  const start = useCallback(() => {
    const reduce = prefersReducedMotion()
    active.current?.destroy()
    const steps = content.tour.map((s) => ({
      element: s.target ? (document.querySelector<HTMLElement>(`[data-tour="${s.target}"]`) ?? undefined) : undefined,
      popover: { title: t(s.title), description: t(s.text) },
    }))
    const tour = driver({
      showProgress: true,
      progressText: t(content.ui.tourProgress),
      prevBtnText: t(content.ui.tourPrev),
      nextBtnText: t(content.ui.tourNext),
      doneBtnText: t(content.ui.tourDone),
      popoverClass: 'menu-tour',
      animate: !reduce,
      overlayColor: '#05040a',
      overlayOpacity: 0.7,
      stagePadding: 10,
      stageRadius: 10,
      popoverOffset: 52, // room for the Tee peeking over the bubble
      steps,
      onPopoverRender: (popover, { state }) => {
        const tee = document.createElement('img')
        tee.className = 'menu-tour__tee'
        tee.src = '/tee-guide.png'
        tee.alt = ''
        popover.wrapper.prepend(tee)
        // a worded way out beside the small ×; the last step's button already is one
        if ((state.activeIndex ?? 0) < steps.length - 1) {
          const skip = document.createElement('button')
          skip.type = 'button'
          skip.className = 'menu-tour__skip'
          skip.textContent = t(content.ui.tourSkip)
          skip.addEventListener('click', () => tour.destroy())
          popover.footerButtons.prepend(skip)
        }
      },
      // done, skipped or closed: it does not open by itself again
      onDestroyed: () => {
        storage.set(SEEN, '1')
        active.current = null
      },
    })
    active.current = tour
    tour.drive()
  }, [t])

  useEffect(() => {
    if (storage.get(SEEN)) return
    const id = setTimeout(start, 700) // after the menu has faded in
    return () => clearTimeout(id) // once per menu visit, not again on a language change
  }, [])

  useEffect(() => () => active.current?.destroy(), [])

  return start
}
