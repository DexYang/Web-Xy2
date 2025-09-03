import { BlobManager } from '~/managers/BlobManager'

const bm = BlobManager.getInstance()

export function useLoad(
    props: { wdf: string, pathHash: string, releasable?: boolean },
    animation: boolean = false
) {
    const onePic = ref(false)

    const normal = ref({
        url: '',
        wpx: '',
        hpx: '',
        xpx: '',
        ypx: '',
        _url: '',
        w: 0,
        h: 0,
        x: 0,
        y: 0
    })

    const active = ref({
        url: '',
        wpx: '',
        hpx: '',
        xpx: '',
        ypx: '',
        w: 0,
        h: 0,
        x: 0,
        y: 0
    })

    const hover = ref({
        url: '',
        wpx: '',
        hpx: '',
        xpx: '',
        ypx: '',
        w: 0,
        h: 0,
        x: 0,
        y: 0
    })

    async function load() {
        const data: any = await bm.get(props.wdf, props.pathHash, animation)

        if (data.pics) {
            let index = 0

            normal.value.url = `url(${data.pics[index].url})`
            normal.value.wpx = `${data.pics[index].w}px`
            normal.value.hpx = `${data.pics[index].h}px`
            normal.value.xpx = `${data.pics[index].x}px`
            normal.value.ypx = `${data.pics[index].y}px`
            normal.value._url = data.pics[index].url
            normal.value.w = data.pics[index].w
            normal.value.h = data.pics[index].h
            normal.value.x = data.pics[index].x
            normal.value.y = data.pics[index].y

            if (data.pics.length > 1)
                index += 1
            else
                onePic.value = true

            active.value.url = `url(${data.pics[index].url})`
            active.value.wpx = `${data.pics[index].w}px`
            active.value.hpx = `${data.pics[index].h}px`
            active.value.xpx = `${data.pics[index].x}px`
            active.value.ypx = `${data.pics[index].y}px`
            active.value.w = data.pics[index].w
            active.value.h = data.pics[index].h
            active.value.x = data.pics[index].x
            active.value.y = data.pics[index].y

            if (data.pics.length > 2)
                index += 1
            hover.value.url = `url(${data.pics[index].url})`
            hover.value.wpx = `${data.pics[index].w}px`
            hover.value.hpx = `${data.pics[index].h}px`
            hover.value.xpx = `${data.pics[index].x}px`
            hover.value.ypx = `${data.pics[index].y}px`
            hover.value.w = data.pics[index].w
            hover.value.h = data.pics[index].h
            hover.value.x = data.pics[index].x
            hover.value.y = data.pics[index].y
        }
    }

    function release() {
        props.releasable && bm.release(props.wdf, props.pathHash)
    }

    if (props.wdf !== '' && props.pathHash !== '') {
        onBeforeMount(load)
        onBeforeUnmount(release)
    }

    return { normal, active, hover, onePic }
}
