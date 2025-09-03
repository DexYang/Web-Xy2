export default {
    经典红木: {
        static: {
            backgorund: { wdf: 'gires2.wdf', was_hash: 'login/passwd.tcp', x: 0, y: 0, z: 0 }
        },
        buttons: {
            进入: { wdf: 'gires2.wdf', was_hash: 'login/login.tca', x: 249, y: 261 },
            取消: { wdf: 'gires2.wdf', was_hash: 'login/cancel.tca', x: 349, y: 261 },
            离开: { wdf: 'gires2.wdf', was_hash: 'login/exit.tca', x: 449, y: 261 }
        },
        input: {
            username: { x: 270, y: 183, w: 248 },
            password: { x: 270, y: 220, w: 248 }
        }
    }
} as Record<string, any>
