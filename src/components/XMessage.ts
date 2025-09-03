import { useCssVar, useWindowSize } from '@vueuse/core'
import { ElMessage } from 'element-plus'
import { h } from 'vue'
import { BlobManager } from '~/managers/BlobManager'
import XText from './XText.vue'
import './styles/xMessage.css'

if (import.meta.hot)
    import.meta.hot.accept()

let inited = false

export async function XMessage(text: string) {
    if (!inited) {
        const bm = BlobManager.getInstance()
        const data: any = await bm.get('gires.wdf', '0x8D580095')
        useCssVar('--x-message-bg-url', null).value = `url(${data.pics[0].url})`
        inited = true
    }

    const { height } = useWindowSize()
    ElMessage.info({
        showClose: false,
        message: h(XText, { text: `#Y${text}`, width: 320 }),
        customClass: 'x-message',
        duration: 3000,
        icon: 'no-icon',
        offset: height.value / 3
    })
}
