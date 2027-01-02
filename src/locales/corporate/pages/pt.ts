import type { PagesCopy } from '../pagesCopy';

export const PT_PAGES: PagesCopy = {
  contact: {
    pageTitle: 'Contacto e Suporte — Setmio',
    breadcrumbCurrent: 'Contacto',
    eyebrow: 'Contacto Direto Setmio',
    title: 'Contacte a equipa técnica e comercial da Setmio.',
    subtitle:
      'Aconselhamento técnico e comercial para clubes, academias, treinadores, municípios, federações, equipas, jogadores profissionais e organizadores de eventos.',
    aiHintPre:
      'Se preferir falar com a equipa, utilize este formulário em horário laboral. Para respostas imediatas, use o ',
    aiHintStrong: 'Assistente IA',
    aiHintPost: ' no cabeçalho.',
    writeEmail: 'Escrever email',
    channels: {
      sales: {
        title: 'Comercial e Demonstrações',
        desc: 'Apresentações personalizadas segundo o seu perfil, módulos ativos e número de campos.',
      },
      support: {
        title: 'Suporte Técnico e Controlo de Campos',
        desc: 'Questões sobre quadros elétricos, controlo de iluminação, acessos por PIN e gateways de pagamento.',
      },
      partners: {
        title: 'Setor Público e Federações',
        desc: 'Memórias técnicas, concursos municipais e protocolos federativos multi-sede.',
      },
    },
    form: {
      eyebrow: 'Formulário de Contacto',
      title: 'Diga-nos o que a sua entidade precisa',
      successTitle: 'Pedido recebido com sucesso',
      successDesc: 'Um especialista irá analisar os seus dados e responder em horário laboral.',
      toastTitle: 'Pedido enviado',
      toastDesc: 'A nossa equipa irá analisar os dados da sua organização e entrar em contacto.',
      errEmail: 'Introduza um email válido.',
      errPhone: 'Introduza um número de telefone válido.',
      errEntity: 'Selecione o perfil da sua entidade.',
      errRgpd: 'Aceite a política de privacidade para enviar o pedido.',
      nameLabel: 'Nome completo *',
      namePlaceholder: 'ex. Diogo Almeida',
      emailLabel: 'Email *',
      emailPlaceholder: 'contacto@oseuclube.pt',
      phoneLabel: 'Telefone / WhatsApp *',
      phonePlaceholder: '+351 910 123 456',
      entityLabel: 'Perfil da entidade *',
      entityPlaceholder: 'Selecione o seu perfil',
      entityOptions: {
        club: 'Clube de padel / centro desportivo',
        school: 'Academia ou escola',
        coach: 'Treinador ou professor',
        council: 'Administração pública / câmara municipal',
        federation: 'Federação regional ou nacional',
        team: 'Equipa independente ou de liga',
        pro: 'Jogador profissional',
        events: 'Organizador de eventos',
      },
      courtsLabel: 'Campos, sedes ou dimensão da equipa',
      courtsPlaceholder: 'ex. 6 campos ou 120 alunos',
      messageLabel: 'Mensagem *',
      messagePlaceholder: 'Indique os seus objetivos, prazos ou dúvidas sobre módulos, instalação e domótica...',
      rgpdPre: 'Aceito o tratamento dos meus dados de contacto conforme o ',
      rgpdNotice: 'Aviso Legal',
      rgpdMid: ' e a ',
      rgpdPrivacy: 'Política de Privacidade',
      rgpdPost: ' da Setmio.',
      submitting: 'A enviar...',
      submit: 'Enviar pedido',
    },
    guarantees: {
      title: 'Garantias operacionais Setmio',
      items: [
        'Instalação guiada e migração assistida no arranque sem parar o seu clube.',
        'Sem comissões por reserva nem retenções sobre os seus recebimentos.',
        'Alojamento na União Europeia em conformidade com o RGPD.',
        'Suporte técnico e atendimento direto em português.',
      ],
    },
    phoneBlock: {
      eyebrow: 'Atendimento telefónico direto',
      desc: 'Se preferir esclarecer dúvidas sobre implementação, planos, tarifas ou domótica por telefone, fale diretamente com a nossa equipa técnica.',
    },
    faq: {
      eyebrow: 'Perguntas Frequentes',
      title: 'Dúvidas habituais antes de começar',
      items: [
        {
          q: 'Como funciona a subscrição e o que inclui a implementação inicial?',
          a: 'Custo único de instalação sob orçamento consoante o seu caso. Inclui configuração de campos, tarifas, domínio próprio seguro, pagamentos diretos e importação organizada de sócios e pacotes ativos.',
        },
        {
          q: 'Como é feita a migração de dados a partir do nosso sistema atual?',
          a: 'Durante a implementação assistida, a nossa equipa técnica importa a sua base de sócios, saldos de carteira, turmas de escola e reservas futuras sem interromper a operação diária.',
        },
        {
          q: 'O que é necessário para instalar o controlo automático de luzes e fechaduras por PIN?',
          a: 'Preparamos o esquema elétrico para o controlo automático de iluminação LED e fechaduras eletrónicas compatíveis. Um eletricista certificado faz a ligação no quadro sem obras.',
        },
        {
          q: 'Existem comissões sobre reservas ou pagamentos divididos?',
          a: 'Não. A Setmio funciona com mensalidade ou anuidade fixa após a instalação inicial. 100% dos pagamentos seguem diretamente para a conta bancária da sua entidade.',
        },
        {
          q: 'Municípios, federações, treinadores ou jogadores profissionais podem aderir?',
          a: 'Sim. Temos planos adaptados a treinadores, equipas e jogadores profissionais, além de configurações completas para clubes, academias e propostas à medida para entidades públicas e federações.',
        },
        {
          q: 'Como protege a Setmio a relação direta da nossa entidade com os sócios?',
          a: 'Todo o site e app funcionam sob a sua marca branca e domínio próprio. A Setmio nunca apresenta diretórios de clubes concorrentes nem desvia jogadores para terceiros.',
        },
      ],
    },
  },
  demos: {
    pageTitle: 'Ambientes Demo Interativos — Setmio',
    breadcrumbCurrent: 'Demos',
    eyebrow: 'Setmio Pro · Ambientes Interativos',
    title: 'Explore cada perfil Setmio ao vivo.',
    subtitle:
      'Escolha uma conta demo para testar o calendário, a marca branca e as permissões reais de cada perfil antes de iniciar a adesão.',
    filterAria: 'Filtrar ambientes de demonstração',
    filters: {
      all: 'Todas as demos',
      business: 'Clubes, Eventos e Profissionais',
      player: 'Setmio Player',
    },
    entryLabel: 'Acesso principal',
    setmioLabel: 'Marca Setmio',
    whiteLabelClubLabel: 'Marca branca do clube',
    whiteLabelLabel: 'Marca branca',
    circuitLabel: 'Circuito',
    scopeLabel: 'Alcance',
    playerAppLabel: 'App Setmio',
    envLabel: 'Ambiente',
    cards: {
      club: {
        tag: 'Clube desportivo',
        title: 'Administrador Clube',
        desc: 'Gestão integral de clube com calendário multi-sede, reservas, POS, domótica e app própria do clube.',
        person: 'Mateo Varela · Administrador',
        setmioRoles: 'Administrador, Receção e Professor',
        whiteLabelRoles: 'Jogador do clube',
        cta: 'Entrar na Demo Clube',
      },
      academy: {
        tag: 'Academia e escola',
        title: 'Academia / Escola',
        desc: 'Gestão de escola por níveis, equipa técnica, cursos, inscrições e avaliações de alunos.',
        person: 'Iago Barreiro · Diretor da escola',
        setmioRoles: 'Administração da escola',
        whiteLabelRoles: 'Aluno',
        cta: 'Entrar na Demo Academia',
      },
      coach: {
        tag: 'Treinador',
        title: 'Professor Independente',
        desc: 'Agenda própria, pacotes de aulas, evolução técnica e pagamentos diretos do treinador.',
        person: 'Carlos Varela · Treinador Pro',
        setmioRoles: 'Painel de professor e Jogador',
        whiteLabelRoles: 'Aluno',
        ownSub: 'Próprio',
        cta: 'Entrar na Demo Professor',
      },
      proAthlete: {
        tag: 'Atleta Pro',
        title: 'Atleta Profissional',
        desc: 'Calendário de circuito, patrocinadores, clínicas e portal de marca própria.',
        person: 'Martín Sánchez · Atleta Pro',
        setmioRoles: 'Atleta profissional',
        circuitVal: 'Premier Padel / FIP',
        cta: 'Entrar na Demo Atleta Pro',
      },
      organizer: {
        tag: 'Organizador',
        title: 'Organizador de Eventos',
        desc: 'Torneios, ligas multi-sede, quadros automáticos, rankings e patrocinadores de circuito.',
        person: 'Nacho Castro · Organizador',
        setmioRoles: 'Organizador de eventos',
        scopeVal: 'Torneios, Ligas e Sedes',
        cta: 'Entrar na Demo Organizador',
      },
      player: {
        tag: 'App B2C',
        title: 'Setmio Player',
        desc: 'App do jogador com estatísticas, análise de duplas, assistente IA e acesso multi-clube.',
        person: 'Carlos Méndez · Jogador',
        appVal: 'Setmio Player',
        envVal: 'Multi-clube, sem marca de terceiros',
        cta: 'Entrar no Setmio Player',
      },
    },
    footerNote:
      'Cada demo entra pelo seu perfil principal e permite alternar entre os perfis próprios desse ambiente sem perder a sessão.',
    ctaBanner: {
      eyebrow: 'Setmio Pro · Planos com adesão guiada',
      title: 'Pronto para ativar a Setmio sob a sua própria marca?',
      subtitle:
        'Inicie o registo da sua organização com instalação assistida, migração de dados e planos sem comissões por reserva.',
      secondaryLabel: 'Consultar preços e planos',
    },
  },
  blog: {
    pageTitleList: 'Blog e Guias Operacionais — Setmio',
    pageTitleNotFound: 'Artigo não encontrado — Blog Setmio',
    pageTitleSuffix: ' — Blog Setmio',
    breadcrumbCurrent: 'Blog',
    listEyebrow: 'Publicações Setmio',
    listTitle: 'Guias operacionais e critérios de gestão para padel.',
    listSubtitle:
      'Análises práticas sobre domótica de campos, estratégia de marca branca, escolas, equipas e rentabilidade.',
    searchLabel: 'Pesquisar publicações',
    searchPlaceholder: 'Pesquisar artigo ou tema...',
    searchBtn: 'Pesquisar',
    clearSearchAria: 'Limpar pesquisa',
    filterAria: 'Filtrar artigos por categoria',
    categories: {
      all: 'Todos',
      domotica: 'Tecnologia e Luzes',
      gestion: 'Gestão de Clubes',
      finanzas: 'Ocupação e Preços',
      escuelas: 'Escolas e Competição',
    },
    noResultsTitle: 'Não existem publicações correspondentes à sua pesquisa.',
    noResultsDesc: 'Experimente outro termo ou reponha o filtro de categoria para consultar todos os guias disponíveis.',
    noResultsReset: 'Repor filtros',
    readMore: 'Ler',
    readingTimeShort: 'min',
    readingTimeFull: 'min de leitura',
    shareBtn: 'Partilhar',
    shareCopiedTitle: 'Ligação copiada',
    shareCopiedDescTemplate: 'Ligação de "{title}" copiada para a área de transferência.',
    backToList: 'Voltar a todas as publicações',
    relatedTitle: 'Artigos relacionados',
    viewAll: 'Ver todo o blog',
    prevArticleAria: 'Artigo anterior',
    nextArticleAria: 'Artigo seguinte',
    carouselAria: 'Carrossel de artigos relacionados',
    carouselDotAriaTemplate: 'Ir para a posição {idx} de {total}',
    notFound: {
      breadcrumb: 'Artigo não encontrado',
      eyebrow: 'Erro 404 · Publicação indisponível',
      title: 'Não encontrámos o artigo solicitado.',
      descBefore: 'O endereço ',
      descAfter: ' não corresponde a nenhum guia publicado atualmente.',
      viewAllBtn: 'Ver todas as publicações',
      homeBtn: 'Voltar ao Início',
    },
    ctaBanner: {
      eyebrow: 'Setmio Pro · Subscrição modular com adesão guiada',
      title: 'Leve estas práticas para a sua organização',
      subtitle:
        'Configuramos a plataforma sob domínio próprio com arranque assistido e sem comissões por campo.',
      secondaryLabel: 'Explorar demo',
    },
    posts: {
      'corp-blog-1': {
        category: 'Tecnologia e Luzes',
        title: 'Automação de campos e luzes: Como reduzir a fatura elétrica e alargar horários sem receção',
        summary:
          'Iluminar campos vazios e entregar chaves manualmente penaliza os horários de menor afluência: veja como funcionam os quadros ligados e as fechaduras por PIN temporário.',
        author: 'Equipa Técnica Setmio',
        content: `A automatização do controlo de iluminação e acessos nos campos é hoje uma das maiores alavancas de rentabilidade para clubes de padel.

O modelo tradicional com rececionista permanente para acionar interruptores manuais e entregar chaves físicas gera custos fixos elevados e desperdício elétrico quando os campos ficam acesos sem jogadores.

### 1. Controlo automático de iluminação em campo

Através do sistema ligado ao quadro elétrico de cada campo:

- **Ligação programada de cortesia:** Os projetores LED ligam automaticamente 5 minutos antes do início da reserva.
- **Desligamento retardado de segurança:** Apagam 10 minutos após o fim da partida, permitindo recolher o material sem ficar às escuras.
- **Funcionamento garantido sem internet:** O sistema guarda o horário em memória local, garantindo que a iluminação funciona mesmo em falhas temporárias de rede.

### 2. Controlo de acessos autónomo com fechaduras eletrónicas

As fechaduras eletrónicas e teclados exteriores eliminam as chaves físicas:

- **Código PIN único por reserva:** Ao confirmar a reserva no site ou na app do sócio, a Setmio gera um PIN de 4 dígitos terminado em cardinal (#).
- **Janela horária rigorosa:** O código apenas abre a porta do campo entre 10 minutos antes e 10 minutos após o turno reservado.
- **Registo de entradas em tempo real:** Cada abertura fica registada no histórico do painel Setmio Pro.

### 3. Impacto operacional no dia a dia

Automatizar luzes e fechaduras evita consumos sem partida ativa e permite abrir horários da manhã cedo ou fim de noite sem alargar turnos presenciais.`,
      },
      'corp-blog-2': {
        category: 'Gestão de Clubes',
        title: 'Marca Branca no Padel: Porque os clubes líderes apostam na sua própria App e web nativa',
        summary:
          'Quando o jogador reserva fora do seu canal, partilha montra com clubes vizinhos: o que muda ao operar com domínio próprio e app instalável sem intermediários.',
        author: 'Redação Setmio',
        content: `Durante anos, muitos centros desportivos dependeram de marketplaces agregadores para gerir reservas. Hoje os operadores profissionais confirmam que esse modelo dilui a sua marca e retira o controlo direto sobre os clientes.

### 1. O risco dos marketplaces de reservas

Quando um sócio reserva num agregador genérico, a aplicação mostra horários e promoções de clubes concorrentes na mesma cidade. O clube paga comissões recorrentes por clientes que já eram seus e perde o contacto direto.

### 2. Os benefícios da Marca Branca Setmio Pro

Com a Setmio, cada clube recebe um ecossistema tecnológico 100% personalizado:

- **Domínio próprio e ligação segura:** Exemplo: *reservas.oseuclubedepadel.pt*.
- **Paleta de cores e logótipo oficial:** Toda a experiência reflete a identidade visual do clube.
- **App instalável no telemóvel:** O ícone do clube fica no ecrã inicial do sócio sem depender de lojas externas.
- **Sem comissões por reserva:** 100% das receitas de campos, aulas e torneios entram diretamente na conta bancária do clube.

### 3. Maior retenção de sócios no seu canal

Ao reunir reservas, escola, jogos abertos e loja oficial sob a marca do clube, os seus jogadores regressam sempre ao seu portal sem desvios para terceiros.`,
      },
      'corp-blog-3': {
        category: 'Ocupação e Preços',
        title: 'Estratégias de pricing dinâmico e rentabilização de horas de vazio para maximizar a ocupação',
        summary:
          'As manhãs de dias úteis definem grande parte da margem anual de um centro: tarifas por faixa horária, carteira bonificada e jogos abertos para dinamizar a procura.',
        author: 'Equipa Produto Setmio',
        content: `O maior desafio operacional de um clube de padel não é encher os campos entre as 18:00 e as 22:00, mas sim rentabilizar as horas de menor procura de segunda a sexta de manhã e início da tarde.

### 1. Tarifas horárias automáticas (Peak vs. Off-Peak)

O motor de mapa da Setmio permite configurar tarifas diferenciadas por faixa:

- **Tarifa Vazio (Off-Peak):** Preços atrativos para trabalhadores remotos, reformados e estudantes universitários que jogam antes das 17:00.
- **Tarifa Ponta (Peak):** Tarifa normal ou premium nas faixas de procura máxima ao fim do dia e fim de semana.

### 2. Pacotes de carteira com carregamento bonificado

A carteira digital interna fideliza a tesouraria do clube:

- **Crédito extra em horas de vazio:** Configure carregamentos com saldo adicional válido apenas em horários diurnos.
- **Pagamento dividido pelos 4 jogadores:** Cada participante paga a sua parte antes de entrar em campo, eliminando acertos em dinheiro na receção.

### 3. Jogos abertos Play! para completar o mapa

Quando faltam 1 ou 2 jogadores numa reserva, o sistema notifica jogadores do mesmo nível por WhatsApp ou notificação push, preenchendo campos livres antes do início do turno.`,
      },
      'corp-blog-4': {
        category: 'Escolas e Competição',
        title: 'Gestão integrada de academias e torneios: Como eliminar a carga administrativa manual',
        summary:
          'Folhas de cálculo e grupos dispersos multiplicam os erros a cada trimestre; reunir níveis, cobranças SEPA e quadros num só fluxo poupa horas de coordenação.',
        author: 'Área de Formação Setmio',
        content: `Coordenar uma escola de padel com dezenas de turmas e organizar torneios de fim de semana torna-se rapidamente caótico quando tudo depende de folhas de cálculo e mensagens soltas no WhatsApp.

### 1. Módulo de Escola e Academias

O Setmio Pro automatiza todo o ciclo formativo:

- **Filtro por nível e idade:** Turmas equilibradas para garantir treinos consistentes em cada campo.
- **Atribuição de campos e treinadores:** Mapa visual da equipa técnica sem sobreposições de horário.
- **Remessas bancárias SEPA automáticas:** Cobrança mensal no início do mês sem gestão manual de recibos.

### 2. Módulo de Competição, Ligas e Torneios

Organizar provas e ligas na Setmio é rápido e profissional:

- **Inscrição e pagamento online por dupla:** Fecho automático ao atingir o limite de vagas.
- **Geração automática de quadros e cruzamentos:** Quadros principais, consolação e fases eliminatórias.
- **Resultados em direto:** Os participantes consultam horários de jogo e classificações diretamente no telemóvel.`,
      },
    },
  },
  legal: {
    pageTitle: 'Informação Legal e Proteção de Dados — Setmio',
    breadcrumbCurrent: 'Informação Legal',
    backLabel: 'Voltar ao início',
    eyebrow: 'Transparência e Conformidade',
    title: 'Informação Legal e Proteção de Dados',
    entityAddressCorp: 'Espanha · União Europeia',
    tabAria: 'Secções legais',
    tabs: {
      all: 'Documento completo',
      notice: 'Aviso legal',
      privacy: 'Privacidade e RGPD',
      cookies: 'Política de Cookies',
      terms: 'Condições de serviço',
    },
    notice: {
      heading: '1. Aviso Legal e Identificação',
      p1Before:
        'Em cumprimento da legislação europeia e do artigo 10 da Lei 34/2002 (LSSI-CE), informa-se que este portal é operado por ',
      p1Mid: ', com âmbito na ',
      p1Email: ' e email de contacto ',
      p2Before: 'A infraestrutura tecnológica de marca branca é fornecida na cloud por ',
      p2After: ' com isolamento rigoroso de dados por organização.',
      marianoIntro: 'Dados de identificação completos da entidade titular (pendentes de inserção definitiva):',
      labelHolder: 'Titular / Denominação social:',
      labelAddress: 'Morada sede:',
      labelTaxId: 'NIF / NIPC:',
      labelRegistry: 'Dados de registo:',
    },
    privacy: {
      heading: '2. Privacidade e Proteção de Dados (RGPD)',
      p1: 'Nos termos do Regulamento (UE) 2016/679 (RGPD), os dados pessoais fornecidos através de formulários ou reservas são tratados exclusivamente para prestar os serviços solicitados e responder a pedidos técnicos ou comerciais.',
      p2Before:
        'Os registos são alojados em infraestrutura situada na União Europeia com encriptação em trânsito e em repouso. Pode exercer os seus direitos de acesso, retificação ou apagamento escrevendo para ',
    },
    cookies: {
      heading: '3. Política de Cookies',
      intro:
        'Os cookies e tecnologias equivalentes de armazenamento no navegador são pequenos ficheiros que permitem à plataforma recordar informação técnica necessária para oferecer uma navegação segura e coerente.',
      items: [
        {
          title: 'Cookies técnicos e de sessão:',
          desc: 'estritamente necessários para gerir a autenticação segura, a proteção de formulários e a continuidade da navegação.',
        },
        {
          title: 'Cookies e armazenamento de preferências:',
          desc: 'guardam opções escolhidas explicitamente pelo utilizador, como o modo claro/escuro, o idioma ou os filtros de visualização.',
        },
        {
          title: 'Medição e analítica:',
          desc: 'quando aplicável, permitem analisar de forma agregada o desempenho das páginas para detetar erros e melhorar a usabilidade sem criar perfis publicitários invasivos.',
        },
      ],
      outroBefore:
        'Pode permitir, bloquear ou eliminar cookies através das definições de privacidade do seu navegador (Chrome, Safari, Firefox ou Edge). Para qualquer questão sobre esta política, escreva para ',
      configureBtn: 'Configurar preferências de cookies',
    },
    terms: {
      heading: '4. Condições de Serviço e Utilização',
      corpItems: [
        'As subscrições Setmio Pro são contratadas sem comissões sobre reservas e com implementação guiada pela nossa equipa.',
        'Cada cliente mantém em todos os momentos a titularidade integral da sua base de sócios, dados contabilísticos e domínio corporativo.',
        'Os gateways bancários ligados liquidam diretamente na conta designada por cada organização titular.',
      ],
    },
  },
  login: {
    loginPageTitle: 'Acesso utilizadores — Setmio',
    forgotPageTitle: 'Recuperar palavra-passe — Setmio',
    backHome: 'Voltar ao Início',
    loginTitle: 'Acesso Utilizadores Setmio',
    loginSub: 'Aceda às suas reservas, jogos abertos, torneios e painel de gestão',
    forgotTitle: 'Recuperar palavra-passe',
    forgotSub: 'Introduza o email da sua conta e enviaremos uma ligação para redefinir o acesso.',
    googleBtn: 'Continuar com Google · Brevemente',
    googleToastTitle: 'Google',
    googleToastDesc: 'O início de sessão com Google estará disponível em breve',
    emailLabel: 'Email',
    emailPlaceholder: 'o-seu-email@exemplo.com',
    passwordLabel: 'Palavra-passe',
    showPasswordAria: 'Mostrar palavra-passe',
    hidePasswordAria: 'Ocultar palavra-passe',
    rememberMe: 'Lembrar-me',
    forgotLink: 'Esqueceu-se da palavra-passe?',
    submitLogin: 'Entrar na Minha Conta',
    submittingLogin: 'A iniciar sessão...',
    invalidCredsFallback: 'Erro de autenticação. Verifique as suas credenciais.',
    noAccount: 'Ainda não tem conta?',
    registerLink: 'Solicitar adesão',
    recoveryLabel: 'Email da sua conta',
    recoverySubmit: 'Enviar ligação de recuperação',
    recoverySentTitle: 'Instruções enviadas',
    recoverySentBefore: 'Se existir uma conta associada a ',
    recoverySentAfter: ', receberá um email com a ligação para redefinir a palavra-passe.',
    recoveryToastTitle: 'Pedido enviado',
    recoveryToastDesc: 'Se existir uma conta associada a esse email, receberá as instruções para redefinir a palavra-passe.',
    backToAccess: 'Voltar ao Acesso',
  },
  register: {
    pageTitleTemplate: 'Registo · Passo {step} de 4 — Setmio',
    stepCounterTemplate: 'Passo {step} de 4',
    backHome: 'Voltar ao Início',
    googleBtn: 'Continuar com Google · Brevemente',
    googleToastTitle: 'Google',
    googleToastDesc: 'O início de sessão com Google estará disponível em breve',
    urlPlanRefLabel: 'Referência consultada:',
    planNames: { essential: 'Esencial', pro: 'Pro 360', club: 'Club & Academia' },
    ecosystemLabel: 'Escolha o seu ecossistema',
    ecosystemAria: 'Selecionar ecossistema',
    proTitle: 'Setmio Pro',
    proDesc: 'Organizações e profissionais',
    playerTitle: 'Setmio Player',
    playerDesc: 'Jogadores e sócios',
    profileSelectLabel: 'Tipo de entidade ou perfil profissional *',
    profileSelectPlaceholder: 'Selecione o seu perfil...',
    profileHelperText: 'Selecione o perfil que melhor representa o seu clube, escola ou atividade para adaptar o formulário.',
    playerCardTitle: 'Conta Pessoal Setmio Player',
    playerCardDesc:
      'Reserve campos, consulte as suas estatísticas, analise duplas e aceda diretamente aos seus clubes num único espaço pessoal.',
    playerSummaryLabel: 'Setmio Player · Jogador e Sócio',
    proUnselectedSummaryLabel: 'Setmio Pro · Perfil por selecionar',
    profileBarPrefix: 'Perfil:',
    changeBtn: 'Alterar',
    nameLabel: 'Nome completo *',
    namePlaceholder: 'Ex. Nome completo',
    emailLabel: 'Email *',
    emailPlaceholder: 'o-seu-email@exemplo.com',
    phoneLabel: 'Telefone de contacto *',
    phonePlaceholder: '+351 910 123 456',
    passwordLabel: 'Palavra-passe *',
    passwordPlaceholder: 'Mínimo 6 caracteres',
    showPasswordAria: 'Mostrar palavra-passe',
    hidePasswordAria: 'Ocultar palavra-passe',
    passStrength: {
      empty: 'Mínimo 6 caracteres',
      short: 'Muito curta (mínimo 6 caracteres)',
      strong: 'Segurança forte',
      medium: 'Segurança média',
    },
    headings: {
      1: { title: 'Escolha o seu perfil na Setmio', subtitle: 'Indique se gere uma entidade desportiva ou se procura o seu espaço de jogador.' },
      2: { title: 'Crie a sua conta de acesso', subtitle: 'Introduza os dados do titular para ativar o seu ambiente.' },
      3: { title: 'Configure o seu perfil operacional', subtitle: 'Ajuste os detalhes iniciais segundo a sua atividade em campo.' },
      4: { title: 'Confirme e ative o seu ambiente', subtitle: 'Reveja os dados do pedido antes de concluir o registo.' },
    },
    step3: {
      academyNameLabel: 'Nome da Academia ou Escola *',
      councilNameLabel: 'Município ou Entidade Desportiva *',
      clubNameLabel: 'Nome do Clube ou Centro Desportivo *',
      clubNamePlaceholder: 'Ex. Padel Club Lisboa',
      courtsLabel: 'Número de campos',
      courtOptionSingleTemplate: '{n} campos',
      courtOptionPlus: '12+ campos',
      cityLabel: 'Cidade *',
      cityPlaceholder: 'Ex. Porto',
      domoticaTitle: 'Automatização de luzes e acessos',
      domoticaDesc: 'Ligar acendimento de focos LED e fechaduras com código PIN temporário.',
      teamNameLabel: 'Nome da Equipa *',
      federationNameLabel: 'Nome da Federação *',
      organizerNameLabel: 'Nome do Circuito ou Torneio *',
      entityPlaceholder: 'Ex. Circuito Regional',
      categoryLabel: 'Categoria',
      scopeLabel: 'Alcance',
      cityScopeLabel: 'Cidade / Âmbito *',
      cityScopePlaceholder: 'Ex. Lisboa',
      coachModeLabel: 'Modalidade de trabalho',
      coachModes: ['Independente / Recibos Verdes', 'Em Quadro de Clube Desportivo', 'Diretor de Academia de Padel'],
      coachCertLabel: 'Certificação oficial',
      coachCerts: ['Treinador Grau I / II', 'Treinador Nacional', 'Licenciado em Ciências do Desporto'],
      coachExpLabel: 'Experiência',
      coachExps: ['1 - 3 anos', '3 - 6 anos', 'Mais de 6 anos'],
      proCircuitLabel: 'Circuito principal',
      proCircuits: ['Premier Padel / FIP', 'FIP Tour / A1 Padel', 'Circuito Nacional Absoluto'],
      proRankingLabel: 'Categoria / Ranking',
      playerLevelLabel: 'Nível de jogo estimado',
      levelLabels: {
        beginner: 'Iniciação (1.0 - 2.0)',
        intermediateLow: 'Intermédio Baixo (2.5 - 3.0)',
        intermediateHigh: 'Intermédio Avançado (3.5 - 4.0)',
        competition: 'Competição (4.5 - 5.0)',
        pro: 'Alta Competição / Pro (5.5+)',
      },
      handLabel: 'Mão dominante',
      handRight: 'Destro',
      handLeft: 'Canhoto',
      positionLabel: 'Posição',
      posDrive: 'Direita',
      posReves: 'Esquerda',
      posBoth: 'Ambas',
    },
    step4: {
      summaryTitle: 'Resumo do registo',
      pendingValue: 'Pendente',
      profileLabel: 'Perfil:',
      nameLabel: 'Nome:',
      emailLabel: 'Email:',
      phoneLabel: 'Telefone:',
      entityLabel: 'Entidade:',
      cityLabel: 'Cidade:',
      whatsappOptIn: 'Receber confirmações de reservas e avisos operacionais por WhatsApp.',
      acceptPre: 'Aceito as ',
      termsLink: 'Condições de Serviço',
      acceptMid: ' e a ',
      privacyLink: 'Política de Privacidade',
      acceptPost: ' da Setmio.',
    },
    backBtn: 'Voltar',
    continueBtn: 'Continuar',
    submitBtn: 'Confirmar e ativar conta',
    submittingBtn: 'A ativar conta...',
    alreadyAccount: 'Já tem uma conta?',
    accessBtn: 'Aceder',
    warnings: {
      selectProfileTitle: 'Selecione o seu perfil',
      selectProfileDesc: 'Escolha o perfil Setmio Pro na lista para continuar.',
      fillFieldsTitle: 'Campos obrigatórios por preencher',
      fillFieldsDesc: 'Introduza nome, um email válido, um telefone válido e uma palavra-passe com pelo menos 6 caracteres.',
      entityFieldsTitle: 'Faltam dados do perfil',
      entityFieldsDesc: 'Indique o nome e a cidade ou âmbito da sua entidade para continuar.',
      termsTitle: 'Condições pendentes',
      termsDesc: 'Aceite os termos de serviço e a Política de Privacidade para continuar.',
      authErrorTitle: 'Erro de Autenticação',
      authErrorFallback: 'Falha no registo.',
    },
    success: {
      supabaseTitle: 'Registo concluído',
      supabaseDesc: 'Conta criada com sucesso. Perfil associado.',
      playerTitle: 'Perfil Setmio Player Criado',
      playerDescTemplate: 'Bem-vindo {name}. Ficha desportiva ativada.',
      coachTitle: 'Perfil Setmio Pro Ativado',
      coachDescTemplate: 'Bem-vindo {name}. Ambiente {target} preparado.',
      adminTitle: 'Ambiente Setmio Pro Ativado',
      adminDescTemplate: 'Bem-vindo ao Setmio Pro. Ativou {target}.',
    },
    proProfiles: [
      { id: 'club', title: 'Clubes', desc: 'Campos, reservas, POS, domótica e marca branca.' },
      { id: 'academy', title: 'Escolas', desc: 'Turmas, matrículas, treinadores e avaliações.' },
      { id: 'coach', title: 'Treinadores', desc: 'Agenda particular, alunos, pacotes e recebimentos.' },
      { id: 'council', title: 'Administrações Públicas', desc: 'Instalação municipal, taxas e residentes.' },
      { id: 'federation', title: 'Federações', desc: 'Licenças oficiais, circuitos, atas e rankings.' },
      { id: 'team', title: 'Equipas', desc: 'Plantéis, convocatórias, atas e alinhamentos.' },
      { id: 'pro_player', title: 'Jogador Profissional', desc: 'Circuito, patrocinadores, clínicas e marca própria.' },
      { id: 'organizer', title: 'Organizador de eventos', desc: 'Torneios, inscrições, quadros e circuitos.' },
    ],
  },
};
