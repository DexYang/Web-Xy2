export type ItemCategories = '药品' | '武器' | '头饰' | '衣服' | '鞋子' | '项链' | '面具' | '腰带' | '戒指' | '披风' | '挂件' | '物品' | '矿石' | '变身卡' | '宝石'

export interface ItemProperties {
    name: string
}

export class Item<T extends ItemProperties = ItemProperties> {
    name: string = ''

    tag = 'Item'

    desc: string = ''

    code: string = ''

    category: ItemCategories = '物品'

    subset: string = ''

    stackable: boolean = true

    maxStack: number = 999

    properties?: T

    constructor(properties: T) {
        this.properties = properties
        this.name = properties.name
    }

    script(_target: any): boolean {
        return false
    }

    toJSON() {
        return { ...this.properties }
    }
}
