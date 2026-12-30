'use strict'

// Mantém as chaves da primeira versão, inclusive a chave sem sufixo do nível médio.
function createProgress(prefix, storage = () => window.localStorage) {
  const sessions = new Map()
  const key = id => prefix + 'v1' + (id === 'medio' ? '' : '.' + id)
  function read(name) {
    try { return storage().getItem(name) } catch { return null }
  }
  function write(name, value) {
    try { storage().setItem(name, value); return true } catch { return false }
  }
  function restore(id) {
    const empty = { done: 0, used: [], bonus: 0 }
    let saved
    try { saved = JSON.parse(read(key(id))) } catch { return empty }
    if (!Number.isInteger(saved?.done) || saved.done < 0 || saved.done > 5 ||
        !Array.isArray(saved.used)) return empty
    const { done, bonus, result } = saved
    const used = [...new Set(saved.used.filter(n =>
      Number.isInteger(n) && n >= 0 && n < Math.min(done, 4)))]
    const validBonus = done > 0 && done < 5 && Number.isSafeInteger(bonus) && bonus > 0
    return { done, used, stages: Array.isArray(saved.stages)?saved.stages:[], bonus: validBonus ? bonus : 0, result: done === 5 ? result : undefined }
  }
  return {
    current(levels) {
      const id = read(prefix + 'level')
      return Object.hasOwn(levels, id) ? id : 'medio'
    },
    load(id) {
      if (!sessions.has(id)) sessions.set(id, restore(id))
      write(prefix + 'level', id)
      return sessions.get(id)
    },
    save(id, state) {
      const { done, used, bonus, result, stages } = state
      sessions.set(id, state)
      return write(key(id), JSON.stringify({ done, used, bonus, result, stages }))
    }
  }
}
if (typeof module !== 'undefined') module.exports = { createProgress }
