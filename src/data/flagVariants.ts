/**
 * Para o desafio "ache a bandeira com erro": em quais bandeiras dá para ver a diferença
 * quando a imagem é espelhada (virada de lado) ou fica de cabeça para baixo.
 * Ex.: a da França espelhada vira vermelho-branco-azul (dá para ver); a do Japão fica igual.
 */
export const MIRROR_DIFFERS = new Set([
  'br', 'us', 'mx', 'cn', 'kr', 'au', 'nz', 'fr', 'it', 'pt', 'es', 'gr', 'za', 'tr',
])

export const FLIP_DIFFERS = new Set([
  'br', 'us', 'ca', 'mx', 'cn', 'kr', 'in', 'au', 'nz', 'de', 'pt', 'es', 'gr', 'eg', 'za', 'ke', 'tr',
])
