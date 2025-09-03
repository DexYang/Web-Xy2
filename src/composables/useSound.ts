import sounds from '~/data/path/sound'
import { useSoundManager } from '~/managers/SoundManager'

const buttonDown = sounds.button_down

export function mousedown(wdf = buttonDown[0], pathHash = buttonDown[1]) {
    const sndManager = useSoundManager()
    sndManager.play(wdf, pathHash, false, true)
}
