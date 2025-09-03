import type { App, DirectiveBinding } from 'vue'
import { useGlobalState } from '~/states/global'

export const hover = {
    mounted: (el: HTMLElement, binding: DirectiveBinding) => {
        const { isOutside, stop: stopMouseIn } = useMouseInElement(el)
        // @ts-expect-error any
        el.__stopMouseIn = stopMouseIn

        const { setCursor } = useGlobalState()

        const visible = ref(false)

        const { stop: stopIntersectionOb } = useIntersectionObserver(el, ([{ isIntersecting }]) => visible.value = isIntersecting)
        // @ts-expect-error any
        el.__stopIntersectionOb = stopIntersectionOb

        watch(isOutside, (outSide) => {
            if (!visible.value)
                return
            if (outSide) {
                setCursor('default')
            } else {
                setCursor(
                    // @ts-expect-error any
                    el.disabled ? 'disabled' : binding.arg || 'pointer'
                )
            }
        })
    },
    unmounted: (el: HTMLElement) => {
        // @ts-expect-error any
        el.__stopMouseIn()
        // @ts-expect-error any
        el.__stopIntersectionOb()
    }
}

export const click = {
    mounted: (el: HTMLElement, binding: DirectiveBinding) => {
        const click = () => {
            mousedown(binding.value?.down[0], binding.value?.down[1])
        }
        el.addEventListener('mousedown', click)
        // @ts-expect-error any
        el.__click = click
    },
    unmounted: (el: HTMLElement) => {
        // @ts-expect-error any
        el.removeEventListener('mousedown', el.__click)
    }
}

export default (app: App<Element>): void => {
    app.directive('click', click)

    app.directive('hover', hover)
}
