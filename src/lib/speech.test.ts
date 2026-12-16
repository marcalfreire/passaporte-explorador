import { describe, expect, it } from 'vitest'
import { voiceScore } from './speech'

const v = (name: string, lang: string, localService = true) => ({ name, lang, localService })

describe('escolha de voz', () => {
  it('prefere vozes naturais/Google às vozes antigas', () => {
    const list = [
      v('Português (Brasil)', 'pt-BR'),
      v('Microsoft Francisca Online (Natural) - Portuguese (Brazil)', 'pt-BR', false),
      v('Google português do Brasil', 'pt-BR', false),
      v('eSpeak Portuguese', 'pt-BR'),
    ]
    const sorted = [...list].sort((a, b) => voiceScore(b, 'pt-BR') - voiceScore(a, 'pt-BR'))
    expect(sorted[0].name).toMatch(/Natural/)
    expect(sorted[sorted.length - 1].name).toMatch(/eSpeak/)
  })

  it('aceita o formato do Android (pt_BR) e rejeita outro idioma', () => {
    expect(voiceScore(v('pt-br-x-afs-local', 'pt_BR'), 'pt-BR')).toBeGreaterThan(0)
    expect(voiceScore(v('Google US English', 'en-US'), 'pt-BR')).toBe(-100)
    expect(voiceScore(v('Joana', 'pt-PT'), 'pt-BR')).toBeLessThan(voiceScore(v('Luciana', 'pt-BR'), 'pt-BR'))
  })
})
