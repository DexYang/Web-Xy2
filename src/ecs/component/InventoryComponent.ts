import type { Properties } from './Component'
import type { Item } from '~/data/items/Item'
import ITEMS from '~/data/items/index'
import { Component } from './Component'

export interface InventoryItem {
    item: Item
    size: number
}

export type bag = '一' | '二' | '三' | '四' | '任务'
export type key24 = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24

export interface InventoryProperties extends Properties {
    金钱: number
    存款: number
    包裹: Record<bag, Record<key24, InventoryItem>>
    当铺: Record<bag, Record<key24, InventoryItem>>
}

export class InventoryComponent extends Component<InventoryProperties> {
    tag = 'Inventory'

    constructor(properties: InventoryProperties, key: string) {
        super(properties, key)
        for (const bigBag of ['包裹', '当铺']) {
            for (const bag of ['一', '二', '三', '四', '任务']) {
                if (bag in this.properties.value[bigBag]) {
                    for (const location in this.properties.value[bigBag][bag as bag]) {
                        const item = this.properties.value[bigBag][bag as bag][location as unknown as key24].item

                        this.properties.value[bigBag][bag as bag][location as unknown as key24].item = new ITEMS[item.name](item)
                    }
                }
            }
        }
    }
}
