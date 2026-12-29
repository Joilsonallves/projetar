/**
 * PROJETAR — Configuração comercial centralizada
 * ------------------------------------------------------------------
 * Edite SOMENTE este arquivo para atualizar os dados de contato.
 * Campos vazios ("") fazem o site ocultar automaticamente o botão ou
 * link correspondente — nenhum botão "falso" é exibido.
 *
 * ⚠️ Nunca coloque senhas, tokens ou chaves privadas aqui: este arquivo
 * é público (roda no navegador de quem visita o site).
 */
window.PROJETAR_CONFIG = {
  brand: {
    name: "PROJETAR",
    signature: "Ideias que ganham forma. Marcas que evoluem.",
  },

  // Domínio final do site (sem barra no fim). Usado apenas por scripts utilitários;
  // canonical, Open Graph e sitemap são ajustados com `node scripts/definir-dominio.js`.
  siteUrl: "",

  // WhatsApp: somente dígitos, com código do país e DDD. Ex.: "5571999999999"
  whatsapp: {
    number: "",
    message:
      "Olá! Vim pelo site da PROJETAR e gostaria de conversar sobre um projeto.",
  },

  // E-mail comercial. Ex.: "contato@seudominio.com.br"
  email: "projetarweb@outlook.com",

  // Redes sociais (URL completa). Deixe "" para ocultar.
  instagram: { url: "", handle: "" }, // ex.: url "https://instagram.com/projetar", handle "@projetar"
  linkedin: { url: "" }, // ex.: "https://www.linkedin.com/company/projetar"

  // Formulário (Netlify Forms). O nome precisa ser igual ao atributo name do <form>.
  form: {
    name: "contato",
    endpoint: "/", // Netlify Forms recebe POST na própria raiz do site
  },
};
