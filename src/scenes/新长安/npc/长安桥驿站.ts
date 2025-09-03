import { XMessageBox } from '~/components/XMessageBox'

const cards = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 10, 10]
function getRandomCard() {
    return cards[Math.floor(Math.random() * cards.length)]
}

export default {
    Position: { x: 4320, y: 2860 },
    Character: { charId: 3015, states: ['stand'] },
    NPC: {
        名字: '长安桥驿站',
        script: () => {
            XMessageBox({
                charId: 3015,
                title: '驿站不干了, 21点, 玩吗? ',
                options: [
                    {
                        text: '发牌吧',
                        callback: () => {
                            game([], [])
                        }
                    },
                    {
                        text: '拒绝黄赌毒',
                        callback: () => {}
                    }
                ]
            })
        }
    }
}

function game(playerHand: Array<number>, hostHand: Array<number>) {
    playerHand.push(getRandomCard())

    if (hostHand.reduce((a, b) => a + b, 0) < 18)
        hostHand.push(getRandomCard())

    if (isExplode(playerHand, hostHand)) {
        return
    }

    XMessageBox({
        charId: 3015,
        title: `庄家手牌共#d#G${hostHand.reduce((a, b) => a + b, 0)}#n#W点, 你手牌共#d#G${playerHand.reduce((a, b) => a + b, 0)}#n#W点`,
        options: [
            {
                text: '继续发牌',
                callback: () => {
                    game(playerHand, hostHand)
                }
            },
            {
                text: '开牌吧',
                callback: () => {
                    judgeWinner(playerHand, hostHand)
                }
            }
        ]
    })
}

function isExplode(playerHand: Array<number>, hostHand: Array<number>) {
    const hostSum = hostHand.reduce((a, b) => a + b, 0)
    const playerSum = playerHand.reduce((a, b) => a + b, 0)
    if ((hostSum > 21 && playerSum <= 21)) {
        XMessageBox({
            charId: 3015,
            title: `庄家爆牌了, 你赢了! 你手牌共#d#G${playerSum}#n#W点, 庄家手牌共#d#G${hostSum}#n#W点`,
            options: [
                {
                    text: '好的, 谢谢',
                    callback: () => {
                        finishGame(1)
                    }
                }
            ]
        })
        return true
    } else if (playerSum > 21 && hostSum <= 21) {
        XMessageBox({
            charId: 3015,
            title: `你爆牌了, 庄家赢了! 你手牌共#d#G${playerSum}#n#W点, 庄家手牌共#d#G${hostSum}#n#W点`,
            options: [
                {
                    text: '好的, 谢谢',
                    callback: () => {
                        finishGame(-1)
                    }
                }
            ]
        })
        return true
    } else if (hostSum > 21 && playerSum > 21) {
        XMessageBox({
            charId: 3015,
            title: `你和庄家都爆牌了, 平局! 你手牌共#d#G${playerSum}#n#W点, 庄家手牌共#d#G${hostSum}#n#W点`,
            options: [
                {
                    text: '好的, 谢谢',
                    callback: () => {
                        finishGame(0)
                    }
                }
            ]
        })
        return true
    }
    return false
}

function judgeWinner(playerHand: Array<number>, hostHand: Array<number>) {
    while (hostHand.reduce((a, b) => a + b, 0) < 18) {
        hostHand.push(getRandomCard())

        if (isExplode(playerHand, hostHand)) {
            return
        }
    }

    const hostSum = hostHand.reduce((a, b) => a + b, 0)

    const playerSum = playerHand.reduce((a, b) => a + b, 0)
    if (playerSum > hostSum) {
        XMessageBox({
            charId: 3015,
            title: `你赢了! 你手牌共#d#G${playerSum}#n#W点, 庄家手牌共#d#G${hostSum}#n#W点`,
            options: [
                {
                    text: '好的, 谢谢',
                    callback: () => {
                        finishGame(1)
                    }
                }
            ]
        })
    } else if (playerSum < hostSum) {
        XMessageBox({
            charId: 3015,
            title: `你输了! 你手牌共#d#G${playerSum}#n#W点, 庄家手牌共#d#G${hostSum}#n#W点`,
            options: [
                {
                    text: '好的, 谢谢',
                    callback: () => {
                        finishGame(-1)
                    }
                }
            ]
        })
    } else {
        XMessageBox({
            charId: 3015,
            title: `平局! 你手牌共#d#G${playerSum}#n#W点, 庄家手牌共#d#G${hostSum}#n#W点`,
            options: [
                {
                    text: '好的, 谢谢',
                    callback: () => {
                        finishGame(0)
                    }
                }
            ]
        })
    }
}

async function finishGame(playerWin: number) {
    if (playerWin > 0) {
        useMessage('你赢了')
    } else if (playerWin < 0) {
        useMessage('你输了')
    } else {
        useMessage('平局')
    }
}
