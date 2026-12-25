'use strict'

// Fisher-Yates. O sorteio pode ser reproduzido nos testes.
function shuffle(items, random = Math.random) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[items[i], items[j]] = [items[j], items[i]]
  }
  return items
}

// Cada lente recebe sete distratores exclusivos. Apenas last muda na partida.
function pair({ answers, score, pool, last }, random = Math.random) {
  const answer = answers[score]
  const others = shuffle(pool.filter(id => id !== answer), random)
  return [0, 1].map(side => {
    const lens = others.slice(side * 7, side * 7 + 7)
    const previous = last[side]
    let slot = Math.floor(random() * (previous < 0 ? 8 : 7))
    if (previous >= 0 && slot >= previous) slot++
    last[side] = slot
    lens.splice(slot, 0, answer)
    return lens
  })
}

if (typeof module !== 'undefined') module.exports = { shuffle, pair }
