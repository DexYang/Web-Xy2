import type { Entity } from '../entity/Entity'
import type { Properties } from './Component'
import hydrate from '../utils/hydrate'
import { Component } from './Component'

export interface PetProperties extends Properties {
    召唤兽: {
        selected: number
        all: Record<string, any>
    }
    宠物: {
        charId: number
        name: string
        等级: number
    }
}

export class PetComponent extends Component<PetProperties> {
    tag = 'Pet'

    all: Record<string, Entity>

    constructor(properties: PetProperties, key: string) {
        super(properties, key)

        this.all = {}

        for (const key in this.properties.value.召唤兽.all) {
            hydrate(this.properties.value.召唤兽.all[key])
                .then((monster) => {
                    this.all[key] = monster as Entity
                })
        }
    }
}
