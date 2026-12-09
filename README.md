# Smart Shopping

PWA de lista de compras multilíngue (Português, English, Español), feito com HTML, CSS e JavaScript puro.

## Funcionalidades
- Produtos com foto, categoria, quantidade, unidade e preço unitário.
- Subtotal automático por produto.
- Separação entre lista pendente e carrinho.
- Total geral, total no carrinho e total que falta comprar.
- Persistência local com IndexedDB, inclusive fotos.
- Idiomas PT/EN/ES e tema claro/escuro.
- Instalação como PWA e cache offline.

## Publicar no GitHub Pages
1. Crie um repositório no GitHub.
2. Envie todos os arquivos e pastas deste projeto para a raiz do repositório.
3. Acesse **Settings → Pages**.
4. Em **Build and deployment**, escolha **Deploy from a branch**.
5. Selecione a branch `main` e a pasta `/ (root)`, depois salve.
6. Aguarde o GitHub publicar o endereço do site.

> O service worker e a instalação PWA precisam de HTTPS. O GitHub Pages fornece HTTPS.

## Armazenamento e privacidade
Os produtos e as fotos são guardados no IndexedDB do navegador/dispositivo. Não há backend, conta ou sincronização automática entre aparelhos. Limpar os dados do navegador pode apagar as listas; use futuramente uma função de exportação/backup para proteção adicional.

## Desenvolvimento local
Abra com um servidor local (por exemplo, a extensão Live Server do VS Code). Service workers não funcionam corretamente ao abrir `index.html` diretamente via `file://`.
