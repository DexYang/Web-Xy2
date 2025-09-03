import { TextStyle } from 'pixi.js'

export function getTextStyle(color: string): TextStyle {
    return new TextStyle({
        fontFamily: 'simsun',
        fontSize: 18,
        fill: color,
        fontWeight: '500',
        dropShadow: {
            alpha: 1,
            angle: 0,
            color: '#000',
            distance: 1,
            blur: 0
        },

        stroke: { color: color.replace('F', '7'), width: 1, alignment: 0.5, alpha: 0.5 },
        wordWrap: true
    })
}
