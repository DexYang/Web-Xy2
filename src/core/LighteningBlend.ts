import type { ExtensionMetadata } from 'pixi.js'
import { BlendModeFilter, extensions, ExtensionType } from 'pixi.js'

export class LighteningBlend extends BlendModeFilter {
    public static extension: ExtensionMetadata = {
        name: 'lightening',
        type: ExtensionType.BlendMode
    }

    constructor() {
        super({
            gl: {
                functions: ``,
                main: `
                finalColor = vec4(front.rgb * 1.5, front.a);
                `
            },
            gpu: {
                functions: ``,
                main: `
                out = vec4<f32>(front.rgb * 1.5, front.a);
            `
            }
        })
    }
}

extensions.add(LighteningBlend)
