import type { ExtensionMetadata } from 'pixi.js'
import { BlendModeFilter, extensions, ExtensionType } from 'pixi.js'

export class SimpleOverBlend extends BlendModeFilter {
    public static extension: ExtensionMetadata = {
        name: 'simple-over',
        type: ExtensionType.BlendMode
    }

    constructor() {
        super({
            gl: {
                functions: ``,
                main: `
                finalColor = vec4(front.rgb, front.a);
                `
            },
            gpu: {
                functions: ``,
                main: `
                out = vec4<f32>(front.rgb, front.a);
            `
            }
        })
    }
}

extensions.add(SimpleOverBlend)
