#!/usr/bin/env python3
"""
Gera um MP3 para cada fala de public/audio/falas.json usando edge-tts.

    pip install edge-tts
    npm run falas                    # atualiza a lista de falas
    python scripts/gerar_audios.py   # grava só os MP3 que ainda não existem

Vozes: pt-BR-FranciscaNeural (português) e en-US-AnaNeural (inglês), um pouco
mais devagar (rate -10%) porque o jogo é para uma criança de 6 anos.

Opções:
    --forcar        grava de novo mesmo os arquivos que já existem
    --limpar        apaga MP3 que não estão mais em falas.json
    --paralelo N    quantas falas gravar ao mesmo tempo (padrão 8)
    --proxy URL     proxy HTTP (padrão: variável HTTPS_PROXY, se existir)
"""

import argparse
import asyncio
import json
import os
import sys
from pathlib import Path

try:
    import edge_tts
except ImportError:
    sys.exit("Instale o edge-tts primeiro:  pip install edge-tts")

RAIZ = Path(__file__).resolve().parent.parent
PASTA_AUDIO = RAIZ / "public" / "audio"
ARQUIVO_FALAS = PASTA_AUDIO / "falas.json"

VOZES = {"pt": "pt-BR-FranciscaNeural", "en": "en-US-AnaNeural"}
RATE = "-10%"
TENTATIVAS = 4


def caminho(fala: dict) -> Path:
    return PASTA_AUDIO / fala["idioma"] / f"{fala['id']}.mp3"


async def gravar(fala: dict, proxy: str | None, sem: asyncio.Semaphore) -> bool:
    destino = caminho(fala)
    temp = destino.with_suffix(".tmp")
    async with sem:
        for tentativa in range(1, TENTATIVAS + 1):
            try:
                tts = edge_tts.Communicate(fala["texto"], VOZES[fala["idioma"]], rate=RATE, proxy=proxy)
                await tts.save(str(temp))
                if temp.stat().st_size == 0:
                    raise RuntimeError("arquivo vazio")
                temp.replace(destino)
                return True
            except Exception as erro:  # noqa: BLE001 - rede instável: tenta de novo
                if tentativa == TENTATIVAS:
                    print(f"  ✗ {fala['id']}: {erro}", file=sys.stderr)
                    temp.unlink(missing_ok=True)
                    return False
                await asyncio.sleep(2 * tentativa)
    return False


async def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--forcar", action="store_true")
    p.add_argument("--limpar", action="store_true")
    p.add_argument("--paralelo", type=int, default=8)
    p.add_argument("--proxy", default=os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy"))
    args = p.parse_args()

    falas = json.loads(ARQUIVO_FALAS.read_text(encoding="utf-8"))
    for idioma in VOZES:
        (PASTA_AUDIO / idioma).mkdir(parents=True, exist_ok=True)

    if args.limpar:
        validos = {caminho(f) for f in falas}
        for idioma in VOZES:
            for mp3 in (PASTA_AUDIO / idioma).glob("*.mp3"):
                if mp3 not in validos:
                    mp3.unlink()
                    print(f"  apagado {mp3.name}")

    faltando = [f for f in falas if args.forcar or not caminho(f).exists()]
    print(f"{len(falas)} falas, {len(faltando)} para gravar.")
    if not faltando:
        return

    sem = asyncio.Semaphore(args.paralelo)
    feitos = 0
    erros = 0
    tarefas = [asyncio.create_task(gravar(f, args.proxy, sem)) for f in faltando]
    for t in asyncio.as_completed(tarefas):
        if await t:
            feitos += 1
        else:
            erros += 1
        if (feitos + erros) % 100 == 0:
            print(f"  {feitos + erros}/{len(faltando)}")

    print(f"Pronto: {feitos} gravadas, {erros} com erro.")
    if erros:
        print("Rode de novo para tentar as que faltaram.")
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(main())
