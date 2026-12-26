# Portfólio de Gabriel Novaes

Redesenho completo do portfólio, em português, inglês e espanhol. A versão anterior está na branch `versao-anterior`.

## Rodar

```bash
npm install
npm run dev                        # http://127.0.0.1:5180
npm run build && npm run preview   # http://127.0.0.1:5181, versão final
npm test                           # testes no Brave, com o preview aberto; o envio do formulário é sempre simulado
```

O build sai em `dist/`, só arquivos estáticos com caminhos relativos. Use uma hospedagem com gzip ou brotli.

**Publicação.** Todo push na `main` compila e publica sozinho, na Vercel (`vercel.json`) e no GitHub Pages (`.github/workflows/publicar.yml`).

**Endereço público.** `canonical`, `og:url`, `og:image` e `twitter:image` usam `SITE_URL`, no topo de `vite.config.js`. O valor atual é https://gabrielnovaesdev.vercel.app/. Com domínio próprio, troque ali ou passe na hora do build. Endereço local é recusado.

```powershell
$env:SITE_URL = 'https://seu-dominio.com/'; npm run build
```

## A ideia

Um só fundo vivo, em WebGL, atrás da página inteira. Topo, "Por que trabalhar comigo" e contato são aberturas para ele; as outras seções são folhas opacas que passam por cima. A cor, a luz e as dobras mudam conforme o projeto em cena.

1. **Topo e clientes:** a tela da HubClass sai do topo e abre a sequência com Rosazul, Pizzaria Cinthya e Jefinho do Corte.
2. **Mais projetos:** cinco autorais, em leque.
3. **Serviços:** seis demonstrações que funcionam. Loja, painel e atendimento são o mesmo negócio fictício: o pedido feito na loja aparece no painel, e o atendimento responde com o andamento.
4. **Reel:** a entrada pelos óculos 3D. Depois o vídeo fica sozinho, com controles.
5. **Por que trabalhar comigo:** o botão "Pedir orçamento" passa por quatro etapas (escuto, desenho, programo, testo) e no fim é o botão de verdade. Depois, os celulares com sites reais.
6. **Ferramentas, processo, dúvidas, contato e rodapé.**

## Estrutura

```text
index.html, privacidade.html
src/
  main.js        ciclo único de animação, rolagem, navegação e tema
  env.js         capacidades do aparelho e matemática de movimento (molas)
  data.js        projetos, ferramentas, serviços e contato
  moldes.js      HTML gerado a partir dos dados
  i18n/          pt.json, en.json, es.json
  cena/          fundo (o fundo vivo), retrato (poses com fluxo óptico), palco, leque, reel, oculos, oculos.worker e ensaio (prepara a placa de vídeo com a página parada)
  ui/            visor, servicos, demos, radio (o 3D), contato, blocos
  estilo/        base, controles, palco, secoes, demos, janelas, privacidade
public/fontes/   Google Sans (SIL OFL 1.1), com a licença junto
tools/           estatico (HTML do build), test, ver (capturas), perf (quadros), entrada (só a travessia dos óculos), sobreposicao (tela sobre texto), rastro (causa de travadas), abertura (saltos de layout), repouso (clientes legíveis ao parar), programas (o que a placa compila e onde), contraste (texto sobre o fundo vivo, medido nos pixels), gravar (grava um site real quadro a quadro), previa (cartão das redes)
```

Os arquivos do Blender, as versões antigas e as medições (`arquivos-editaveis/`, `evidencias/`, `RELATORIO.md`) ficam fora do repositório.

**Novo projeto:** acrescente em `src/data.js`, escreva os textos nos três JSON de `src/i18n/` e ponha em `public/media/projetos/`: `slug.webp` (1920x1200), `slug-sm.webp` (960), `slug-xs.webp` (520), `slug-2.webp` e `slug-3.webp` (1600x1000), `slug.mp4` (1280x800), `slug-m.mp4` (640) e, se houver, `slug-cel1.webp` a `slug-cel3.webp` (585x1266).

## Versões do mesmo site

| Situação | O que muda |
|---|---|
| Computador (a partir de 1000 px) | Cenas presas à rolagem e óculos 3D |
| Celular e tablet | Página em fluxo, projetos empilhados, reel direto com controles |
| Menos movimento | Página em fluxo, retrato parado, nada toca sozinho |
| Sem WebGL | Foto no lugar do retrato animado; reel direto |
| Sem JavaScript | Todo o conteúdo em português |

## Limites conhecidos

- NovaeStore aponta para https://novaestore.vercel.app/, que está no ar com a mesma loja das imagens. O repositório responde 404 e ficou sem link.
- Celular e tablet foram testados por emulação. Safari, aparelho real e leitor de tela não foram testados.
- A prévia social existe só em português: redes sociais não executam o JavaScript que troca o idioma.
- O retrato vem de um original de 1120x880 e o reel de 1280x720. Em telas muito grandes, esse é o limite da nitidez.
