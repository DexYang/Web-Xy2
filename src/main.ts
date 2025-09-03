import { createApp } from 'vue'
import directives from '~/core/directive'
import pixi from '~/managers/PixiManager'
import App from './App.vue'

import './ecs'
import 'virtual:uno.css'

import '~/core/LighteningBlend'
import '~/core/SimpleOverBlend'

const app = createApp(App)
directives(app)
app.use(pixi)
app.mount('#app')
