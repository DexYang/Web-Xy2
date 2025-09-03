import type { DataConnection } from 'peerjs'
import type { IPath } from '~/data/model/path'
/* eslint-disable no-console */
import type { IPlayerData } from '~/data/model/player'
import type { Entity } from '~/ecs/entity/Entity'
import type PlayerSystem from '~/ecs/system/PlayerSystem'
import { Peer } from 'peerjs'
import { ref } from 'vue'
import { getSystem } from '~/ecs/system'
import hydrate from '~/ecs/utils/hydrate'

export const useConnectionState = createGlobalState(
    () => {
        const channel = new BroadcastChannel('__local__xy__connection__')

        const peer = new Peer()

        const peersPool = ref<Record<string, DataConnection>>({})

        const id = ref<string>('')

        const currentAccountStorage = ref()

        const remotePlayersRef = ref<{ players: Record<string, IPlayerData> }>({
            players: {}
        })

        const broadcast = (data: any) => {
            data = JSON.stringify(data)
            Object.values(peersPool.value).forEach((item) => {
                item.send(data)
            })
            channel.postMessage(data)
        }

        const receive = async (_data: any) => {
            _data = JSON.parse(_data)
            console.log(_data)

            if (_data.type === 'players') {
                const { data: keys } = _data
                for (const key of keys) {
                    if (!(key in remotePlayersRef.value.players)) {
                        broadcast({
                            type: 'getPlayer',
                            data: key
                        })
                    } else {
                        remotePlayersRef.value.players[key].lastHeartbeat = new Date()
                    }
                }
            } else if (_data.type === 'addPlayer') {
                const { data }: { data: IPlayerData } = _data
                if (data.key in remotePlayersRef.value.players) {
                    return
                }
                remotePlayersRef.value.players[data.key] = data
                await hydrate(
                    remotePlayersRef,
                    data.key
                ) as Entity
            } else if (_data.type === 'getPlayer') {
                const { data: key } = _data
                if (key in currentAccountStorage.value.players) {
                    broadcast({
                        type: 'addPlayer',
                        data: currentAccountStorage.value.players[key]
                    })
                }
            } else if (_data.type === 'path') {
                const { data }: { data: IPath } = _data

                const playerSystem = getSystem('Player') as PlayerSystem

                playerSystem.entityIndex[data.key].call(
                    'setNewTarget',
                    data.path,
                    data.isRunning,
                    data.map
                )
            }
        }

        const send = (peerId: string, data: any) => {
            data = JSON.stringify(data)
            if (peerId in peersPool.value)
                peersPool.value[peerId].send(data)
        }

        const onOpen = (conn: DataConnection) => {
            return () => {
                console.log('连接成功:', conn.peer)
            }
        }

        channel.onmessage = (event: any) => {
            receive(event.data)
        }

        // 初始化
        peer.on('open', (_id) => {
            console.log(`My peer ID is: ${_id}`)
            id.value = _id
        })

        // 被连接
        peer.on('connection', (conn) => {
            peersPool.value[conn.peer] = conn
            conn.on('open', onOpen(conn))
            conn.on('data', receive)
        })

        // 主动连接
        const connect = (peerId: string) => {
            const conn = peer.connect(peerId)
            peersPool.value[peerId] = conn
            conn.on('open', onOpen(conn))
            conn.on('data', receive)
        }

        const { resume: startSync } = useIntervalFn(
            sync,
            5000,
            {
                immediate: false
            }
        )

        function sync() {
            const keys = Object.keys(currentAccountStorage.value!.players)

            broadcast({
                type: 'players',
                data: keys
            })
        }

        function startConnectionSync(value: any) {
            currentAccountStorage.value = value
            startSync()
        }

        return {
            id,
            peer,
            connect,
            broadcast,
            send,
            startConnectionSync,
            startSync
        }
    }
)
