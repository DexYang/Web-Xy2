export default {
    Position: { x: 3020, y: 2260 },
    Character: { charId: 3015, states: ['stand'] },
    NPC: {
        名字: '测试',
        script: () => {
            const pm = usePixiManager()

            pm.sceneState.value.battle = true
        }
    }
}
