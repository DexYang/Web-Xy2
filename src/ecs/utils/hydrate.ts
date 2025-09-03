import Components from '../component/index'
import { Entity } from '../entity/Entity'

export default async function hydrate(data: { [key: string]: any }, playerKey?: string) {
    const _entity: Entity = new Entity()

    if ('id' in data) {
        _entity.id = data.id
    }

    if (playerKey) {
        for (const componentTag of Object.keys(data.players[playerKey])) {
            if (!Components[componentTag])
                continue
            const componentInstance = new Components[componentTag](data, playerKey)

            _entity.addComponent(componentInstance)
        }

        _entity.key = playerKey
    } else {
        for (const componentTag of Object.keys(data)) {
            if (!Components[componentTag])
                continue
            const componentInstance = new Components[componentTag](data[componentTag])

            _entity.addComponent(componentInstance)
        }
    }

    await _entity.mountSystem()

    return _entity
}
