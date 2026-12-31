# Palavras — aplicativo independente instalável

Uma palavra de cada vez, para ele começar a falar aos poucos: categorias
grandes (Comida em destaque, com a tapioca primeiro), cartões com imagem
grande e nome da palavra, toque que fala a palavra e botão **Sílabas** que
fala sílaba por sílaba, devagar (ta-pi-o-ca), acendendo cada sílaba na tela.
São **99 palavras** em 8 categorias, mais o **alfabeto A–Z**, tudo com a voz
infantil em português do Brasil já aprovada.

**Sem conta, sem nuvem e sem token.** Nada sai do aparelho: as palavras e
fotos criadas na área **Para os pais** ficam só no tablet/celular onde foram
criadas. Depois da primeira abertura com internet, o aplicativo funciona
**sem internet**, com todas as imagens e sons guardados no aparelho.

> Este pacote **não contém nenhuma informação pessoal**. Contém só o
> aplicativo: código, desenhos, gravações da voz e fonte. Pode ficar num
> repositório **público** sem expor nada da família.

## Arquivos do pacote

| Arquivo | O que é |
| --- | --- |
| `index.html` | Página do aplicativo |
| `app.js` | Telas e sons (categorias, cartões, uma por vez, área dos pais) |
| `app.css` | Visual, incluindo tema escuro |
| `data.js` | As 99 palavras, categorias, alfabeto e sílabas |
| `assets/pictograms/` | 99 desenhos dos cartões (ARASAAC, CC BY-NC-SA; tapioca e sono ilustrados no mesmo estilo) |
| `assets/audio/` | 125 gravações: 99 palavras + 26 letras |
| `assets/audio/silabas/` | 85 gravações das sílabas devagar (monossílabos reaproveitam a gravação da palavra) |
| `fonts/` | Fonte Baloo 2 dentro do pacote (licença aberta OFL), para ler igual sem internet |
| `manifest.webmanifest` | Identidade de instalação (standalone, tela cheia) |
| `sw.js` | Service worker: guarda todos os arquivos no aparelho na primeira abertura (cache `palavras-v1`) |
| `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` | Ícones de instalação (bola + som) |
| `.nojekyll` | Faz o GitHub Pages servir os arquivos como estão |

## Como publicar (passo a passo)

É **um repositório só, público**, porque não há dados pessoais nem
sincronização. Não é preciso repositório privado nem token.

### 1. Criar o repositório no GitHub

1. Crie um repositório **público** chamado **`palavras-app`**.
2. Na tela do repositório novo, use **uploading an existing file** e envie
   **todo o conteúdo desta pasta** (arquivos e pastas `assets/` e `fonts/`),
   mantendo a estrutura. O `index.html` precisa ficar na raiz.
3. Confirme o envio (**Commit changes**).

### 2. Ligar o GitHub Pages

1. No repositório, abra **Settings → Pages**.
2. Em **Build and deployment**, escolha **Deploy from a branch**.
3. Selecione a branch **main** e a pasta **/ (root)** e clique em **Save**.
4. Aguarde alguns minutos. O endereço fica assim:
   `https://SEU-USUARIO.github.io/palavras-app/`

### 3. Conferir antes de instalar

Abra o endereço no celular/tablet e confira: as categorias aparecem, tocar
num cartão fala a palavra, o botão **Sílabas** fala devagar acendendo as
sílabas. Na área **Para os pais**, a linha “Pronto para usar sem internet”
confirma que imagens e sons já foram guardados no aparelho.

## Como instalar no tablet/celular Android

1. Abra o endereço do aplicativo no **Chrome**, com internet.
2. Toque no menu **⋮** e em **Instalar aplicativo** (ou use o botão
   **Instalar aplicativo** na área **Para os pais**, quando ele aparecer).
   Não use “Adicionar à tela inicial” se houver a opção de instalar: só a
   instalação de verdade abre em tela cheia e entra na lista de aplicativos.
3. Confirme a instalação. O ícone da bola aparece na tela inicial e na lista
   de aplicativos.
4. Abra o aplicativo uma vez com internet, entre em **Para os pais** e veja a
   confirmação de uso sem internet. Depois disso, pode usar no modo avião.

## Área dos pais (só neste aparelho)

- **Nova palavra** com foto opcional (a voz das palavras novas é a voz do
  aparelho, em português do Brasil).
- **Foto no lugar do desenho** em qualquer cartão (pai, mãe, a casa de
  vocês) e **esconder/mostrar** palavras.
- **Cópia de segurança**: guardar e restaurar um arquivo com as palavras e
  fotos de vocês. Faça isso antes de trocar de aparelho ou desinstalar —
  como nada fica na nuvem, desinstalar apaga as palavras e fotos criadas
  naquele aparelho (as 99 palavras do aplicativo voltam ao reinstalar).

## Atualizar no futuro

Ao publicar uma versão nova (palavras novas, por exemplo), troque o número
da versão nos três lugares: `CACHE_NAME` em `sw.js` (`palavras-v1` →
`palavras-v2`), os `?v=1` em `index.html` e o `start_url`/`icons` do
`manifest.webmanifest`. Assim o aparelho baixa a versão nova em vez de
continuar com a guardada. As palavras e fotos dos pais não se perdem na
atualização.

## Créditos

- Desenhos: pictogramas **ARASAAC** (licença CC BY-NC-SA), exceto tapioca e
  sono, ilustrados no mesmo estilo.
- Fonte: **Baloo 2** (licença aberta SIL OFL 1.1).
- Voz: gravações infantis em português do Brasil feitas para este
  aplicativo.
