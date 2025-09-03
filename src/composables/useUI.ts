import { useUIStorage } from '~/states/ui'

export function useUI() {
    const { ui_prefer } = useUIStorage.value
    const ui_flag = computed(() => ui_prefer === '经典红木')
    const ui_path = computed(() =>
        ui_prefer === '经典红木'
            ? '拼合元素老界面'
            : '拼合元素新界面')
    return { ui_prefer, ui_flag, ui_path }
}
