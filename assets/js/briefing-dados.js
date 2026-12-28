/**
 * PROJETAR — Briefing inteligente: perguntas e serviços.
 * Para mudar o que é perguntado, edite este arquivo (não precisa mexer no resto).
 *
 * Campo: { l: rótulo, t: tipo, o: opções, r: 1 (obrigatório), h: dica, w: "full"|"half" }
 * Tipos: t texto · a área de texto · s escolha única · m múltipla escolha · e e-mail · f telefone
 * Opções podem ser "Texto" ou ["Texto", "#cor"] (mostra uma bolinha de cor).
 */
(function () {
  "use strict";
  var SN = ["Sim", "Não", "Não sei"];
  var T = function (l, o) { o = o || {}; o.l = l; o.t = o.t || "t"; return o; };
  var A = function (l, o) { o = o || {}; o.l = l; o.t = "a"; return o; };
  var S = function (l, o, x) { x = x || {}; x.l = l; x.t = "s"; x.o = o; return x; };
  var M = function (l, o, x) { x = x || {}; x.l = l; x.t = "m"; x.o = o; return x; };

  window.BRIEFING = {
    /* Etapas fixas */
    voce: [
      T("Nome completo", { r: 1 }),
      T("Nome da empresa"),
      T("WhatsApp", { t: "f", r: 1, h: "Com DDD. É por onde costumamos retornar." }),
      T("E-mail", { t: "e", r: 1 }),
      T("Cidade e estado"),
      T("Cargo ou função"),
      T("Instagram da empresa", { h: "Ex.: @suaempresa" }),
      T("Site atual", { h: "Se já existir um." }),
      M("Sobre a empresa", ["Ainda não é formalizada"], { w: "full" })
    ],
    negocio: [
      T("Segmento de atuação", { r: 1, h: "Ex.: clínica odontológica, restaurante, escritório de advocacia." }),
      A("O que sua empresa oferece?", { r: 1, h: "Produtos ou serviços, em poucas linhas." }),
      T("Há quanto tempo está no mercado?"),
      T("Quem são seus principais clientes?"),
      T("Qual é o seu principal diferencial?", { w: "full" }),
      M("Como os clientes encontram sua empresa hoje?", ["Instagram", "Google", "Indicação", "Loja física", "WhatsApp", "Outro"]),
      A("Quais são as principais dificuldades no digital?", { h: "Pouca visibilidade, poucos contatos, site desatualizado… conte do seu jeito." })
    ],
    estilo: [
      M("Que estilo combina com a sua empresa?", [
        ["Moderno", "#7a5cc9"], ["Minimalista", "#e8e8e8"], ["Corporativo", "#3f5d8c"], ["Premium", "#c9a45c"],
        ["Tecnológico", "#4cc3ff"], ["Elegante", "#8c5a6a"], ["Criativo", "#ff7a59"], ["Acolhedor", "#e8b88a"]
      ]),
      M("Quais cores você prefere?", [
        ["Roxo", "#624789"], ["Azul", "#3b6fd6"], ["Verde", "#2f8f6b"], ["Vermelho", "#d64550"], ["Laranja", "#e8833a"],
        ["Dourado", "#c9a45c"], ["Preto", "#14111c"], ["Branco", "#f2f2f2"], ["Rosa", "#e66fa8"]
      ]),
      T("Alguma cor que quer evitar?"),
      A("Links de sites ou marcas que você admira", { h: "Cole os endereços e conte o que gosta em cada um. Ajuda muito a acertar o estilo." })
    ],
    invest: [
      S("Qual é o orçamento estimado?", [
        "Ainda não defini", "Até R$ 500", "R$ 500 a R$ 1.000", "R$ 1.000 a R$ 2.500", "R$ 2.500 a R$ 5.000",
        "R$ 5.000 a R$ 10.000", "Acima de R$ 10.000", "Prefiro conversar sobre isso"
      ], { r: 1, h: "Uma faixa já ajuda a indicar o melhor caminho. Sem compromisso." }),
      S("Qual é o prazo desejado?", ["O quanto antes", "Até 15 dias", "Até 30 dias", "De 30 a 60 dias", "Mais de 60 dias", "Sem prazo definido"], { r: 1 }),
      T("Existe alguma data importante?", { h: "Inauguração, campanha, evento…", w: "full" })
    ],
    final: [
      A("Algo importante que ainda não perguntamos?"),
      S("Como conheceu a PROJETAR?", ["Instagram", "Facebook", "Google", "Indicação", "Outro"])
    ],

    /* Serviços: cada um abre a sua própria etapa de perguntas */
    servicos: [
      {
        id: "web", nome: "Desenvolvimento web", icone: "i-globe",
        desc: "Sites, landing pages e lojas virtuais.",
        perguntas: [
          M("Tipo de projeto", ["Site institucional", "Landing page", "Loja virtual / E-commerce", "Página de vendas", "Reformulação de site existente", "Outro"]),
          M("Qual é o objetivo principal do site?", ["Apresentar a empresa", "Gerar contatos", "Vender produtos", "Captar leads", "Receber agendamentos", "Divulgar serviços", "Outro"]),
          T("Quantas páginas você imagina precisar?"),
          M("Do que o site precisa?", ["Formulário de contato", "WhatsApp", "Agendamento online", "Pagamentos online", "Área administrativa", "Blog", "Catálogo de produtos", "Redes sociais"]),
          M("O que você já tem?", ["Site", "Domínio", "Hospedagem", "Textos", "Imagens", "Logotipo"]),
          A("Quais sites considera boas referências?")
        ]
      },
      {
        id: "design", nome: "Design e identidade visual", icone: "i-pen",
        desc: "Logotipo, marca e materiais digitais.",
        perguntas: [
          M("Tipo de projeto", ["Criação de logotipo", "Identidade visual completa", "Branding", "Design de interfaces", "Materiais digitais", "Outro"]),
          S("A empresa já possui logotipo?", SN),
          S("Deseja renovar a identidade ou criar do zero?", ["Renovar", "Criar do zero", "Não sei"]),
          T("Quais materiais você precisa?", { h: "Cartão, post para redes, apresentação…" }),
          T("Que personalidade a marca deve transmitir?"),
          T("Quais cores prefere?"),
          T("Quais cores deseja evitar?"),
          A("Possui referências visuais ou marcas que admira?"),
          T("Onde a identidade será utilizada?")
        ]
      },
      {
        id: "sistemas", nome: "Sistemas e plataformas", icone: "i-layout",
        desc: "Gestão, CRM, painéis e agendamentos.",
        perguntas: [
          M("Tipo de projeto", ["Sistema de gestão", "CRM", "Painel administrativo", "Plataforma personalizada", "Sistema de agendamento", "Outro"]),
          A("Qual problema o sistema precisa resolver?", { r: 1 }),
          T("Quem utilizará a plataforma?"),
          T("Quantos usuários, aproximadamente?"),
          T("Quais áreas ou módulos precisam existir?", { w: "full" }),
          M("Do que precisa?", ["Login", "Níveis de acesso", "Painel administrativo", "Relatórios", "Notificações", "Integração com outros sistemas", "Importar dados existentes"]),
          T("Já utiliza planilhas ou outro software?", { w: "full" }),
          A("Descreva o fluxo de trabalho atual")
        ]
      },
      {
        id: "ia", nome: "Inteligência artificial", icone: "i-sparkles",
        desc: "Assistentes, chatbots e análises com IA.",
        perguntas: [
          M("Tipo de projeto", ["Assistente inteligente", "Chatbot", "Integração com IA", "Análise automatizada", "Solução personalizada", "Outro"]),
          A("Qual atividade você deseja melhorar com IA?", { r: 1 }),
          T("Quem utilizará a solução?"),
          M("A IA precisará…", ["Conversar com clientes", "Consultar documentos ou base de conhecimento", "Analisar dados", "Gerar textos ou conteúdos", "Integrar com WhatsApp"]),
          T("Já utiliza alguma ferramenta de IA?"),
          T("Existe algum processo que deseja automatizar?")
        ]
      },
      {
        id: "automacao", nome: "Automação digital", icone: "i-workflow",
        desc: "Tarefas, integrações e fluxos automáticos.",
        perguntas: [
          M("Tipo de projeto", ["Automação de tarefas", "Integração de ferramentas", "Automação comercial", "Fluxos de atendimento", "Automação de marketing", "Outro"]),
          A("Qual processo você deseja automatizar?", { r: 1 }),
          T("Quais ferramentas utiliza hoje?"),
          S("Precisa integrar sistemas?", SN),
          S("Como o processo funciona hoje?", ["Manual", "Parcialmente automatizado"]),
          T("Com que frequência a atividade acontece?"),
          T("Quais pessoas participam do processo?"),
          T("Qual resultado espera alcançar?"),
          T("Existe alguma ferramenta obrigatória?")
        ]
      },
      {
        id: "estrategia", nome: "Estratégia digital", icone: "i-trending",
        desc: "Planejamento, conversão e presença online.",
        perguntas: [
          M("Tipo de projeto", ["Planejamento digital", "Melhoria da presença online", "Otimização de conversão", "Experiência do usuário", "Consultoria digital", "Outro"]),
          T("Quais canais digitais você utiliza?"),
          T("Qual é o principal objetivo da presença digital?"),
          M("O que precisa?", ["Atrair novos clientes", "Melhorar a conversão", "Fortalecer a marca"]),
          M("O que já possui?", ["Identidade visual definida", "Site", "Redes sociais ativas"]),
          A("Quais resultados espera alcançar?")
        ]
      }
    ]
  };
})();
