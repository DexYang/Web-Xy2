import { getPixiManager } from '~/managers/PixiManager'

export async function usePM() {
    const pm = getPixiManager()

    return pm
}
