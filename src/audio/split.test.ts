import { describe, expect, it } from 'vitest'
import { hashId, nameId, splitForAudio } from './split'

describe('splitForAudio', () => {
  it('separa números e nomes do texto', () => {
    expect(splitForAudio('Você tinha 23 bandeirinhas do Brasil, Rique!', ['Rique'])).toEqual([
      { kind: 'text', text: 'Você tinha' },
      { kind: 'number', n: 23 },
      { kind: 'text', text: 'bandeirinhas do Brasil,' },
      { kind: 'name', name: 'Rique' },
    ])
  })

  it('só corta nomes como palavra inteira', () => {
    expect(splitForAudio('Banana para a Ana', ['Ana'])).toEqual([
      { kind: 'text', text: 'Banana para a' },
      { kind: 'name', name: 'Ana' },
    ])
  })

  it('descarta pedaços sem letras', () => {
    expect(splitForAudio('Conte de 3 em 3: 3, 6, 9...')).toEqual([
      { kind: 'text', text: 'Conte de' },
      { kind: 'number', n: 3 },
      { kind: 'text', text: 'em' },
      { kind: 'number', n: 3 },
      { kind: 'number', n: 3 },
      { kind: 'number', n: 6 },
      { kind: 'number', n: 9 },
    ])
  })
})

describe('ids', () => {
  it('são estáveis e dependem do idioma', () => {
    expect(hashId('pt', 'Olá')).toBe(hashId('pt', 'Olá'))
    expect(hashId('pt', 'red')).not.toBe(hashId('en', 'red'))
    expect(hashId('pt', 'Olá')).toMatch(/^pt-[0-9a-z]+$/)
  })

  it('nome vira slug sem acento', () => {
    expect(nameId('Zé Lúcia')).toBe('nome-ze-lucia')
  })
})
