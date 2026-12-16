/**
 * Todas as frases fixas das telas, num lugar só. As telas usam estas funções e o
 * extrator (scripts/extrair_falas.ts) também, para gerar um MP3 de cada variação.
 */
import type { Country } from '../data/types'
import { toCountry } from '../challenges/util'

export type Genero = 'o' | 'a'
const g = (gen: Genero, m: string, f: string) => (gen === 'a' ? f : m)

export const FRASES = {
  comecar: 'Olá! Toque em Começar para jogar.',
  quemJoga: 'Quem vai jogar agora? Toque no seu nome!',
  novoJogador: 'Vamos criar o seu passaporte! Escreva o seu nome e escolha um bichinho.',
  escolhaContinente: 'Escolha um continente no mapa!',
  toqueContinente: 'Toque num continente para ver os países!',
  toqueBandeira: 'Toque numa bandeira para voar até lá!',
  colecao: 'Sua coleção de bandeiras! Toque numa bandeira para ouvir.',
  bandeiraFaltando: 'Essa bandeira ainda não está na coleção. Viaje até lá para descobrir!',
  passaporte: 'Seu passaporte! Cada país que você visita ganha um carimbo.',
  carimboFaltando: 'Esse carimbo ainda está esperando por você!',
  vozesBaixadas: 'Pronto! Agora dá para jogar sem internet.',
  escolhaCor: 'Escolha uma cor primeiro.',
  bandeiraColecao: 'E a bandeira entrou na sua coleção.',
  testeVelocidade: 'Assim está bom?',
  testeAnimacao: 'Uhuu! Muito bem!',
  testeVozPt: 'Olá! Eu sou a voz do Passaporte. Vamos viajar pelo mundo?',
  testeVozEn: "Hello! Let's travel around the world. Find the color blue!",
  explorador: 'Explorador',
  exploradora: 'Exploradora',
  nivel1: 'Começando: contas até 20 e as primeiras palavras em inglês.',
  nivel2: 'Craque: contas até 50, números e animais em inglês.',
  nivel3: 'Desafio máximo: multiplicação, divisão, capitais e frases em inglês.',
} as const

export const oi = (name: string) => `Oi, ${name}!`
export const passaporteCriado = (name: string) => `Passaporte criado! Boa viagem, ${name}!`

export function saudacao(name: string, gen: Genero, carimbos: number): string {
  const pronto = g(gen, 'Pronto', 'Pronta')
  return carimbos
    ? `Oi, ${name}! Você já tem ${carimbos} ${carimbos === 1 ? 'carimbo' : 'carimbos'} no passaporte. ${pronto} para a próxima viagem?`
    : `Oi, ${name}! ${pronto} para viajar pelo mundo e colecionar bandeiras?`
}

export const continenteAberto = (nome: string, total: number) => `${nome}! Aqui tem ${total} países para visitar.`
export const paisBloqueado = (c: Country) => `${c.name.pt} ainda está chegando. Logo, logo você vai poder visitar!`
export const voandoPara = (c: Country) => `Voando para ${c.name.pt}!`

export function boasVindas(c: Country, gen: Genero, name: string, desafios: number): string[] {
  return [
    `${g(gen, 'Bem-vindo', 'Bem-vinda')} ${toCountry(c)}, ${name}!`,
    `Para ganhar o carimbo, você vai fazer ${desafios} desafios.`,
  ]
}

export const parabens = (c: Country, name: string) => `Parabéns, ${name}! Você ganhou o carimbo ${c.of}!`
export const sabiaQue = (c: Country) => `Sabia que... ${c.flag.fact}`

export const colecaoContagem = (n: number, total: number) => `Você já tem ${n} de ${total} bandeiras!`
export const carimboDe = (c: Country) => `Carimbo ${c.of}!`
