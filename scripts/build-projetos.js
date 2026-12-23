#!/usr/bin/env node
/**
 * PROJETAR — gera a seção "Projetos" do index.html a partir de data/projetos.json.
 *
 * Quem edita o JSON é o painel administrativo (/admin). A cada alteração a Netlify
 * executa este script no deploy (ver netlify.toml), então o HTML final já sai com
 * os projetos escritos — ótimo para SEO e sem depender de JavaScript no navegador.
 *
 * Imagens (PNG/JPG/WebP) enviadas pelo painel são recortadas automaticamente em 16:9
 * (1600×900), convertidas para WebP e salvas em assets/images/projects/otimizadas/.
 * Assim toda imagem fica no mesmo padrão e leve, não importa o tamanho do arquivo enviado.
 * SVGs são usados como estão. Se o pacote "sharp" não estiver instalado, usa o original.
 *
 * Uso manual:  npm install && node scripts/build-projetos.js
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
let sharp = null;
try { sharp = require("sharp"); } catch (e) { /* segue sem otimizar */ }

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
  const imagem = String(p._img || p.imagem).trim().replace(/^\/+/, "");
  const alt = (p.alt && String(p.alt).trim()) || `Mockup do projeto ${p.nome}`;
  const host = urlValida(p.url) ? String(p.url).trim().replace(/^https?:\/\//i, "").replace(/\/.*$/, "").replace(/^www\./, "") : "";
  const barra = p.moldura === "Sem barra" ? "" : `<span class="project__bar" aria-hidden="true"><i>${esc(host)}</i></span>\n          `;
  const acao = urlValida(p.url)
    ? `<a class="btn btn--ghost btn--sm" href="${esc(String(p.url).trim())}" target="_blank" rel="noopener">Visualizar projeto</a>`
    : `<span class="project__soon">Visualização online em breve</span>`;
  return `      <article class="project${grande} reveal"${atraso}>
        <figure class="project__media${p.moldura === "Sem barra" ? "" : " project__media--navegador"}${p.enquadramento === "Centro" ? " project__media--centro" : ""}">
          ${barra}<img src="${esc(imagem)}" width="800" height="450" loading="lazy" decoding="async" alt="${esc(alt)}">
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

const pastaOtim = path.join(raiz, "assets", "images", "projects", "otimizadas");

async function otimizar() {
  if (!sharp) { console.warn("! build-projetos: 'sharp' não instalado; usando as imagens originais."); return; }
  fs.rmSync(pastaOtim, { recursive: true, force: true });
  for (const p of lista) {
    const rel = String(p.imagem).trim().replace(/^\/+/, "");
    if (/\.svg$/i.test(rel)) continue;
    const origem = path.join(raiz, rel);
    if (!fs.existsSync(origem)) { console.warn(`! imagem não encontrada: ${rel}`); continue; }
    try {
      const buf = fs.readFileSync(origem);
      const hash = crypto.createHash("md5").update(buf).update(String(p.enquadramento)).digest("hex").slice(0, 8);
      const slug = String(p.nome).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "projeto";
      fs.mkdirSync(pastaOtim, { recursive: true });
      const nome = `${slug}-${hash}.webp`;
      await sharp(buf).rotate()
        .resize(1600, 900, { fit: "cover", position: p.enquadramento === "Centro" ? "centre" : "top" })
        .webp({ quality: 82 }).toFile(path.join(pastaOtim, nome));
      p._img = `assets/images/projects/otimizadas/${nome}`;
    } catch (e) { console.warn(`! não foi possível otimizar ${rel}: ${e.message}`); }
  }
}

(async () => {
  await otimizar();
  let html = fs.readFileSync(arquivoHtml, "utf8");
  const vazio = `      <p class="section__intro">Novos projetos em breve.</p>`;
  html = trocar(html, "PROJETOS", lista.length ? lista.map(cartao).join("\n\n") : vazio);
  html = trocar(html, "PROJETOS-RODAPE", lista.map((p) => `        <li><a href="#projetos">${esc(p.nome)}</a></li>`).join("\n"));
  fs.writeFileSync(arquivoHtml, html);
  console.log(`✔ build-projetos: ${lista.length} projeto(s) publicado(s) em index.html`);
})();
