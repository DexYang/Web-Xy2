import type { bag, InventoryComponent, key24 } from '../component/InventoryComponent'
import type { Entity } from '../entity/Entity'
import { System } from './System'

const _bag: { [key: number]: string } = {
    1: '一',
    2: '二',
    3: '三',
    4: '四',
    5: '任务'
}

export default class InventorySystem extends System {
    order = 1

    tag = 'InventorySystem'

    requirements = ['Inventory']

    hookedMethod = {
        useItem(this: Entity, target: Entity, where: string, drawer: bag, i: key24) {
            const ic = this.c('Inventory') as InventoryComponent

            const item = ic.properties.value[where][drawer][i]

            const consumption = item.item.script(target)

            if (consumption) {
                item.size -= 1

                if (item.size === 0) {
                    delete ic.properties.value[where][drawer][i]
                }
            }
        },
        moveItem(this: Entity, where: string, sourceDrawer: bag, sourceIndex: key24, target: key24, anotherBag = false) {
            const ic = this.c('Inventory') as InventoryComponent

            let ii = 1
            let targetDrawer
            if (anotherBag) {
                targetDrawer = ic.properties.value[where][_bag[target]] ? _bag[target] : '任务'
                if (targetDrawer === sourceDrawer)
                    return

                if (!ic.properties.value[where][_bag[Math.max(1, target - 1)]])
                    return

                if (sourceDrawer === '任务' || targetDrawer === '任务') {
                    return
                }

                while (ic.properties.value[where][targetDrawer][ii]) ii++
                if (ii > 24) {
                    return
                }
            } else {
                ii = target
                targetDrawer = sourceDrawer
            }

            const targetItem = ic.properties.value[where][targetDrawer][ii]
            const sourceItem = ic.properties.value[where][sourceDrawer][sourceIndex]

            if (targetItem && targetItem.item.name === sourceItem.item.name && targetItem.item.stackable) {
                if (targetItem.size + sourceItem.size <= targetItem.item.maxStack) {
                    targetItem.size = targetItem.size + sourceItem.size
                    delete ic.properties.value[where][sourceDrawer][sourceIndex]
                } else {
                    targetItem.size = targetItem.item.maxStack
                    sourceItem.size = targetItem.size + sourceItem.size - targetItem.item.maxStack
                }
                return
            }

            ic.properties.value[where][targetDrawer][ii] = ic.properties.value[where][sourceDrawer][sourceIndex]

            ic.properties.value[where][sourceDrawer][sourceIndex] = targetItem
        },
        dropItem(this: Entity, where: string, drawer: bag, i: key24) {
            const ic = this.c('Inventory') as InventoryComponent

            delete ic.properties.value[where][drawer][i]
        }
    }
}
