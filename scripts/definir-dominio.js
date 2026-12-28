#!/usr/bin/env node
/**
 * Troca o domínio provisório (https://SEU-DOMINIO.com.br) pelo domínio real
 * em index.html, páginas locais, privacidade.html, 404.html, sitemap.xml e robots.txt.
 *
 * Uso:   node scripts/definir-dominio.js https://www.seudominio.com.br
 */
const fs = require("fs");
const path = require("path");

const novo = (process.argv[2] || "").replace(/\/+$/, "");
if (!/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}$/i.test(novo)) {
  console.error("Informe um domínio válido com https. Ex.: node scripts/definir-dominio.js https://www.seudominio.com.br");
  process.exit(1);
}
const raiz = path.join(__dirname, "..");
const arquivos = [
  "index.html", "privacidade.html", "404.html", "sitemap.xml", "robots.txt",
  "desenvolvimento-de-sites-salvador/index.html", "criacao-de-sites-lauro-de-freitas/index.html", "briefing/index.html",
  "admin/config.yml",
];
const antigo = "https://SEU-DOMINIO.com.br";
let total = 0;
for (const nome of arquivos) {
  const p = path.join(raiz, nome);
  if (!fs.existsSync(p)) continue;
  const txt = fs.readFileSync(p, "utf8");
  const qtd = txt.split(antigo).length - 1;
  if (qtd) { fs.writeFileSync(p, txt.split(antigo).join(novo)); total += qtd; console.log(`✔ ${nome}: ${qtd} ocorrência(s)`); }
}
console.log(total ? `\nDomínio definido: ${novo}` : "\nNenhuma ocorrência de " + antigo + " encontrada (já foi definido?).");
