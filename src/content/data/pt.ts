import { ContentData } from '../types.ts';

export const ptData: ContentData = {
  profile: {
    name: 'Daniel Santos da Silva',
    shortName: 'Daniel Santos',
    initials: 'DS',
    currentRole: 'Técnico de Suporte de TI (N1)',
    targetRole: 'Analista de Sistemas / Infraestrutura',
    headline: 'Infraestrutura & Suporte Técnico • Sistemas e Automação',
    shortSummary: 'Profissional de TI com experiência prática em suporte técnico, infraestrutura, redes e sistemas, atuando na resolução de problemas e sustentação de ambientes tecnológicos. Também desenvolvo soluções, automações e sistemas próprios para transformar problemas operacionais em processos mais eficientes.',
    fullBio: [
      'Sou profissional de Tecnologia da Informação com experiência prática em suporte técnico, infraestrutura, redes e sistemas. Atuo diretamente na sustentação de ambientes tecnológicos — resolvendo problemas de conectividade, servidores, Active Directory, monitoramento e ativos de rede no dia a dia. Paralelamente, desenvolvo sistemas, automações e produtos próprios, usando esse contato direto com a operação para identificar problemas reais e construir soluções completas para eles — da regra de negócio à interface. A automação é o elo natural entre essas duas frentes: boa parte do que automatizo nasce de gargalos que eu mesmo vejo na rotina de suporte e infraestrutura. Tenho também interesse crescente em Inteligência Artificial aplicada a sistemas e processos — um diferencial em construção, não o centro da minha atuação. O Operis, sistema que desenvolvo para gestão de processos operacionais, é o exemplo mais direto dessa combinação: nasce da minha vivência em suporte e infraestrutura e se materializa como sistema completo, da regra de negócio à interface.',
      'Minha rotina abrange desde o gerenciamento de chamados de alta prioridade via GLPI, administração de contas e políticas via Active Directory, até a manutenção de redes com pfSense e MikroTik, além de monitoramento contínuo de disponibilidade de serviços com Zabbix.'
    ],
    location: 'Belo Horizonte, MG • Brasil',
    email: '',
    linkedin: 'https://linkedin.com/in/santossilvadaniel',
    linkedinDisplay: 'linkedin.com/in/santossilvadaniel',
    github: 'https://github.com/dan579',
    githubDisplay: 'github.com/dan579',
    availability: 'Disponível para novas oportunidades em Suporte, Infraestrutura e Sistemas',
    workFocus: {
      infraLabel: 'Infraestrutura & Redes',
      systemsLabel: 'Sistemas & Desenvolvimento',
      description: 'Atuação integrada que combina a sustentação operacional de infraestrutura corporativa, servidores Windows/Linux, virtualização e redes com o desenvolvimento de software moderno (React, TypeScript, SQL). A experiência prática na ponta com suporte e incidentes enriquece diretamente a arquitetura de sistemas com visão de confiabilidade, segurança e usabilidade real.',
      note: 'Foco técnico estruturado por sinergia de competências reais — sem métricas arbitrárias de proficiência.',
      infraFocusAreas: ['Active Directory & Políticas', 'Servidores Windows & Linux', 'Virtualização (Proxmox VE)', 'Redes, pfSense & MikroTik', 'Monitoramento com Zabbix'],
      systemsFocusAreas: ['Frontend com React & TypeScript', 'Modelagem Relacional SQL', 'Automação de Processos', 'APIs & Arquitetura Web', 'Gestão de Ativos & Chamados'],
    },
    education: [
      {
        id: 'edu-1',
        institution: 'Faculdade Estácio',
        degree: 'Tecnólogo',
        field: 'Análise e Desenvolvimento de Sistemas',
        period: '2023 — 2025',
        status: 'Concluído',
        description: 'Formação em desenvolvimento de sistemas, bancos de dados, redes e engenharia de software.',
        highlights: [
          'Desenvolvimento de projetos práticos de automação e sistemas web',
          'Estudo de redes TCP/IP, bancos de dados relacionais e segurança da informação'
        ]
      }
    ],
    certifications: [
      {
        id: 'cert-1',
        name: 'Administração de Redes e Serviços Windows Server',
        issuer: 'Formação Prática em Infraestrutura',
        year: '2023'
      },
      {
        id: 'cert-2',
        name: 'Fundamentos de Virtualização com Proxmox VE',
        issuer: 'Especialização Open Source',
        year: '2024'
      },
      {
        id: 'cert-3',
        name: 'Desenvolvimento Web Fullstack Moderno (TypeScript/React)',
        issuer: 'Certificação Técnica',
        year: '2024'
      }
    ]
  },

  experiences: [
    {
      id: 'exp-unifenas',
      role: 'Técnico de Suporte de TI (N1)',
      company: 'UNIFENAS (Universidade José do Rosário Vellano)',
      location: 'Belo Horizonte, MG',
      period: '2023 — Presente',
      current: true,
      type: 'Presencial • Instituição Acadêmica / Universitária',
      summary: 'Responsável pela sustentação operacional de TI do campus, prestando atendimento técnico a docentes, alunos e setores administrativos, com foco na disponibilidade de laboratórios, salas de aula e infraestrutura corporativa.',
      responsibilities: [
        'Atendimento e triagem de chamados N1/N2 via GLPI com cumprimento rigoroso de SLAs acordados com a instituição.',
        'Gerenciamento de identidades corporativas no Active Directory (criação de usuários, grupos de segurança, permissões em pastas de rede e aplicação de GPOs).',
        'Configuração e suporte a estações de trabalho Windows 10/11 e distribuições Linux em mais de 15 laboratórios didáticos e departamentos.',
        'Suporte a ativos de rede (switches gerenciáveis, roteadores MikroTik e pontos de acesso UniFi), identificando falhas de conectividade e lentidão.',
        'Monitoramento contínuo de servidores e links de internet através do Zabbix, atuando proativamente em alertas de indisponibilidade.',
        'Administração de contas institucionais no Google Workspace for Education (provisionamento de e-mails, grupos e acessos pedagógicos).'
      ],
      technologies: [
        'Active Directory',
        'Windows Server',
        'Proxmox VE',
        'GLPI',
        'Zabbix',
        'pfSense',
        'MikroTik',
        'UniFi',
        'Google Workspace',
        'Powershell'
      ],
      keyAchievements: [
        'Redução do tempo médio de resolução de chamados em 30% através da padronização de imagens de sistema e scripts de automação.',
        'Participação ativa no mapeamento dos ativos de hardware para auditoria de inventário com GLPI e OCS Inventory.'
      ]
    }
  ],

  infrastructureAreas: [
    {
      id: 'infra-servers',
      areaName: 'Servidores & Virtualização',
      iconName: 'Server',
      description: 'Arquitetura e manutenção de servidores locais e nós de virtualização para garantia de alta disponibilidade e isolamento de serviços.',
      items: [
        {
          id: 'item-proxmox',
          technology: 'Proxmox VE',
          purpose: 'Virtualização de servidores e isolamento de serviços em ambientes de laboratório e homologação.',
          appliedContext: 'Criação e manutenção de Máquinas Virtuais (KVM) e containers LXC, gerenciamento de snapshots, alocação dinâmica de recursos (CPU/RAM/Storage) e rotinas de backup de imagens completas.',
          tags: ['Virtualização', 'KVM', 'LXC', 'Storage Pools']
        },
        {
          id: 'item-ad-winserver',
          technology: 'Active Directory & Windows Server',
          purpose: 'Gerenciamento centralizado de identidades corporativas, autenticação e políticas de segurança.',
          appliedContext: 'Administração de floresta e domínio, criação e replicação de GPOs (Group Policy Objects) para padronização de desktops, controle de acesso baseado em grupos (RBAC) e servidor de arquivos (NTFS permissions).',
          tags: ['Identity', 'GPO', 'DNS Server', 'DHCP Server', 'File Server']
        },
        {
          id: 'item-hyperv',
          technology: 'Hyper-V',
          purpose: 'Execução de cargas legadas e servidores secundários de domínio.',
          appliedContext: 'Provisionamento de instâncias virtuais Windows Server com switches virtuais isolados e alocação de discos VHDX.',
          tags: ['Hypervisor', 'Windows Server']
        }
      ]
    },
    {
      id: 'infra-networking',
      areaName: 'Redes & Conectividade',
      iconName: 'Network',
      description: 'Segmentação de tráfego, controle de borda, balanceamento de links e cobertura wireless para centenas de dispositivos simultâneos.',
      items: [
        {
          id: 'item-pfsense',
          technology: 'pfSense',
          purpose: 'Firewall de borda, controle de regras de entrada/saída, NAT e VPN para acesso remoto seguro.',
          appliedContext: 'Criação de regras de firewall por interface, limitação de banda, balanceamento de links redundantes (Multi-WAN failover) e túneis OpenVPN.',
          tags: ['Firewall', 'Failover Multi-WAN', 'NAT', 'OpenVPN']
        },
        {
          id: 'item-mikrotik',
          technology: 'MikroTik RouterOS',
          purpose: 'Roteamento avançado, controle de filas (Queues) e marcação de pacotes.',
          appliedContext: 'Configuração de VLANs (802.1Q) para segregar tráfego acadêmico, administrativo e visitantes; configuração de DHCP pools e rotas estáticas.',
          tags: ['VLANs', 'Queues QoS', 'RouterOS', 'Routing']
        },
        {
          id: 'item-unifi',
          technology: 'UniFi Network Controller',
          purpose: 'Gestão unificada de Access Points corporativos e experiência de rede sem fio de alta densidade.',
          appliedContext: 'Mapeamento de canais de RF para evitar interferência, configuração de SSIDs distintos com isolamento de clientes (Guest Isolation) e controle de roaming.',
          tags: ['Wi-Fi 6', 'Guest Portal', 'SSID Management', 'RF Tuning']
        }
      ]
    },
    {
      id: 'infra-monitoring',
      areaName: 'Monitoramento & Gestão de Incidentes',
      iconName: 'Activity',
      description: 'Observabilidade da infraestrutura, prevenção de incidentes e controle do ciclo de vida de chamados.',
      items: [
        {
          id: 'item-zabbix',
          technology: 'Zabbix',
          purpose: 'Acompanhamento de disponibilidade e identificação precoce de indisponibilidades em tempo real.',
          appliedContext: 'Instalação de agentes Zabbix em servidores críticos, monitoramento via SNMP em switches de borda, criação de triggers de alerta para esgotamento de disco, pico de CPU e perda de pacotes em links principais.',
          tags: ['SNMP', 'Agentes Zabbix', 'Alertas Proativos', 'Dashboard']
        },
        {
          id: 'item-glpi',
          technology: 'GLPI (ITSM)',
          purpose: 'Gestão de chamados (Helpdesk), inventário automatizado de ativos e conformidade com SLA.',
          appliedContext: 'Operação diária de abertura, atribuição, escalonamento e encerramento de tickets, documentação de bases de conhecimento e rastreamento de hardware.',
          tags: ['ITIL/ITSM', 'SLA', 'Gestão de Ativos', 'Base de Conhecimento']
        }
      ]
    },
    {
      id: 'infra-workplace',
      areaName: 'Ambiente Corporativo & Serviços em Nuvem',
      iconName: 'ShieldCheck',
      description: 'Provisionamento de ferramentas colaborativas e políticas de proteção de dados corporativos.',
      items: [
        {
          id: 'item-google-workspace',
          technology: 'Google Workspace for Education',
          purpose: 'Administração de e-mails, grupos departamentais e controle de segurança de contas.',
          appliedContext: 'Criação em lote de contas acadêmicas, redefinição segura de credenciais com 2FA, gestão de permissões do Google Drive e configuração de políticas de auditoria.',
          tags: ['SaaS Admin', '2FA', 'Provisionamento de Contas']
        },
        {
          id: 'item-backup',
          technology: 'Rotinas de Backup & Recuperação',
          purpose: 'Garantia de integridade de dados e minimização do RPO/RTO em caso de desastres.',
          appliedContext: 'Execução de backups periódicos de servidores de arquivos em storage NAS externo e snapshots programados no Proxmox com validação de restauração.',
          tags: ['Disaster Recovery', 'Snapshots', 'NAS Storage']
        }
      ]
    }
  ],

  skillCategories: [
    {
      id: 'skill-cat-infra',
      title: 'Infraestrutura & Redes',
      description: 'Competências práticas aplicadas no gerenciamento de redes, servidores e segurança.',
      skills: [
        {
          name: 'Active Directory / GPO',
          appliedContext: 'Implementação de regras de grupo para padronização de segurança em +300 computadores.',
          category: 'infra'
        },
        {
          name: 'pfSense & MikroTik',
          appliedContext: 'Segmentação por VLANs e roteamento com regras de firewall restritivas.',
          category: 'infra'
        },
        {
          name: 'Proxmox VE & Hyper-V',
          appliedContext: 'Hospedagem de serviços internos em VMs e containers com isolamento de rede.',
          category: 'infra'
        },
        {
          name: 'Zabbix & SNMP',
          appliedContext: 'Criação de dashboards e alertas sonoros/Telegram para incidentes de infra.',
          category: 'infra'
        }
      ]
    },
    {
      id: 'skill-cat-dev',
      title: 'Engenharia de Software & Banco de Dados',
      description: 'Habilidades em desenvolvimento de aplicações web, lógica de negócio e persistência estruturada.',
      skills: [
        {
          name: 'TypeScript & JavaScript',
          appliedContext: 'Tipagem estrita em frontends e backends para evitar erros em tempo de execução.',
          category: 'systems'
        },
        {
          name: 'React & React Router',
          appliedContext: 'Construção de SPAs dinâmicas com arquitetura desacoplada e componentização limpa.',
          category: 'systems'
        },
        {
          name: 'SQL & Modelagem Relacional',
          appliedContext: 'Criação de schemas, foreign keys, índices e políticas de Row-Level Security (RLS).',
          category: 'systems'
        },
        {
          name: 'Flutter & Dart',
          appliedContext: 'Prototipação e desenvolvimento de interfaces móveis multiplataforma.',
          category: 'systems'
        }
      ]
    },
    {
      id: 'skill-cat-tools',
      title: 'Ferramentas, Protocolos & Metodologias',
      description: 'Padrões de trabalho, controle de versão e processos de suporte.',
      skills: [
        {
          name: 'Git & GitHub',
          appliedContext: 'Versionamento com branching organizado, commits semânticos e code reviews.',
          category: 'tools'
        },
        {
          name: 'PowerShell & Bash',
          appliedContext: 'Scripts para automação de tarefas repetitivas de suporte e coleta de logs.',
          category: 'tools'
        },
        {
          name: 'GLPI / Práticas ITIL',
          appliedContext: 'Gestão de ciclo de vida de incidentes, requisições de serviço e problemas recorrentes.',
          category: 'methods'
        }
      ]
    }
  ],

  projects: [
    {
      slug: 'organiza',
      title: 'Organiza',
      subtitle: 'Organização Pessoal com Kanban',
      shortSummary: 'Aplicação web de organização pessoal com quadro Kanban (A fazer, Em andamento, Em revisão, Concluído), tarefas com prioridade, prazos, checklists, comentários, tags, filtros, histórico e notificações. Projeto open source de portfólio, publicado para demonstração.',
      category: 'Produto Web / Portfólio Open Source',
      status: 'in-development',
      statusLabel: 'Em Desenvolvimento • Demonstração Pública',
      featured: true,
      badge: 'Demonstração Navegável',
      problem: 'Organizar tarefas pessoais com contexto suficiente (prioridade, prazo, checklist e histórico) sem a complexidade de ferramentas corporativas.',
      solution: 'Quadro Kanban com cartões completos de tarefa, filtros e notificações, publicado como demonstração aberta para qualquer pessoa testar.',
      architecture: {
        overview: 'Aplicação web com banco de dados no Supabase (PostgreSQL), seguindo o mesmo pipeline dos demais projetos: prototipação no AI Studio, versionamento no GitHub e publicação web.',
        highlights: [
          'Quadro Kanban com quatro colunas de fluxo',
          'Tarefas com prioridade, prazos, checklists, comentários e tags',
          'Histórico de alterações e notificações'
        ],
        diagramDescription: ''
      },
      features: [
        'Gestão de tarefas em Kanban',
        'Filtros e busca por tags',
        'Checklists e comentários por tarefa'
      ],
      technologies: [
        { name: 'React', role: 'Interface da aplicação' },
        { name: 'TypeScript', role: 'Tipagem e lógica de domínio' },
        { name: 'Supabase / PostgreSQL', role: 'Banco de dados' },
        { name: 'Tailwind CSS', role: 'Design system e responsividade' }
      ],
      danielRole: {
        title: 'Idealizador e Desenvolvedor',
        contributions: [
          'Concepção do produto e desenvolvimento completo da aplicação',
          'Publicação da demonstração pública'
        ]
      },
      gallery: [],
      links: [
        { label: 'Demonstração pública', url: 'https://organiza-1721.ai.studio', type: 'demo' }
      ]
    },
    {
      slug: 'biblioteca-unifenas',
      title: 'Biblioteca UNIFENAS — Envio para Impressão',
      subtitle: 'Sistema de Envio de Arquivos para Impressão',
      shortSummary: 'Sistema institucional em produção, em uso real pela biblioteca, para envio de arquivos para impressão por alunos e gerenciamento dos pedidos pela equipe.',
      category: 'Sistemas Corporativos / Solução Interna',
      status: 'completed',
      statusLabel: 'Em Produção • Uso Real',
      featured: true,
      badge: 'Em Produção',
      problem: 'O envio de arquivos para impressão dependia de processos manuais, sem fila organizada nem acompanhamento dos pedidos.',
      solution: 'Aplicação web onde alunos enviam arquivos para impressão e a equipe da biblioteca gerencia os pedidos em um painel próprio.',
      architecture: {
        overview: 'Pipeline completo: prototipação no AI Studio, versionamento no GitHub, publicação na Vercel e banco de dados no Supabase (PostgreSQL).',
        highlights: [
          'Envio de arquivos para impressão por alunos',
          'Gerenciamento de pedidos pela equipe da biblioteca'
        ],
        diagramDescription: ''
      },
      features: [
        'Solicitação de impressão online',
        'Painel de gerenciamento de pedidos'
      ],
      technologies: [
        { name: 'React', role: 'Interface da aplicação' },
        { name: 'TypeScript', role: 'Tipagem e lógica de domínio' },
        { name: 'Supabase / PostgreSQL', role: 'Banco de dados' },
        { name: 'Vercel', role: 'Publicação da aplicação' }
      ],
      danielRole: {
        title: 'Desenvolvedor',
        contributions: [
          'Desenvolvimento completo do sistema, do protótipo à publicação',
          'Sistema em uso real pela biblioteca, com aprimoramentos planejados'
        ]
      },
      gallery: [],
      links: [
        
      ]
    },
    {
      slug: 'techreports',
      title: 'TechReports',
      subtitle: 'Registros Técnicos e Relatórios de TI',
      shortSummary: 'Plataforma de registros técnicos com organização da infraestrutura por unidades e geração de relatórios, desenvolvida para a operação de TI da UNIFENAS.',
      category: 'Sistemas Corporativos / Solução Interna',
      status: 'in-development',
      statusLabel: 'Em Desenvolvimento Ativo • Uso Interno',
      featured: true,
      badge: 'Foco Atual',
      problem: 'Registros técnicos e informações de infraestrutura espalhados, dificultando relatórios consistentes por unidade.',
      solution: 'Plataforma centralizada de registros técnicos, organizada por unidades, com geração de relatórios para a operação de TI.',
      architecture: {
        overview: 'Pipeline completo: prototipação no AI Studio, versionamento no GitHub, publicação na Vercel e banco de dados no Supabase (PostgreSQL), com autenticação e regras de acesso.',
        highlights: [
          'Organização da infraestrutura por unidades',
          'Geração de relatórios técnicos',
          'Autenticação e regras de acesso no Supabase'
        ],
        diagramDescription: ''
      },
      features: [
        'Registros técnicos centralizados',
        'Relatórios por unidade'
      ],
      technologies: [
        { name: 'React', role: 'Interface da aplicação' },
        { name: 'TypeScript', role: 'Tipagem e lógica de domínio' },
        { name: 'Supabase / PostgreSQL', role: 'Banco de dados, autenticação e regras de acesso' },
        { name: 'Vercel', role: 'Publicação da aplicação' }
      ],
      danielRole: {
        title: 'Desenvolvedor',
        contributions: [
          'Desenvolvimento ativo do sistema, do protótipo à publicação'
        ]
      },
      gallery: [],
      links: [
        
      ]
    },
    {
      slug: 'hub-ti-jaragua',
      title: 'Hub TI Jaraguá',
      subtitle: 'Automação de Infraestrutura e Monitoramento de Rede',
      shortSummary: 'Sistema de inventário, monitoramento e automação de rede do campus, com agente próprio e integração de IA aplicada para análise de inconsistências.',
      category: 'Automação / Infraestrutura & IA Aplicada',
      status: 'in-development',
      statusLabel: 'Em Evolução • Uso Interno',
      featured: true,
      badge: 'Automação + IA',
      problem: 'Inventário e monitoramento de rede manuais, com inconsistências difíceis de detectar na operação diária.',
      solution: 'Agente em Node.js/TypeScript no Linux integrado à API do Zabbix, com alterações controladas de DHCP (validação e backup) e análise de inconsistências com a API do Google Gemini, sem decisões autônomas.',
      architecture: {
        overview: 'Agente local em Debian, integração via JSON-RPC com o Zabbix e camada de análise com IA aplicada; sistema migrado para a nuvem.',
        highlights: [
          'Integração com a API JSON-RPC do Zabbix',
          'Alterações de DHCP controladas, com validação e backup',
          'Análise de inconsistências com Google Gemini, sem decisões autônomas'
        ],
        diagramDescription: ''
      },
      features: [
        'Inventário e monitoramento de rede',
        'Automação de tarefas de infraestrutura'
      ],
      technologies: [
        { name: 'Node.js / TypeScript', role: 'Agente de automação' },
        { name: 'Linux / Debian', role: 'Execução do agente' },
        { name: 'Zabbix API', role: 'Monitoramento via JSON-RPC' },
        { name: 'Google Gemini API', role: 'Análise de inconsistências' }
      ],
      danielRole: {
        title: 'Idealizador e Desenvolvedor',
        contributions: [
          'Desenvolvimento do agente e das integrações',
          'Migração do sistema para a nuvem'
        ]
      },
      gallery: [],
      links: [
        
      ]
    },
    {
      slug: 'operis',
      title: 'Operis',
      subtitle: 'SaaS Corporativo Multi-tenant para Gestão Operacional e Atendimento',
      shortSummary: 'Plataforma SaaS multi-inquilino construída com arquitetura de segurança por Row-Level Security (RLS), mecanismos dinâmicos de cálculo de SLA e fluxo de homologação rigorosamente documentado.',
      category: 'SaaS / Arquitetura de Sistemas',
      status: 'in-development',
      statusLabel: 'Em Desenvolvimento Ativo',
      featured: true,
      badge: 'Case Principal',
      problem: 'Empresas de serviços enfrentam gargalos no cumprimento de prazos contratuais de atendimento (SLA) devido à falta de isolamento seguro de dados entre múltiplos clientes e ausência de regras dinâmicas de escalonamento automático de tickets operacionais.',
      solution: 'O Operis foi projetado como um software como serviço (SaaS) multi-tenant de ponta a ponta. Cada tenant possui isolamento garantido no nível do banco de dados, painel customizável com contadores em tempo real de SLA, esteiras de homologação e auditoria granular de ações.',
      architecture: {
        overview: 'Arquitetura modular em camadas, priorizando segurança de dados com RLS nativo no PostgreSQL/Supabase, frontend reativo em React + TypeScript com gerenciamento de estado previsível, e funções de backend para processamento de eventos de SLA.',
        highlights: [
          'Row-Level Security (RLS) estrito: políticas de banco que impedem vazamento de dados entre empresas (tenants).',
          'Motor de SLA determinístico: cálculo de tempo útil (business hours) e contagem regressiva com alerta visual de violação iminente.',
          'Matriz de Permissões RBAC (Admin, Gestor, Agente, Cliente) validada em todas as mutações.',
          'Pipeline de Homologação documentado com casos de teste funcionais e validação de regressão.'
        ],
        diagramDescription: 'Frontend React (SPA) → API Gateway & Auth JWT → Camada de Políticas RLS no PostgreSQL → Storage e Notificações'
      },
      features: [
        'Isolamento multi-tenant completo com chaves de inquilino indexadas.',
        'Mecanismo de SLA com regras de calendário útil e tolerância a pausas justificadas.',
        'Dashboard analítico com métricas de tempo médio de atendimento e status dos chamados.',
        'Trilha de auditoria (audit logs) imutável para todas as alterações críticas de status.',
        'Fluxo de aprovação em etapas para requisições de alta prioridade.'
      ],
      technologies: [
        { name: 'TypeScript', role: 'Tipagem ponta a ponta e integridade de domínio' },
        { name: 'React', role: 'Interface moderna e componentes reativos' },
        { name: 'PostgreSQL / SQL', role: 'Estrutura relacional e políticas RLS' },
        { name: 'Tailwind CSS', role: 'Design system e responsividade rápida' },
        { name: 'Git / CI', role: 'Versionamento e esteira de testes' }
      ],
      danielRole: {
        title: 'Idealizador, Arquiteto de Software e Desenvolvedor Fullstack',
        contributions: [
          'Modelagem do esquema de banco de dados relacional e escrita das políticas de RLS no PostgreSQL.',
          'Definição e codificação do algoritmo de cálculo de SLA considerando feriados e jornadas de trabalho.',
          'Desenvolvimento da interface completa em React/TypeScript com componentes reutilizáveis.',
          'Elaboração de documentos de requisitos técnicos, diagrama de entidades e roteiro de homologação.'
        ]
      },
      gallery: [
        {
          title: 'Visão Geral do Dashboard Operis',
          description: 'Painel principal com visão consolidada de tickets em aberto, violação de SLA por fila e métricas de desempenho da equipe.',
          imageUrl: '',
          caption: 'Dashboard com métricas em tempo real e separação por tenant'
        },
        {
          title: 'Diagrama de Políticas de Isolamento RLS',
          description: 'Estrutura de filtragem no nível de linha (PostgreSQL) garantindo que consultas nunca acessem dados de outras organizações.',
          imageUrl: '',
          caption: 'Arquitetura de segurança Row-Level Security no banco de dados'
        },
        {
          title: 'Matriz de Homologação e Casos de Teste',
          description: 'Documentação estruturada de casos de teste para validação de fluxos de SLA, transferências e encerramentos.',
          imageUrl: '',
          caption: 'Documentação do plano de homologação técnica'
        }
      ],
      links: [
        {
          label: 'Repositório GitHub (Privado/Em homologação)',
          url: 'https://github.com/dan579/operis',
          type: 'github'
        }
      ]
    },
    {
      slug: 'sistema-agendamento-unifenas',
      title: 'Sistema de Agendamento Acadêmico',
      subtitle: 'Plataforma para Reserva de Salas, Laboratórios de Informática e Equipamentos',
      shortSummary: 'Sistema desenvolvido para resolver conflitos de horários e eliminar planilhas manuais no agendamento de espaços didáticos e recursos audiovisuais da instituição.',
      category: 'Sistemas Corporativos / Solução Interna',
      status: 'completed',
      statusLabel: 'Projeto Encerrado',
      featured: false,
      badge: 'Solução Acadêmica',
      problem: 'O campus dependia de reservas em planilhas e comunicação verbal descentralizada, gerando constantes duplicidades de agendamento de laboratórios, salas de aula especiais e projetores durante períodos de alta demanda.',
      solution: 'Desenvolvimento de uma aplicação web centralizada de agendamento, onde coordenadores e professores visualizam a grade em tempo real, filtram recursos disponíveis por especificações técnicas e reservam horários com validação instantânea contra sobreposições.',
      architecture: {
        overview: 'Frontend responsivo projetado para uso rápido em desktops e smartphones por docentes, integrado a backend com checagem atômica de disponibilidade de horários e regras de bloqueio preventivo para manutenção.',
        highlights: [
          'Algoritmo anti-conflito: validação estrita de intervalos de tempo para evitar reservas simultâneas no mesmo espaço.',
          'Categorização de recursos com atributos de capacidade, número de computadores e equipamentos multimídia disponíveis.',
          'Visualização em calendário diário, semanal e mensal com filtros por bloco e andar.',
          'Interface simples e intuitiva, desenhada para usuários com diferentes níveis de afinidade tecnológica.'
        ],
        diagramDescription: 'Grade de Horários Web → Validador de Conflitos de Intervalo → Banco de Dados de Recursos → Confirmação Automática'
      },
      features: [
        'Mapa visual de ocupação de laboratórios em tempo real.',
        'Filtro dinâmico por capacidade de alunos e softwares instalados.',
        'Notificação e comprovante de reserva com código identificador.',
        'Módulo administrativo para bloqueio de salas em datas de manutenção predial e eventos institucionais.',
        'Histórico detalhado de utilizações para relatórios gerenciais.'
      ],
      technologies: [
        { name: 'TypeScript', role: 'Lógica do sistema e validação de horários' },
        { name: 'React', role: 'Interface dinâmica e visualização em grade/calendário' },
        { name: 'SQL', role: 'Estruturação das tabelas de salas, blocos e reservas' },
        { name: 'Tailwind CSS', role: 'Interface limpa e de alta legibilidade' }
      ],
      danielRole: {
        title: 'Levantamento de Requisitos, Engenharia de Software e Implantação',
        contributions: [
          'Mapeamento direto com os setores acadêmicos para entender os gargalos da rotina diária de agendamento.',
          'Construção da lógica de detecção de colisões de agendamento no código da aplicação.',
          'Criação das interfaces de usuário focadas na agilidade de marcação pelos professores.',
          'Apresentação e treinamento aos usuários finais do campus.'
        ]
      },
      gallery: [
        {
          title: 'Visão de Grade de Agendamentos',
          description: 'Interface de calendário exibindo a ocupação de todos os laboratórios e salas de aula por turno (manhã, tarde, noite).',
          imageUrl: '',
          caption: 'Grade interativa de horários e ocupação de salas'
        },
        {
          title: 'Filtro e Seleção de Recursos Didáticos',
          description: 'Seleção detalhada com indicação de projetor, computadores com placas dedicadas e capacidade máxima.',
          imageUrl: '',
          caption: 'Módulo de busca avançada de salas por requisitos'
        }
      ],
      links: [
        {
          label: 'Código-Fonte no GitHub',
          url: 'https://github.com/dan579/agendamento-academico',
          type: 'github'
        }
      ]
    },
    {
      slug: 'interactive-cv',
      title: 'Interactive CV',
      subtitle: 'Currículo Interativo com Arquitetura de Conteúdo Desacoplada',
      shortSummary: 'Aplicação web que você está navegando agora — projetada com uma camada de conteúdo agnóstica para futura integração com CMS/Supabase sem refatoração de UI.',
      category: 'Frontend Moderno / Engenharia de Software',
      status: 'in-development',
      statusLabel: 'Em Evolução Contínua',
      featured: true,
      badge: 'Meta Case',
      problem: 'Portfólios tradicionais frequentemente acoplam dados de texto diretamente na árvore de componentes React, tornando manutenções custosas, dificultando a internacionalização e exigindo reescrita completa ao migrar para um banco de dados real.',
      solution: 'O Interactive CV foi concebido como uma aplicação profissional desacoplada. Toda a camada de dados (perfil, experiências, infraestrutura, projetos e habilidades) reside em interfaces abstratas consumidas exclusivamente via hooks (ContentProvider).',
      architecture: {
        overview: 'Padrão Provider/Consumer com injeção de dependência. O StaticContentProvider alimenta a interface hoje via memória tipada, podendo ser substituído por um CloudContentProvider (ex: Supabase) sem que nenhum componente de tela seja alterado.',
        highlights: [
          'ContentProvider Abstraction: hooks customizados (`useProfile`, `useExperiences`, `useInfrastructure`, `useProjects`) isolam completamente a UI dos dados.',
          'Suporte nativo a i18n: separação entre conteúdo traduzido e rótulos de interface em tempo de execução.',
          'Design System Dark Sleek: interface com alto contraste, paleta escura (#09090B), acentos em azul e sem clutter visual.',
          'Zero dados em hardcode nas páginas: todas as seções e rotas dinâmicas renderizam a partir do provider.'
        ],
        diagramDescription: 'Camada de Dados (StaticData / Futuro Supabase) → ContentProvider (Context API) → Hooks Especializados → Componentes de UI Puros'
      },
      features: [
        'Roteamento client-side com rotas estáticas e dinâmicas (`/projetos/:slug`).',
        'Alternância instantânea de idioma (PT-BR / EN-US) mantendo o estado de navegação.',
        'Seção dedicada de Infraestrutura categorizada por finalidade de uso e contexto real.',
        'Estrutura em camadas para detalhamento de cases de projeto (Problema, Solução, Arquitetura, Participação).',
        'Visualização gráfica de composição de atuação profissional sem métricas falsas de proficiência.'
      ],
      technologies: [
        { name: 'React 19', role: 'Renderização moderna de componentes e estados' },
        { name: 'TypeScript', role: 'Interfaces rígidas de conteúdo e tipagem dos providers' },
        { name: 'React Router', role: 'Navegação SPA client-side sem recarregamento' },
        { name: 'Tailwind CSS v4', role: 'Estilização baseada em design tokens refinados' },
        { name: 'Lucide Icons', role: 'Iconografia limpa e semântica' }
      ],
      danielRole: {
        title: 'Arquiteto e Desenvolvedor',
        contributions: [
          'Design da arquitetura de conteúdo desacoplada e tipagem das entidades.',
          'Implementação dos providers estático e hooks de consumo de dados.',
          'Criação de todos os componentes de layout responsivo com tema Dark Sleek.',
          'Estruturação completa dos cases e curadoria do conteúdo técnico de infraestrutura.'
        ]
      },
      gallery: [
        {
          title: 'Diagrama de Desacoplamento da Camada de Conteúdo',
          description: 'Fluxo que demonstra a separação entre fontes de dados e os componentes da interface.',
          imageUrl: '',
          caption: 'Arquitetura de ContentProvider com abstração para futuro CMS'
        },
        {
          title: 'Estrutura de Tipos e Hooks Customizados',
          description: 'Visualização da tipagem TypeScript e interface de hooks consumidos pelas páginas.',
          imageUrl: '',
          caption: 'Definição tipada no src/content/types.ts'
        }
      ],
      links: [
        {
          label: 'Repositório no GitHub',
          url: 'https://github.com/dan579/interactive-cv',
          type: 'github'
        }
      ]
    }
  ],

  metrics: [],

  contact: {
    email: '',
    linkedin: 'Daniel Santos',
    linkedinUrl: 'https://linkedin.com/in/santossilvadaniel',
    github: 'dan579',
    githubUrl: 'https://github.com/dan579',
    location: 'Belo Horizonte, MG • Brasil',
    cityStateCountry: 'Belo Horizonte, Minas Gerais, Brasil',
    availabilityStatus: 'Aberto a conversas para vagas de Analista de Sistemas, Analista de Suporte/Infraestrutura N2 e Desenvolvedor Júnior/Pleno.',
    preferredContact: 'E-mail ou mensagem direta no LinkedIn',
    messageNote: 'Estou ativamente construindo soluções e pronto para somar em equipes que valorizam visão holística entre infraestrutura estável e engenharia de software de qualidade.'
  }
};
