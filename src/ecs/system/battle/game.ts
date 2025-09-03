function militia({ events }: any) {
    events.setActivePlayers({ others: 'discard', minMoves: 1, maxMoves: 1 })
}

function discard() {}

const game = {
    moves: { militia },
    turn: {
        stages: {
            discard: {
                moves: { discard }
            }
        }
    }
}

export default game
