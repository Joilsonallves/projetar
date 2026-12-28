# PROJETAR — Site institucional

> **Ideias que ganham forma. Marcas que evoluem.**
> Agência digital com atuação em Salvador, Lauro de Freitas e região metropolitana, com atendimento remoto para todo o Brasil.

Site estático (HTML5 + CSS3 + JavaScript puro + SVG), sem build e sem frameworks. Hospedagem recomendada: **Netlify**.

---

## 1. Estrutura de arquivos

```
/projetar
├── index.html              Home (11 seções + FAQ), SEO e Schema.org
├── desenvolvimento-de-sites-salvador/index.html   Página local (SEO) — Salvador
├── criacao-de-sites-lauro-de-freitas/index.html   Página local (SEO) — Lauro de Freitas
├── privacidade.html        Política de privacidade (LGPD)
├── 404.html                Página de erro personalizada
├── favicon.svg
├── robots.txt
├── sitemap.xml
├── netlify.toml            Publicação, cabeçalhos de segurança e cache
├── README.md
├── scripts/
│   └── definir-dominio.js  Troca o domínio provisório pelo domínio real
└── assets/
    ├── css/
    │   ├── style.css       Tokens, componentes e seções (mobile-first)
    │   └── responsive.css  Breakpoints: 480, 640, 768, 900, 1024, 1366, 1920
    ├── js/
    │   ├── config.js       ⭐ DADOS COMERCIAIS (WhatsApp, e-mail, redes)
    │   ├── main.js         Menu, header, animações, navegação, config → DOM
    │   ├── form.js         Validação e envio (Netlify Forms)
    │   ├── hero.js         Escultura 3D do hero (WebGL, sem bibliotecas)
    │   └── doc.js          Ano e e-mail nas páginas internas
    ├── images/             Logotipos, símbolo, OG image, mockups dos projetos
    └── icons/              Biblioteca de ícones (ver observação abaixo)
```

> Os ícones usados no site estão embutidos no `index.html` (sprite SVG no estilo Lucide), o que evita requisições extras e funciona até abrindo o arquivo direto no navegador. `assets/icons/icons.svg` serve como referência para novos ícones.

---

## 2. ⚠️ Dados pendentes — preencher antes de publicar

Tudo é centralizado em **`assets/js/config.js`**. Campos vazios fazem o site **ocultar** o botão/link correspondente (nunca há botão falso).

| Dado | Onde | O que acontece enquanto estiver vazio |
|---|---|---|
| Número do WhatsApp (`5571999999999`) | `config.js → whatsapp.number` | Botão flutuante, card de contato e links do rodapé ficam ocultos |
| Mensagem pré-preenchida | `config.js → whatsapp.message` | — |
| E-mail comercial | `config.js → email` | Oculto no contato e no rodapé |
| Instagram (URL e @) | `config.js → instagram` | Oculto |
| LinkedIn (URL) | `config.js → linkedin.url` | Oculto (conforme o briefing: "se configurado") |
| **Domínio final** | rodar `node scripts/definir-dominio.js https://www.seudominio.com.br` | Canonical, Open Graph, sitemap e robots ficam com `https://SEU-DOMINIO.com.br` |

Outros pontos para conferir:

- **Selos do portfólio** (`index.html`, seção Projetos): ÉLORA e ALMA BRASA estão como *Projeto conceitual*; **PrimeServ está como *Projeto demonstrativo***. Ajuste para o estado real (*Em desenvolvimento*, *No ar* etc.).
- **Política de privacidade**: texto-base adequado à LGPD. Recomenda-se revisão jurídica e inclusão do e-mail do encarregado.
- **Faixas de orçamento** do formulário: são apenas opções de escolha do visitante; ajuste conforme sua política comercial.

---

## 3. Publicar na Netlify

1. Acesse [app.netlify.com](https://app.netlify.com) → **Add new site → Import an existing project → GitHub**.
2. Escolha o repositório **projetar**.
3. Em *Build settings*: **Build command** vazio e **Publish directory** = `.` (o `netlify.toml` já define isso). Clique em **Deploy**.
4. Em **Site configuration → Domain management**, adicione o domínio próprio (ou use o endereço `*.netlify.app`).
5. Rode o script do domínio e envie a alteração ao GitHub (a Netlify publica sozinha a cada *push*):
   ```bash
   node scripts/definir-dominio.js https://www.seudominio.com.br
   git add -A && git commit -m "Define domínio" && git push
   ```

### Formulário (Netlify Forms)

- O formulário `contato` é detectado automaticamente no primeiro deploy (atributos `data-netlify` + campo oculto `form-name`). Há *honeypot* anti-spam (`bot-field`).
- Em **Forms → contato → Settings & notifications**, ative a **notificação por e-mail** para receber os contatos.
- O site **só mostra "Mensagem enviada" quando o servidor responde com sucesso**. Em ambiente local (ou fora da Netlify) o envio falha de propósito e exibe mensagem de erro com as alternativas de contato configuradas.

---

## 4. Rodar localmente

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```

---

## 5. Manutenção

### Adicionar um projeto ao portfólio
1. Salve o mockup em `assets/images/projects/` (proporção 10:7; SVG, WebP ou JPG).
2. Em `index.html`, seção `#projetos`, copie um bloco `<article class="project">` (há um comentário-guia no código) e ajuste imagem, `alt`, selo, categoria, nome e descrição.
3. Quando existir uma URL válida, troque `<span class="project__soon">` por:
   ```html
   <a class="btn btn--ghost btn--sm" href="https://URL-DO-PROJETO" target="_blank" rel="noopener">Visualizar projeto</a>
   ```

### Identidade visual
- Cores e fontes: variáveis no topo de `assets/css/style.css` (`:root`).
- Logotipos em `assets/images/`: `logo-horizontal-*`, `logo-compact-*`, `symbol-*` (versões `dark` para fundos escuros e `light` para fundos claros) e `favicon.svg`. Textos dos logotipos estão convertidos em curvas (não dependem de fonte instalada).

### SEO local — próximos passos recomendados
- Cadastrar o site no **Google Search Console** e enviar `https://SEU-DOMINIO/sitemap.xml`.
- Criar/otimizar o **Perfil da Empresa no Google** (Google Meu Negócio) para aparecer em buscas locais como "criação de sites em Salvador".
- Se houver endereço comercial real, acrescentar `address` ao Schema.org em `index.html`. **Não** foi incluído endereço porque não foi informado.
- Já existem páginas dedicadas por cidade (`/desenvolvimento-de-sites-salvador/` e `/criacao-de-sites-lauro-de-freitas/`), cada uma com conteúdo próprio, FAQ e Schema.org. Para novas cidades (ex.: Camaçari), copie uma delas e reescreva o conteúdo — não duplique textos, o Google penaliza páginas repetidas.
- Nenhum profissional pode garantir posição no Google; o site entrega a base técnica (HTML semântico, velocidade, metadados, dados estruturados, FAQ).

### Segurança
- Nenhuma credencial ou chave privada no front-end.
- `netlify.toml` define CSP, HSTS, `X-Frame-Options` e `Permissions-Policy`. Se adicionar scripts de terceiros (Analytics, Pixel etc.), inclua o domínio em `Content-Security-Policy`.

---

## 6. Recursos técnicos

- **Acessibilidade:** HTML semântico, *skip link*, foco visível, navegação por teclado, menu mobile com `Esc` e foco preso, `aria-*` nos formulários, contraste AA, `prefers-reduced-motion` respeitado.
- **Performance:** sem frameworks nem bibliotecas; imagens SVG; *lazy loading*; fontes com `display=swap` e `preconnect`; animações pausam fora da tela; escultura 3D com qualidade adaptativa e *fallback* SVG.
- **Responsivo:** mobile-first, validado em 360, 390, 430, 768, 1024, 1366 e 1920 px, sem rolagem horizontal.
- **SEO:** `title`, `meta description`, Open Graph/Twitter, canonical, `robots.txt`, `sitemap.xml`, Schema.org (`ProfessionalService`, `WebSite`, `FAQPage`).

## Painel administrativo (adicionar projetos)

O painel fica em `/admin` (Decap CMS, login com GitHub). Cada projeto salvo vira um commit em `data/projetos.json`; no deploy, o Netlify roda `node scripts/build-projetos.js`, que reescreve a seção **Projetos** e a lista do rodapé em `index.html` (HTML puro, bom para SEO).

> Não edite à mão o HTML entre `<!-- PROJETOS:INICIO -->` e `<!-- PROJETOS:FIM -->` (nem o bloco `PROJETOS-RODAPE`): ele é regerado a cada deploy.

### Configuração (uma vez)
1. Hospede o repositório no Netlify (build command `node scripts/build-projetos.js`, publish `.` — já definidos no `netlify.toml`).
2. No GitHub: *Settings → Developer settings → OAuth Apps → New OAuth App*. Homepage = URL do site; callback = `https://api.netlify.com/auth/done`. Guarde o Client ID e gere o Client Secret.
3. No Netlify: *Site configuration → Access & security → OAuth → Install provider → GitHub*, e cole Client ID e Secret.
4. Se usar domínio próprio, descomente `site_domain` em `admin/config.yml` e rode `node scripts/definir-dominio.js https://seudominio.com.br`.
5. Só quem tem permissão de escrita no repositório consegue entrar.

### Adicionar um projeto
Acesse `https://seudominio/admin` → Portfólio → Projetos → **Adicionar projeto**. Preencha nome, categoria, descrição, status e envie a imagem (de preferência um print do site com 1600 px de largura), com texto alternativo. Qualquer tamanho serve: no deploy o script recorta a imagem em 16:9 (1600×900), converte para WebP leve (pasta `assets/images/projects/otimizadas/`) e o site aplica a moldura padrão de janela de navegador. Opções: *Moldura* (Navegador / Sem barra) e *Enquadramento* (Topo / Centro). O painel mostra a pré-visualização do card ao vivo. A URL é opcional: sem ela, o card mostra "Visualização online em breve". Use apenas status verdadeiros (ex.: "Projeto conceitual" até haver cliente real) e nunca invente métricas ou clientes. Clique em **Publicar**; o site atualiza em cerca de 1 minuto.

### Testar localmente
Rode `npm install` uma vez (instala o `sharp`, usado para recortar as imagens). Descomente `local_backend: true` em `admin/config.yml`, rode `npx decap-server` e, em outro terminal, um servidor estático na raiz (`npx serve .`). Abra `/admin/`. Remova `local_backend` antes de publicar.

## Página de briefing (/briefing/)

Formulário guiado em etapas (`briefing/index.html`, `assets/js/briefing.js`, `assets/css/briefing.css`).
- **Perguntas e serviços:** edite `assets/js/briefing-dados.js` (cada serviço escolhido abre a sua própria etapa).
- **Envio:** o briefing completo chega pelo **Netlify Forms** (formulário `briefing`, em *Forms* no painel do Netlify; ative notificações por e-mail em *Forms → Form notifications*). Se `whatsapp.number` e `email` estiverem preenchidos em `assets/js/config.js`, aparecem também os botões de envio por WhatsApp e e-mail. Baixar e copiar o texto estão sempre disponíveis.
- **Rascunho:** salvo só no navegador do cliente (localStorage) e apagado após o envio.
- **Link direto por serviço:** `/briefing/?servico=web` (também `design`, `sistemas`, `ia`, `automacao`, `estrategia`).
