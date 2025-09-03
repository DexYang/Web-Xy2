import type { PixiManager } from '~/managers/PixiManager'
import type { ResourceManager } from '~/managers/ResourceManager'
import { getPixiManager } from '~/managers/PixiManager'
import { getResourceManager } from '~/managers/ResourceManager'

export const useResourceManager: () => ResourceManager = getResourceManager

export const usePixiManager: () => PixiManager = getPixiManager
