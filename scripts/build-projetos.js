#!/usr/bin/env node
/**
 * PROJETAR — gera a seção "Projetos" do index.html a partir de data/projetos.json.
 *
 * Quem edita o JSON é o painel administrativo (/admin). A cada alteração a Netlify
 * executa este script no deploy (ver netlify.toml), então o HTML final já sai com
 * os projetos escritos — ótimo para SEO e sem depender de JavaScript no navegador.
 *
 * Uso manual:  node scripts/build-projetos.js
 * Sem dependências externas.
 */
const fs = require("fs");
const path = require("path");

const raiz = path.join(__dirname, "..");
const arquivoDados = path.join(raiz, "data", "projetos.json");
const arquivoHtml = path.join(raiz, "index.html");

const STATUS_VALIDOS = ["Projeto conceitual", "Projeto demonstrativo", "Em desenvolvimento", "No ar"];

function falhar(msg) { console.error("✖ build-projetos: " + msg); process.exit(1); }
const esc = (s) => String(s == null ? "" : s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const urlValida = (u) => /^https?:\/\/[^\s"<>]+$/i.test(String(u || "").trim());

let dados;
try { dados = JSON.parse(fs.readFileSync(arquivoDados, "utf8")); }
catch (e) { falhar("não foi possível ler data/projetos.json: " + e.message); }

const lista = (Array.isArray(dados.projetos) ? dados.projetos : []).filter((p) => p && p.ativo !== false);

lista.forEach((p, i) => {
  ["nome", "categoria", "descricao", "imagem"].forEach((campo) => {
    if (!String(p[campo] || "").trim()) falhar(`projeto #${i + 1} sem o campo obrigatório "${campo}".`);
  });
  if (!STATUS_VALIDOS.includes(p.status)) falhar(`projeto "${p.nome}": status inválido ("${p.status}").`);
  if (p.url && !urlValida(p.url)) falhar(`projeto "${p.nome}": URL inválida ("${p.url}"). Use http(s)://...`);
});

function cartao(p, i) {
  const grande = p.destaque ? " project--lg" : "";
  const atraso = i > 0 ? ` style="--d:${(Math.min(i, 3) * 0.08).toFixed(2)}s"` : "";
  const imagem = String(p.imagem).trim().replace(/^\/+/, "");
  const alt = (p.alt && String(p.alt).trim()) || `Mockup do projeto ${p.nome}`;
  const acao = urlValida(p.url)
    ? `<a class="btn btn--ghost btn--sm" href="${esc(String(p.url).trim())}" target="_blank" rel="noopener">Visualizar projeto</a>`
    : `<span class="project__soon">Visualização online em breve</span>`;
  return `      <article class="project${grande} reveal"${atraso}>
        <figure class="project__media">
          <img src="${esc(imagem)}" width="800" height="560" loading="lazy" decoding="async" alt="${esc(alt)}">
        </figure>
        <div class="project__body">
          <div class="project__meta"><span class="badge">${esc(p.status)}</span><span class="project__cat">${esc(p.categoria)}</span></div>
          <h3 class="project__name">${esc(p.nome)}</h3>
          <p class="project__desc">${esc(p.descricao)}</p>
          <div class="project__actions">
            ${acao}
            <a class="svc__link" href="#contato" data-service="web">Quero algo assim <svg class="icon" aria-hidden="true" focusable="false"><use href="#i-arrow-up-right"/></svg></a>
          </div>
        </div>
      </article>`;
}

function trocar(html, marca, conteudo) {
  const re = new RegExp(`(<!-- ${marca}:INICIO[^>]*-->)[\\s\\S]*?(<!-- ${marca}:FIM -->)`);
  if (!re.test(html)) falhar(`marcadores ${marca}:INICIO/FIM não encontrados no index.html.`);
  return html.replace(re, (_, ini, fim) => `${ini}\n${conteudo}\n      ${fim}`);
}

let html = fs.readFileSync(arquivoHtml, "utf8");
const vazio = `      <p class="section__intro">Novos projetos em breve.</p>`;
html = trocar(html, "PROJETOS", lista.length ? lista.map(cartao).join("\n\n") : vazio);
html = trocar(html, "PROJETOS-RODAPE", lista.map((p) => `        <li><a href="#projetos">${esc(p.nome)}</a></li>`).join("\n"));
fs.writeFileSync(arquivoHtml, html);
console.log(`✔ build-projetos: ${lista.length} projeto(s) publicado(s) em index.html`);
