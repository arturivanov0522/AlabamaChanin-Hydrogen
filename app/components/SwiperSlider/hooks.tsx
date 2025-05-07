import { useState, useEffect } from 'react'

/**
 * hack to get the slider to render properly.
 * @link https://stackoverflow.com/questions/43770106/swiper-slider-not-working-unless-page-is-resized
 * @param items any array of items
 */
export function useTriggerResizeOnce(items: any = []) {
  const [resizeTriggerCalled, setResizeTriggerCalled] = useState(false)
  useEffect(() => {
    if (items.length && !resizeTriggerCalled) {
      setTimeout(() => {
        window.dispatchEvent(new Event('resize'))
        setResizeTriggerCalled(true)
      }, 1000)
    }
  }, [items.length, resizeTriggerCalled])
}
