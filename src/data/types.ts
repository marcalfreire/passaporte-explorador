export type Continent =
  | 'americas-norte'
  | 'americas-sul'
  | 'europa'
  | 'africa'
  | 'asia'
  | 'oceania'

export type FlagColor =
  | 'red'
  | 'white'
  | 'blue'
  | 'lightblue'
  | 'green'
  | 'yellow'
  | 'black'
  | 'orange'

export type FlagShape =
  | 'circle'
  | 'rhombus'
  | 'star'
  | 'cross'
  | 'saltire'
  | 'crescent'
  | 'triangle'
  | 'square'
  | 'sun'
  | 'leaf'
  | 'emblem'

export interface Bilingual {
  pt: string
  en: string
}

export interface Thing extends Bilingual {
  emoji: string
}

export interface FlagInfo {
  /** Todas as cores visíveis na bandeira (sem contar os detalhes finos de brasões). */
  colors: FlagColor[]
  /** true quando "quantas cores?" tem uma resposta sem ambiguidade para uma criança. */
  simpleColors: boolean
  /** Número de faixas; 0 quando a bandeira não é de faixas. */
  stripes: number
  stripeDirection?: 'horizontal' | 'vertical'
  /** false quando contar faixas confundiria (faixas finas, campos desiguais etc.). */
  countableStripes: boolean
  stars: number
  /** Pontas de cada estrela, só quando todas as estrelas têm o mesmo número de pontas. */
  starPoints?: number
  shapes: FlagShape[]
  /** Curiosidade curta, narrada depois do acerto. */
  fact: string
}

export interface Country {
  /** ISO 3166-1 alfa-2 em minúsculas; é também o nome do arquivo no flag-icons. */
  code: string
  name: Bilingual
  /** Artigo usado antes do nome: "do Brasil", "da Itália", "de Portugal", "dos Estados Unidos". */
  of: string
  continent: Continent
  capital: Bilingual
  /** Códigos ISO dos países vizinhos por terra (podem incluir países que ainda não estão no jogo). */
  neighbors: string[]
  animal: Thing
  food: Thing
  /** Monumento ou lugar famoso. */
  place: Thing
  /** Ponto aproximado do centro do país, usado para o alfinete no mapa. */
  geo: { lat: number; lon: number }
  flag: FlagInfo
}
