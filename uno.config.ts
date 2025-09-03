import {
    defineConfig,
    presetAttributify,
    presetIcons,
    presetUno
} from 'unocss'
import { presetScrollbarHide } from 'unocss-preset-scrollbar-hide'

export default defineConfig({
    shortcuts: [],
    rules: [
        ['font-正楷', { 'font-family': '正楷' }],
        ['font-隶书', { 'font-family': '隶书' }],
        ['font-楷书', { 'font-family': '楷书' }],
        ['font-行楷', { 'font-family': '行楷' }],
        ['font-simsun', { 'font-family': 'simsun' }],
        ['font-fangsong', { 'font-family': 'FangSong' }],
        ['font-stsong', { 'font-family': 'STSong' }],
        ['text-gold', { '--un-text-opacity': 1, 'color': 'rgb(218 165 32 / var(--un-text-opacity))' }],
        ['text-gold-dark', { '--un-text-opacity': 1, 'color': 'rgb(198 145 12 / var(--un-text-opacity))' }],
        ['border-gold', { '--un-border-opacity': 1, 'border-color': 'rgb(218 165 32 / var(--un-text-opacity))' }],
        ['border-gold-dark', { '--un-border-opacity': 1, 'border-color': 'rgb(198 145 12 / var(--un-text-opacity))' }]
    ],
    presets: [
        presetUno(),
        presetAttributify(),
        presetScrollbarHide(), // scrollbar-hide
        presetIcons({
            scale: 1.2,
            warn: true
        })
    ]
})
