<div align="center">

<img src=".github/readme/banner.svg" alt="Portfólio de Gabriel Novaes: sites que as pessoas lembram" width="100%">

<br>

<p>Meu portfólio: <b>sites, lojas e aplicativos com movimento, 3D e IA</b>, sobre um único fundo vivo em WebGL. Em português, inglês e espanhol.</p>

<a href="https://gabrielnovaesdev.vercel.app/"><img src="https://img.shields.io/badge/ver_ao_vivo-gabrielnovaesdev.vercel.app-ff5a48?style=for-the-badge&labelColor=0b0b0c" alt="Ver ao vivo"></a>

<img src="https://img.shields.io/badge/three.js-0.188-1a1a1c?style=for-the-badge&labelColor=0b0b0c&logo=threedotjs&logoColor=ff5a48" alt="three.js 0.188">
<img src="https://img.shields.io/badge/Lenis-1.3-1a1a1c?style=for-the-badge&labelColor=0b0b0c" alt="Lenis 1.3">
<img src="https://img.shields.io/badge/Vite-8-1a1a1c?style=for-the-badge&labelColor=0b0b0c&logo=vite&logoColor=ff5a48" alt="Vite 8">
<img src="https://img.shields.io/badge/JavaScript-1a1a1c?style=for-the-badge&logo=javascript&logoColor=ff5a48" alt="JavaScript">
<img src="https://img.shields.io/badge/WebGL-1a1a1c?style=for-the-badge&logo=webgl&logoColor=ff5a48" alt="WebGL">

<br>

<sub>**[Sobre](#-sobre)** &nbsp;·&nbsp; **[A página](#-a-página)** &nbsp;·&nbsp; **[Uma versão para cada situação](#-uma-versão-para-cada-situação)** &nbsp;·&nbsp; **[Rodando localmente](#-rodando-localmente)** &nbsp;·&nbsp; **[Publicação](#-publicação)** &nbsp;·&nbsp; **[Estrutura](#-estrutura)** &nbsp;·&nbsp; **[Limites conhecidos](#-limites-conhecidos)**</sub>

</div>

<br>

<a href="https://gabrielnovaesdev.vercel.app/"><img src=".github/readme/preview.webp" alt="Topo do portfólio: Eu crio sites que as pessoas lembram, com o retrato do Gabriel cercado por telas dos projetos" width="100%"></a>

<br>

## ◆ Sobre

Meu portfólio: quem eu sou, o que eu faço e os projetos que já estão no ar. A entrada é uma viagem pelo espaço e o site continua nela: **um só fundo vivo, em WebGL**, fica atrás da página, e cada projeto tem o seu mundo. O topo, "Por que trabalhar comigo" e o contato são aberturas para esse fundo, e as outras seções são folhas opacas que passam por cima. Trocar de projeto é viajar até o mundo dele, e o eclipse da entrada volta no contato.

A versão anterior continua na branch [`versao-anterior`](https://github.com/gabrielnovaesdev/portfolio/tree/versao-anterior).

## ◆ A página

| Seção | O que acontece |
| --- | --- |
| **Topo e clientes** | A tela da HubClass sai do topo e abre a sequência com Rosazul, Pizzaria Cinthya e Jefinho do Corte |
| **Mais mundos para explorar** | Cinco projetos autorais, em leque |
| **Serviços** | Seis demonstrações que funcionam. Loja, painel e atendimento são o mesmo negócio fictício: o pedido feito na loja aparece no painel |
| **Reel** | A entrada passa por óculos 3D, no espaço, e termina no vídeo, com controles |
| **Por que trabalhar comigo** | O botão "Pedir orçamento" passa por quatro etapas e no fim é o botão de verdade |
| **Fechamento** | Ferramentas, processo, dúvidas, contato e rodapé |

## ◆ Uma versão para cada situação

| Situação | O que muda |
| --- | --- |
| Computador (a partir de 1000 px) | Cenas presas à rolagem e óculos 3D |
| Celular e tablet | Página em fluxo, projetos empilhados e reel direto, com controles |
| Menos movimento | Página em fluxo, retrato parado, nada toca sozinho |
| Sem WebGL | Foto no lugar do retrato animado e reel direto |
| Sem JavaScript | Todo o conteúdo em português |

## ◆ Rodando localmente

```bash
npm install
npm run dev                        # http://127.0.0.1:5180
npm run build && npm run preview   # http://127.0.0.1:5181, versão final
npm test                           # testes no Brave, com o preview aberto
```

O build sai em `dist/`, só com arquivos estáticos e caminhos relativos. O envio do formulário é sempre simulado nos testes.

## ◆ Publicação

Todo push na `main` compila e publica sozinho, na Vercel (`vercel.json`) e no GitHub Pages (`.github/workflows/publicar.yml`).

O endereço público usado em `canonical`, `og:url` e nas imagens de compartilhamento é `SITE_URL`, no topo de `vite.config.js`. Para trocar, edite ali ou passe na hora do build:

```powershell
$env:SITE_URL = 'https://seu-dominio.com/'; npm run build
```

## ◆ Estrutura

```text
├── index.html, privacidade.html
├── src/
│   ├── main.js       Liga a entrada (viagem pelo espaço) e chama o site
│   ├── site.js       Ciclo único de animação, rolagem, navegação e tema
│   ├── env.js        Capacidades do aparelho e matemática de movimento (molas)
│   ├── data.js       Projetos, ferramentas, serviços e contato
│   ├── moldes.js     HTML gerado a partir dos dados
│   ├── i18n/         Textos em português, inglês e espanhol
│   ├── cena/         Fundo vivo, retrato, palco, leque, reel e óculos 3D
│   ├── ui/           Visor de projetos, demonstrações, rádio 3D e contato
│   └── estilo/       Folhas de estilo por área
├── public/           Fonte Google Sans (OFL 1.1), projetos, ícones e vídeos
└── tools/            HTML estático do build, testes, medições e gravação dos vídeos
```

<details>
<summary><b>Como acrescentar um projeto</b></summary>

<br>

1. Acrescente o projeto em `src/data.js` e os textos nos três arquivos de `src/i18n/`.
2. Dê um mundo a ele em `src/cena/fundo.js`: uma linha em `MUNDOS` (planeta, luz e giro) e o `slug` em `ORDEM`. A cor vem de `src/data.js`.
3. Coloque em `public/media/projetos/`:
   - `slug.webp` (1920×1200), `slug-sm.webp` (960) e `slug-xs.webp` (520)
   - `slug-2.webp` e `slug-3.webp` (1600×1000)
   - `slug.mp4` (1280×800) e `slug-m.mp4` (640)
   - se houver telas de celular, `slug-cel1.webp` a `slug-cel3.webp` (585×1266)

</details>

## ◆ Limites conhecidos

- Celular e tablet foram testados por emulação. Safari, aparelho real e leitor de tela ainda não.
- A prévia social existe só em português, porque as redes sociais não executam o JavaScript que troca o idioma.
- O retrato vem de um original de 1120×880 e o reel, de 1280×720. Em telas muito grandes, esse é o limite da nitidez.

<br>

---

<div align="center">

<sub>Feito por <a href="https://github.com/gabrielnovaesdev"><b>Gabriel Novaes</b></a> &nbsp;·&nbsp; <a href="https://linkedin.com/in/gabrielnovaesdev">LinkedIn</a> &nbsp;·&nbsp; <a href="https://www.instagram.com/gb__novaes/">Instagram</a> &nbsp;·&nbsp; <a href="https://gabrielnovaesdev.vercel.app/">Portfólio</a></sub>

</div>
