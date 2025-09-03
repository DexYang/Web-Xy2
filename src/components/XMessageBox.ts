import { ElMessageBox } from 'element-plus'
import XLink from '~/components/XLink.vue'
import XStatic from '~/components/XStatic.vue'
import XText from './XText.vue'
import './styles/xMessageBox.css?url'

if (import.meta.hot)
    import.meta.hot.accept()

export interface Option {
    text: string
    callback: () => boolean | void
}

export interface MessageBoxOption {
    charId?: number
    type?: 'plain' | 'xtext'
    title?: string
    options: Array<Option>
    onClose?: () => void
}

export async function XMessageBox(op: MessageBoxOption) {
    op.type = op.type || 'plain'

    const { ui_prefer } = useUI()

    const isSmall = op.options.length < 4

    const optionVNodes = op.options.map((item: Option) => {
        return h(
            XLink,
            {
                onClick: () => {
                    !item.callback() && ElMessageBox.close()
                },
                class: 'z-1',
                style: { 'display': 'block', 'margin-bottom': '5px' }
            },
            op.type === 'plain'
                ? () => item.text
                : [
                        h(
                            XText,
                            {
                                width: 400,
                                text: `#Y${item.text}`
                            }
                        )
                    ]
        )
    })

    op.title && optionVNodes.splice(0, 0, h(
        XText,
        {
            text: op.title,
            width: 400,
            style: { 'margin-bottom': '15px' }
        }
    ))

    nextTick(() => {
        ElMessageBox({
            message: h(
                'div',
                {
                    onContextmenu: () => {
                    // ElMessageBox.close()
                        op.onClose && op.onClose()
                    }
                },
                [
                    op.charId
                        ? h(
                            XStatic,
                            {
                                wdf: 'photo.wdf',
                                pathHash: `${op.charId > 2000 ? 'npc' : 'hero'}/${op.charId}.tga`,
                                class: 'absolute z-1',
                                style: { transform: 'translateY(-100%)' }
                            }
                        )
                        : null,
                    h(
                        XStatic,
                        {
                            wdf: 'gires4.wdf',
                            pathHash: `${ui_prefer}/窗口底图/${isSmall ? '小' : '大'}对话框.tcp`,
                            class: 'absolute z-0'
                        }
                    ),
                    h(
                        'div',
                        {
                            class: 'absolute z-1',
                            style: { padding: '20px' }
                        },
                        optionVNodes
                    )
                ]
            ),
            customStyle: { height: isSmall ? '145px' : '212px', overflow: 'visible' },
            draggable: true,
            showClose: false,
            showCancelButton: false,
            showConfirmButton: false,
            closeOnClickModal: false
        }).catch(() => {})
    })
}
