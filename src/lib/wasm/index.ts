// @ts-expect-error any
import wasm from './wasmxy2.js'

const Module = await wasm()

export default Module
