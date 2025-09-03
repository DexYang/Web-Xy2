import type { Entity } from '~/ecs/entity/Entity'
import { Item } from '~/data/items/Item'

export class Drug extends Item {
    tag = 'Drug'

    category = '药品' as const

    HP: number = 0

    MP: number = 0

    script(target: Entity) {
        target.c('Attribute').properties.value.气血[0] = Math.min(target.c('Attribute').properties.value.气血[1], target.c('Attribute').properties.value.气血[0] + this.HP)
        target.c('Attribute').properties.value.法力[0] = Math.min(target.c('Attribute').properties.value.法力[1], target.c('Attribute').properties.value.法力[0] + this.MP)
        return true
    }
}
