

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
     * Не нашлось ни одного родителя со скроллом - отключаем скролл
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
    // @ts-expect-error Свойства WebkitOverflowScrolling нет в CSSStyleDeclaration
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
   * Зум одним пальцем и тапом невозможен
   */
  if (touches.length === 1) {
    return false
  }

  /**
   * Если соотношение не идентичное, значит был применен scale
   */
  return ratio !== 1
}

function isHorizontalScroll(
  startX: number,
  startY: number,
  touches: NonEmptyArray<Touch>,
) {
  /**
   * Лимит, при котором не случится вертикального скролла, но и
   * горизонтальный скролл не будет мукой (двигаться пальцем горизонтально по
   * прямой достаточно неудобно)
   */
  const VERTICAL_LIMIT = 10

  const { screenY, screenX } = touches[0]

  const betweenVerticalLimits =
    screenY <= startY + VERTICAL_LIMIT && screenY >= startY - VERTICAL_LIMIT

  return startX !== screenX && betweenVerticalLimits
}

/**
 * На случай, если в будущем будет range элемент, проигнорируем его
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
   * Определяем, может ли элемент сроллиться
   */
  const scrollable =
    scrolling === 'touch' && (overflowY === 'auto' || overflowY === 'scroll')
  const canScroll = element.scrollHeight > element.offsetHeight

  if (scrollable && canScroll) {
    return (startY: number, currentY: number) => {
      /**
       * Определяем по тачам юзера куда он движется
       */
      const up = startY <= currentY
      const down = startY >= currentY

      /**
       * Если вверх или вниз, а там не будет места, то страница будет баунситься
       */
      const isAtTop = up && element.scrollTop === 0
      const isAtBottom =
        down && element.scrollHeight - element.scrollTop === height

      /**
       * Произойдет ли баунс
       */
      return isAtTop || isAtBottom
    }
  }

  return false
}

type NonEmptyArray<T extends any = any> = [T, ...T[]]
function toNonEmpty<T>(arr: T[]): NonEmptyArray<T> | null {
    return arr.length > 0 ? (arr as NonEmptyArray<T>) : null
  }