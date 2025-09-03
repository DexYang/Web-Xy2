import fs from 'node:fs'
import path from 'node:path'
import Vue from '@vitejs/plugin-vue'
import UnoCSS from 'unocss/vite'
import AutoImport from 'unplugin-auto-import/vite'
import ElementPlus from 'unplugin-element-plus/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import Components from 'unplugin-vue-components/vite'
import { defineConfig } from 'vite'
// import { VitePWA } from 'vite-plugin-pwa'

const optimizeDeps: string[] = []

fs.readdirSync('node_modules/element-plus/es/components').forEach((dirname) => {
    const path = `element-plus/es/components/${dirname}/style/css`
    fs.existsSync(`node_modules/${path}.mjs`) && optimizeDeps.push(path)
})

// https://vitejs.dev/config/
export default defineConfig({
    worker: {
        format: 'es'
    },
    build: {
        target: 'esnext',
        sourcemap: true
    },
    resolve: {
        alias: { '~/': `${path.resolve(__dirname, 'src')}/` }
    },
    base: './',
    plugins: [
        Vue(),
        UnoCSS(),
        // VitePWA({
        //     manifest: {
        //         name: 'PWA Demo',
        //         description: 'A PWA demo built with Vite and vite pwa',
        //         theme_color: '#242424',
        //         // 为了方便，使用svg图标
        //         icons: [
        //             {
        //                 src: '/192.png',
        //                 sizes: '192x192',
        //                 type: 'image/png'
        //             },
        //             {
        //                 src: '/512.png',
        //                 sizes: '512x512',
        //                 type: 'image/png'
        //             }
        //         ]
        //     },

        //     devOptions: {
        //         // 如果想在`vite dev`命令下调试PWA, 必须启用它
        //         enabled: true,
        //         // Vite在dev模式下会使用浏览器原生的ESModule，将type设置为`"module"`与原先的保持一致
        //         type: 'module'
        //     }
        // }),
        AutoImport({
            dts: true,
            eslintrc: {
                enabled: true // <-- this
            },
            imports: [
                'vue',
                '@vueuse/core',
                'pinia'
            ],
            resolvers: [ElementPlusResolver()],
            dirs: [
                './src/composables'
            ],
            vueTemplate: true
        }),
        Components({
            dirs: ['src/components', 'src/ui/**'],
            resolvers: [ElementPlusResolver()],
            extensions: ['vue'],
            dts: true
        }),
        ElementPlus({})
    ],

    optimizeDeps: {
        include: [
            'element-plus/es',
            'gsap',
            'pako',
            'pixi-cull',
            'pixi-viewport',
            'pixi.js/advanced-blend-modes',
            'pathfinding',
            ...optimizeDeps
        ]
    },
    server: {
        port: 5030
    }
})
