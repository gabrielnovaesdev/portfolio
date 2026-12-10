# Seção "Projetos selecionados": andamento

Branch de trabalho. Nada daqui foi para a `main`.

## Pronto nesta branch

- Seção refeita como trilho horizontal (referência: "The Front Nine"): título, régua 1–9, linha tracejada,
  números fantasmas e fichas correm para a esquerda com a rolagem; o marcador rola parado no lugar.
- Cores trazidas para o preto do site (`#070707`), com um leve tom vinho do hero à esquerda e grão fino.
- Entrada nova: o painel sobe como cúpula, assenta reto e emenda sem faixa; a parede do hero recua e escurece por baixo.
- Celular: fichas com vídeo (versão leve `-sm.mp4`) e botão de pausa. Quem pede menos movimento começa com o vídeo pausado.
- Projeto novo: Oliver Store (`projects.js` + textos em inglês e espanhol em `i18n.js`), 9º da lista.
- Prévias novas a 60 fps (gravadas quadro a quadro, sem banner de cookies):
  HubClass, NovaeStore, Órbita e Pizzaria (`assets/projects/<slug>.mp4`, `<slug>-sm.mp4`, `<slug>.jpg`, `<slug>-sm.webp`).
- BMW M3 e Monólito a partir das gravações de tela do Gabriel: barra do Chrome recortada, interpolação
  para 60 fps e compressão um pouco maior (CRF 31/32) por serem vídeos de 30 s.

## Falta gravar

- Nébula: https://nebulaproject-nu.vercel.app
- Oliver Store: https://oliverstorerj.vercel.app/ (hoje sem imagem e sem vídeo: a ficha fica escura e o mosaico do hero mostra imagem quebrada)
- Rosazul: https://siterosazul.vercel.app/ (a gravação automática pegou a tela de carregamento e o aviso de privacidade)

Até chegarem, Nébula e Rosazul usam o vídeo antigo no computador e só a imagem no celular.

## Como processar uma gravação de tela (Chrome em 1376×772)

```bash
# 1. Tira a barra do Chrome (88 px) e a rolagem, recorta 16:10 preso à esquerda e interpola para 60 fps
ffmpeg -ss <início> -i gravacao.mp4 -an \
  -vf "crop=1094:684:0:88,fps=30,minterpolate=fps=60:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,scale=1280:800:flags=lanczos" \
  -c:v libx264 -preset fast -crf 14 -pix_fmt yuv420p base.mp4

# 2. Versões do site (fade curto na volta do loop)
VF="fade=t=in:st=0:d=0.25:color=0x070707,fade=t=out:st=<duração-0.35>:d=0.35:color=0x070707"
ffmpeg -i base.mp4 -an -vf "$VF" -c:v libx264 -profile:v high -preset slow -crf 26 -pix_fmt yuv420p -r 60 -g 120 -movflags +faststart <slug>.mp4
ffmpeg -i base.mp4 -an -vf "scale=720:450:flags=lanczos,$VF" -c:v libx264 -profile:v high -preset slow -crf 28 -pix_fmt yuv420p -r 60 -g 120 -movflags +faststart <slug>-sm.mp4
ffmpeg -ss 0.6 -i base.mp4 -frames:v 1 -q:v 3 <slug>.jpg
ffmpeg -ss 0.6 -i base.mp4 -frames:v 1 -vf scale=720:450:flags=lanczos -c:v libwebp -quality 78 <slug>-sm.webp
```

Os quatro arquivos vão para `assets/projects/`.

## Depois das prévias

- Testar a seção inteira no computador, tablet e celular (vídeos tocando, régua, idiomas).
- Revisar e levar para a `main`.
- Já existia antes: rolagem lateral de 15 px no desktop por causa do `100vw` no `body` e no cabeçalho.
