export interface Properties {
    [key: string ]: any
}

export class Component<T> {
    tag: string = ''

    properties: Ref<T>

    constructor(data: any, playerKey?: string) {
        if (playerKey) {
            this.properties = computed({
                get: () => {
                    return data.players[playerKey][this.tag]
                },
                set: (value) => {
                    data.players[playerKey][this.tag] = value
                }
            })
        } else {
            this.properties = ref(data)
        }
    }
}
