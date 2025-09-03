import type { IPortal } from '~/scenes'

export const map_id = 'newscene/1410.map'

export const battle_map_id = 'scene/0001.map'

export const portals = [
    {
        x: 100,
        y: 320,
        target: '化生寺',
        targetX: 3675,
        targetY: 2715
    },
    {
        x: 8650,
        y: 375,
        target: '皇宫',
        targetX: 625,
        targetY: 2375
    },
    {
        x: 7850,
        y: 5000,
        target: '长安东',
        targetX: 635,
        targetY: 725
    },
    {
        x: 370,
        y: 4630,
        target: '大唐境内',
        targetX: 8275,
        targetY: 430
    }
] as Array<IPortal>
