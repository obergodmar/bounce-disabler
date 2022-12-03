export class BounceDisabler {
  private startX = 0
  private startY = 0

  private onTouchMove(e: TouchEvent) {
    const touches = getTouches(e)

    if (
      !e.target ||
      !touches ||
      isZoomGesture(touches) ||
      isHorizontalScroll(this.startX, this.startY, touches)
    ) {
      return
    }

    let element: HTMLElement = e.target as HTMLElement

    while (element !== document.body) {
      if (isRangeElement(element)) {
        return
      }

      const canBounce = isScrollable(element)

      if (canBounce) {
        const willBounce = canBounce(this.startY, touches[0].screenY)

        if (willBounce) {
          e.preventDefault()
        }

        return
      }

      const nextElement = element.parentElement

      if (nextElement) {
        element = nextElement
      } else {
        break
      }
    }

    /**
     * There are no parents with scroll, so disable it
     */
    e.preventDefault()
  }

  private onTouchStart(e: TouchEvent) {
    const touches = getTouches(e)

    if (!touches) {
      return
    }

    this.startX = touches[0].screenX

    this.startY = touches[0].screenY
  }

  public enable(): void {
    window.addEventListener('touchstart', this.onTouchStart, { passive: false })

    window.addEventListener('touchmove', this.onTouchMove, { passive: false })
  }

  public disable(): void {
    window.removeEventListener('touchstart', this.onTouchStart, false)

    window.removeEventListener('touchmove', this.onTouchMove, false)
  }

  static supported(): boolean {
    const testDiv = document.createElement('div')

    document.documentElement.appendChild(testDiv)

    // @ts-expect-error The prop WebkitOverflowScrolling isn't in CSSStyleDeclaration for some reason
    testDiv.style.WebkitOverflowScrolling = 'touch'
    const isScrollSupported =
      'getComputedStyle' in window &&
      window
        .getComputedStyle(testDiv)
        .getPropertyValue('-webkit-overflow-scrolling') === 'touch'

    document.documentElement.removeChild(testDiv)

    return isScrollSupported
  }
}

function getTouches(event: TouchEvent) {
  return toNonEmpty(Array.from(event.touches))
}

function isZoomGesture(touches: NonEmptyArray<Touch>) {
  const ratio = window.innerWidth / window.document.documentElement.clientWidth

  /**
   * Can't zoom with one finger
   */
  if (touches.length === 1) {
    return false
  }

  /**
   * If isn't identical then there is scale
   */
  return ratio !== 1
}

function isHorizontalScroll(
  startX: number,
  startY: number,
  touches: NonEmptyArray<Touch>,
) {
  /**
   * This is the limit for horizontal scroll which won't trigger the vertical one
   */
  const VERTICAL_LIMIT = 10

  const { screenY, screenX } = touches[0]

  const betweenVerticalLimits =
    screenY <= startY + VERTICAL_LIMIT && screenY >= startY - VERTICAL_LIMIT

  return startX !== screenX && betweenVerticalLimits
}

/**
 * Detect range element
 */
function isRangeElement(element: HTMLElement) {
  return (
    element.nodeName === 'INPUT' && element.getAttribute('type') === 'range'
  )
}

function isScrollable(element: HTMLElement) {
  const style = window.getComputedStyle(element)

  const scrolling = style.getPropertyValue('-webkit-overflow-scrolling')
  const overflowY = style.getPropertyValue('overflow-y')
  const height = parseInt(style.getPropertyValue('height'), 10)

  /**
   * Detecting if the element is scrollable
   */
  const scrollable =
    scrolling === 'touch' && (overflowY === 'auto' || overflowY === 'scroll')

  const canScroll = element.scrollHeight > element.offsetHeight

  if (scrollable && canScroll) {
    return (startY: number, currentY: number) => {
      /**
       * Detecting where a user is going
       */
      const up = startY <= currentY
      const down = startY >= currentY

      /**
       * If a user is going up and there is no space then there will be bounce
       */
      const isAtTop = up && element.scrollTop === 0
      const isAtBottom =
        down && element.scrollHeight - element.scrollTop === height

      /**
       * Will be bounce
       */
      return isAtTop || isAtBottom
    }
  }

  return false
}

export default BounceDisabler

type NonEmptyArray<T extends any = any> = [T, ...T[]]
function toNonEmpty<T>(arr: T[]): NonEmptyArray<T> | null {
  return arr.length > 0 ? (arr as NonEmptyArray<T>) : null
}
