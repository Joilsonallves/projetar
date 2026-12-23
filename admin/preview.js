/* Pré-visualização ao vivo dos cards do portfólio dentro do painel (mesmo CSS do site). */
(function () {
  if (!window.CMS) return;
  CMS.registerPreviewStyle("/assets/css/style.css");
  CMS.registerPreviewStyle("/admin/preview.css");

  var h = window.h;
  var createClass = window.createClass;

  var Preview = createClass({
    render: function () {
      var entry = this.props.entry;
      var getAsset = this.props.getAsset;
      var lista = entry.getIn(["data", "projetos"]);
      lista = lista && lista.toJS ? lista.toJS() : [];
      lista = lista.filter(function (p) { return p && p.ativo !== false; });

      var cards = lista.map(function (p) {
        var src = p.imagem ? String(getAsset(p.imagem) || "") : "";
        var media = h("figure", { className: "project__media" + (p.moldura === "Sem barra" ? "" : " project__media--navegador") + (p.enquadramento === "Centro" ? " project__media--centro" : "") },
          (p.moldura === "Sem barra" ? null : h("span", { className: "project__bar" }, h("i", null, (p.url || "").replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/^www\./, "")))),
          src ? h("img", { src: src, alt: p.alt || "" })
              : h("div", { className: "prev__vazio" }, "Envie uma imagem"));
        var acao = p.url
          ? h("span", { className: "btn btn--ghost btn--sm" }, "Visualizar projeto")
          : h("span", { className: "project__soon" }, "Visualização online em breve");
        return h("article", { className: "project" + (p.destaque ? " project--lg" : ""), key: p.nome + src },
          media,
          h("div", { className: "project__body" },
            h("div", { className: "project__meta" },
              h("span", { className: "badge" }, p.status || ""),
              h("span", { className: "project__cat" }, p.categoria || "")),
            h("h3", { className: "project__name" }, p.nome || "Nome do projeto"),
            h("p", { className: "project__desc" }, p.descricao || ""),
            h("div", { className: "project__actions" }, acao)));
      });

      return h("div", { className: "prev" },
        h("p", { className: "prev__nota" }, "Pré-visualização: é assim que os cards aparecem no site."),
        h("div", { className: "projects" }, cards.length ? cards : h("p", { className: "prev__nota" }, "Nenhum projeto ativo.")));
    }
  });

  CMS.registerPreviewTemplate("projetos", Preview);
})();
