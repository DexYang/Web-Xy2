<script name="XText" lang="ts">
import { computed, defineComponent, h } from 'vue'
import { translate } from '../core/richText'
import XEmote from './XEmote.vue'

export default defineComponent({
    name: 'XText',
    props: {
        text: {
            type: String,
            required: true
        },
        width: {
            type: Number,
            default: 100
        }
    },
    setup(props, ctx) {
        const contents = computed(() => translate(props.text))
        const getStyle = () => {
            return {
                'font': '0.8rem sans-serif',
                'color': '#FFFFFF',
                'font-weight': 'normal',
                'font-style': 'normal',
                'text-shadow': '0 0 1px #32003C'
            }
        }
        let style = getStyle()
        return () => [
            h('p', { ...ctx.attrs, style: { 'width': `${props.width}px`, 'overflow-wrap': 'break-word', ...ctx.attrs.style! } }, [
                contents.value.map((item: string | Array<string>) => {
                    if (typeof item === 'string') {
                        return h('span', { style: { ...style } }, item)
                    } else if (item[0] === 'EMOTE') {
                        return h(XEmote, { num: Number.parseInt(item[1]) })
                    } else if (item[0] === 'color') {
                        style.color = item[1]
                    } else if (item[0] === 'mode') {
                        if (item[1] === 'bold')
                            style['font-weight'] = 'bold'
                        else if (item[1] === 'italic')
                            style['font-style'] = 'italic'
                        else if (item[1] === 'reset')
                            style = getStyle()
                        else if (item[1] === 'enter')
                            return h('br')
                    }
                    return ''
                })
            ])
        ]
    }
})
</script>
