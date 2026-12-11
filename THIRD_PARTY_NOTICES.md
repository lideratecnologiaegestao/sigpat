# Avisos de terceiros

O SIGPAT incorpora trechos de código de outros projetos. Cada um vem com a sua
licença, reproduzida abaixo como ela pede.

## NetAdminDesk

- Origem: https://github.com/uproxe/NetAdminDesk
- Licença: MIT
- Onde (cada arquivo traz o crédito no cabeçalho):
  - `src/lib/rede/importar.ts` — leitura de CSV e de `ssh_config` (FR-02);
  - `src/lib/rede/netcalc.ts` — calculadora de sub-rede IPv4 (FR-03);
  - `src/lib/rede/mac.ts` — leitura e formatos de endereço MAC (FR-03);
  - `src/lib/rede/risco.ts` — classificação do risco de um comando (FR-04);
  - `src/lib/rede/busca.ts` e `src/lib/rede/busca-dicionario.ts` — busca do guia de consulta, com o
    radical e os apelidos refeitos para o português (FR-04);
  - `src/conteudo/guia/linux.ts` e `src/conteudo/guia/sql.ts` — as entradas do guia de consulta de
    Linux e de bancos de dados, traduzidas do russo e adaptadas ao Brasil (FR-04);
  - `src/conteudo/guia/redes.ts` — as entradas de equipamentos de rede: as de Cisco IOS, Cisco SB,
    ArubaOS-Switch e TP-Link partem do NetAdminDesk, traduzidas do russo; as demais plataformas
    foram escritas a partir da documentação dos fabricantes (FR-05);
  - `src/conteudo/guia/aprender.ts` — os guias de aprendizado do Manual de TI, traduzidos do russo e
    adaptados ao Brasil e às plataformas do SIGPAT (FR-06);
  - `src/conteudo/guia/roteiros-rede.ts` e `src/conteudo/guia/roteiros-linux.ts` — os roteiros
    (cenários) de rede, refeitos sobre o núcleo do SIGPAT, e os de Linux, traduzidos (FR-06);
  - `src/lib/rede/marcacao.ts` — leitura da marcação simples dos guias (FR-06).
- O catálogo de plataformas (`src/lib/rede/plataformas.ts`) só reconhece os
  códigos do NetAdminDesk para importar o arquivo `.nadevices`.
- Os textos foram traduzidos e adaptados para o português; o código roda só no
  servidor. "NetAdminDesk" é citado para dar o crédito e indicar o formato de
  arquivo aceito; não indica vínculo nem endosso do autor.

```
MIT License

Copyright (c) 2026 uproxe

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
