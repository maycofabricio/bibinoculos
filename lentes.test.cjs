const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const { shuffle, pair } = require('./lentes.js')
const read = name => fs.readFileSync(name, 'utf8')
const html = read('index.html')
const scripts = [...html.matchAll(/<script src="([^"?]+)/g)].map(m => m[1])
const groups = JSON.parse(read('groups.js').split('=')[1].trim().replace(/;$/, ''))
const images = {}
for (const file of scripts.filter(name => name.startsWith('figuras-'))) {
  const data = read(file)
  Object.assign(images, JSON.parse(data.slice(data.indexOf('{', data.indexOf(',') + 1), data.lastIndexOf('}') + 1)))
}

test('A página carrega todas as dependências antes do jogo', () => {
  for (const name of scripts) assert.ok(fs.existsSync(name), name)
  for (const name of ['groups.js','lentes.js']) {
    assert.ok(scripts.includes(name) && scripts.indexOf(name) < scripts.indexOf('game.js'))
  }
})

for (let i = 0; i < 5; i++) {
  const phase = groups[i]
  test('Fase ' + (i+1) + ' tem 55 figuras distintas e disponíveis', () => {
    assert.equal(phase.length, 55)
    const pictures = phase.map(([id, name]) => {
      assert.ok(name.trim())
      const data = images[id.replaceAll(' ', '_')]
      assert.match(data, /^data:image\/png;base64,iVBORw0KGgo/, id)
      return data
    })
    assert.equal(new Set(pictures).size, 55)
  })
  test('Fase ' + (i+1) + ' tem uma única resposta, que muda de posição', () => {
    let seed = i + 1
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
    const pool = phase.map((_, j) => j)
    const last = [-1, -1]
    const seen = [new Set(), new Set()]
    for (let round = 0; round < 20; round++) {
      const answers = shuffle([...pool], random)
      assert.deepEqual([...answers].sort((a,b) => a-b), pool)
      answers.forEach((answer, score) => {
        const previous = [...last]
        const lenses = pair({ pool, answers, score, last }, random)
        assert.equal(lenses.length, 2)
        lenses.forEach((lens, side) => {
          assert.equal(lens.length, 8)
          assert.equal(new Set(lens).size, 8)
          assert.ok(lens.every(id => pool.includes(id)))
          assert.equal(lens.indexOf(answer), last[side])
          assert.notEqual(last[side], previous[side])
          seen[side].add(last[side])
        })
        assert.deepEqual(lenses[0].filter(id => lenses[1].includes(id)), [answer])
      })
    }
    for (const slots of seen) assert.equal(slots.size, 8)
  })
}
