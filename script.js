const STORAGE_KEY = 'prf_command_v6_state';
const LEGACY_KEYS = ['prf_command_v5_state', 'prf_command_v4_state'];
const THEME_KEY = 'prf_command_v4_theme';

// =========================================================================
// 1. THEME (LIGHT / DARK MODE)
// =========================================================================
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(THEME_KEY, theme);
  const btn = document.getElementById('btn-theme');
  if (btn) btn.textContent = theme === 'light' ? '🌙 Escuro' : '☀️ Claro';
}

function toggleTheme() {
  const cur = document.documentElement.getAttribute('data-theme') || 'dark';
  applyTheme(cur === 'dark' ? 'light' : 'dark');
  renderProgress();
}

// =========================================================================
// 2. TIERS, RARITIES, RANKS & 11 MASTERY TITLE TRACKS (6 LEVELS EACH)
// =========================================================================
const TIER_CFG = {
  S: { mult: 1.50, label: 'Tier S (1.5x)', rec: 'Teoria enxuta + Bateria Pesada Cebraspe (C/E) + Revisão 24h/7d/15d', revs: [1, 7, 15], boost: 36 },
  A: { mult: 1.25, label: 'Tier A (1.25x)', rec: 'Lei Seca/Resumo + Questões Cebraspe (C/E) + Revisão 24h/7d/30d', revs: [1, 7, 30], boost: 24 },
  B: { mult: 1.00, label: 'Tier B (1.0x)', rec: 'Estudo direto + Questões filtradas + Revisão 7d/30d', revs: [7, 30], boost: 13 },
  C: { mult: 0.75, label: 'Tier C (0.75x)', rec: 'Leitura rápida/Resumo + Manutenção pontual', revs: [15], boost: 5 }
};

const MASTERY_RARITIES = ['comum', 'incomum', 'raro', 'epico', 'lendario', 'mitico'];
const MASTERY_RARITY_LABELS = ['Comum', 'Incomum', 'Raro', 'Épico', 'Lendário', 'Mítico'];
const MASTERY_THRESHOLDS = [0, 80, 200, 380, 620, 950];

const TITLE_TRACKS = {
  red:   ['Amador', 'Redator Iniciante', 'Escritor', 'Articulista', 'Ensaísta Sênior', 'Mestre em Redação'],
  dcon:  ['Amador', 'Leitor da Carta', 'Constitucionalista', 'Juiz Federal', 'Desembargador', 'Ministro da Suprema Corte'],
  dadm:  ['Amador', 'Estagiário Público', 'Analista de Atos', 'Auditor da 14.133', 'Procurador Administrativo', 'Conselheiro de Estado'],
  port:  ['Amador', 'Revisor de Texto', 'Gramático', 'Filólogo', 'Imortal da ABL', 'Oráculo da Língua'],
  adm:   ['Amador', 'Assistente de Gestão', 'Coordenador Tático', 'Gestor Público', 'Diretor Estratégico', 'Arquiteto do Estado'],
  arq:   ['Amador', 'Protocolista', 'Classificador', 'Gestor Documental', 'Guardião do Acervo', 'Arquivista-Mor'],
  info:  ['Amador', 'Operador de Sistema', 'Técnico de Redes', 'Analista de Segurança', 'Engenheiro Cyber', 'Mestre do Ciberespaço'],
  lprf1: ['Amador', 'Aspirante Rodoviário', 'Conhecedor Institucional', 'Agente Operacional', 'Inspetor da PRF', 'Diretor-Geral da PRF'],
  lprf2: ['Amador', 'Leitor de Normativos', 'Técnico de Trânsito', 'Especialista em Legislação', 'Corregedor Rodoviário', 'Guardião das Rodovias'],
  etica: ['Amador', 'Cidadão Consciente', 'Servidor Íntegro', 'Membro de Comissão', 'Guardião da Probidade', 'Embaixador da Ética'],
  rlm:   ['Amador', 'Calculista', 'Lógico Tático', 'Estrategista Quantitativo', 'Mestre dos Paradoxos', 'Lorde da Lógica']
};

const CAREER_RANKS = [
  { lvl: 1, name: 'Candidato Civil' },
  { lvl: 5, name: 'Recruta ANPRF' },
  { lvl: 10, name: 'Agente Adm. Nível I' },
  { lvl: 15, name: 'Agente Adm. Nível II' },
  { lvl: 20, name: 'Agente Especial PRF' },
  { lvl: 25, name: 'Inspetor de Gestão' },
  { lvl: 29, name: 'Elite GRR / Diretoria' }
];

// =========================================================================
// 3. SYLLABUS CALIBRATED WITH SIMULADO PRF (60Q OBJ + DISCURSIVA) & CEBRASPE
// =========================================================================
function buildSubjects() {
  const mk = (id, name, tier, pct = 0, sample = 0, prereqIds = [], subs = [], simQ = 0) => ({
    id, name, tier, pct, sample, done: false, prereqIds, simQ,
    subs: subs.map(([n, p]) => ({ name: n, pct: p }))
  });

  return [
    {
      id: 'port', name: 'Língua Portuguesa', short: 'Português', block: 'Gerais', simTotalQ: 12, weight: 17, color: '#10b981',
      note: '12/60q (20% obj · 17% prova) · 16 tópicos · 55% em Interpretação, Coesão e Reescrita',
      topics: [
        mk('port_1', '1. Domínio da ortografia oficial', 'C', 1.9, 0, [], [], 0),
        mk('port_2', '2. Emprego das classes de palavras I: substantivo, adjetivo, advérbios, artigo, numeral, interjeição', 'B', 3.1, 0, [], [], 1),
        mk('port_3', '3. Emprego das classes de palavras II: preposição e conjunção', 'B', 3.1, 0, ['port_2'], [], 1),
        mk('port_4', '4. Emprego das classes de palavras III: pronomes', 'C', 1.6, 0, ['port_2'], [], 0),
        mk('port_5', '5. Emprego das classes de palavras IV: verbos', 'C', 1.1, 0, ['port_2'], [], 0),
        mk('port_6', '6. Correlação verbal e Vozes Verbais', 'C', 1.2, 0, ['port_5'], [], 0),
        mk('port_7', '7. Sintaxe da oração: termos da oração', 'A', 5.7, 0, ['port_2', 'port_5'], [], 1),
        mk('port_8', '8. Sintaxe do período. Relações de coordenação e subordinação', 'A', 4.2, 0, ['port_3', 'port_7'], [], 0),
        mk('port_9', '9. Emprego dos sinais de pontuação', 'A', 4.2, 0, ['port_8'], [], 1),
        mk('port_10', '10. Concordância Verbal e Nominal', 'B', 2.4, 0, ['port_7'], [], 0),
        mk('port_11', '11. Regência Verbal, Nominal e Crase', 'A', 6.8, 0, ['port_7'], [], 1),
        mk('port_12', '12. Mecanismos de coesão textuais. Reescrita de frases e parágrafos. Reorganização de orações e períodos', 'S', 27.5, 0, ['port_8', 'port_9'], [], 0),
        mk('port_13', '13. Significação das palavras. Substituição de palavras ou de trechos de texto', 'A', 6.8, 0, ['port_12'], [], 0),
        mk('port_14', '14. Compreensão e interpretação de textos', 'S', 27.5, 0, ['port_12'], [], 6),
        mk('port_15', '15. Tipologia textual. Reescrita de textos de diferentes gêneros e níveis de formalidade', 'B', 3.3, 0, ['port_14'], [], 1),
        mk('port_16', '16. Manual de Redação da Presidência da República', 'A', 7.6, 0, ['port_14'], [], 0)
      ]
    },
    {
      id: 'red', name: 'Redação Discursiva', short: 'Redação', block: 'Discursiva', simTotalQ: 1, weight: 14, color: '#f97316',
      note: 'Discursiva 30 linhas (3 aspectos Cebraspe · 14% peso global)',
      topics: [
        mk('red_0', '0. Apresentação do Curso', 'C', 5.0, 0, [], [], 0),
        mk('red_1', '1. Teoria Geral da Produção Textual - Aspectos Estruturais', 'S', 25.0, 0, ['red_0'], [], 1),
        mk('red_2', '2. Teoria Geral da Produção Textual - Aspectos de Apresentação do Texto', 'B', 10.0, 0, ['red_1'], [], 0),
        mk('red_3', '3. Aspectos Microestruturais', 'A', 20.0, 0, ['red_1'], [], 0),
        mk('red_4', '4. Folha de Respostas', 'C', 5.0, 0, ['red_2'], [], 0),
        mk('red_5', '5. Rodada de Temas', 'S', 35.0, 0, ['red_1', 'red_3'], [], 1)
      ]
    },
    {
      id: 'dadm', name: 'Direito Administrativo', short: 'Dir. Adm.', block: 'Específicos', simTotalQ: 6, weight: 9, color: '#ef4444',
      note: '6/60q (10% obj · Específicos) · 17 tópicos · 1.505 questões Cebraspe (2024–2026)',
      topics: [
        mk('dadm_1', '1. Princípios básicos da administração', 'A', 6.4, 96, [], [], 1),
        mk('dadm_2', '2. Administração direta e indireta, centralizada e descentralizada (parte 1)', 'S', 7.9, 149, ['dadm_1'], [], 0),
        mk('dadm_3', '3. Administração direta e indireta, centralizada e descentralizada (parte 2)', 'A', 2.0, 149, ['dadm_2'], [], 0),
        mk('dadm_4', '4. Poderes da administração: vinculado, discricionário, hierárquico, disciplinar e regulamentar', 'A', 6.1, 92, ['dadm_1'], [], 1),
        mk('dadm_5', '5. Ato administrativo', 'S', 9.2, 138, ['dadm_1', 'dadm_4'], [], 1),
        mk('dadm_6', '6. Licitações e Contratos Administrativos. Lei nº 14.133/2021 (licitações - parte 1)', 'S', 6.2, 188, ['dadm_1', 'dadm_5'], [], 1),
        mk('dadm_7', '7. Licitações e Contratos Administrativos. Lei nº 14.133/2021 (licitações - parte 2)', 'S', 6.3, 188, ['dadm_6'], [], 0),
        mk('dadm_8', '8. Licitações e Contratos Administrativos. Lei nº 14.133/2021 (contratos)', 'S', 17.9, 270, ['dadm_7'], [], 0),
        mk('dadm_9', '9. Serviços públicos: conceito, classificação, regulamentação, formas e competência de prestação', 'B', 5.0, 76, ['dadm_2', 'dadm_5'], [], 0),
        mk('dadm_10', '10. Controle da administração pública: controle administrativo, controle legislativo e controle judiciário', 'S', 11.6, 174, ['dadm_2', 'dadm_5'], [], 0),
        mk('dadm_11', '11. Responsabilidade objetiva da administração', 'B', 3.9, 59, ['dadm_2'], [], 0),
        mk('dadm_12', '12. Agentes administrativos: investidura e exercício da função pública', 'B', 3.1, 46, ['dadm_2'], [], 0),
        mk('dadm_13', '13. Lei nº 8.112/1990 e alterações (parte 1)', 'A', 4.0, 60, ['dadm_12'], [], 1),
        mk('dadm_14', '14. Lei nº 8.112/1990 e alterações (parte 2). Direitos e deveres dos servidores públicos', 'A', 3.7, 55, ['dadm_13'], [], 0),
        mk('dadm_15', '15. Lei nº 8.112/1990 e alterações (parte 3)', 'A', 4.3, 65, ['dadm_14'], [], 0),
        mk('dadm_16', '16. Lei nº 9.784/1999: processo administrativo no âmbito da administração pública federal', 'A', 7.5, 113, ['dadm_1', 'dadm_5'], [], 0),
        mk('dadm_17', '17. Improbidade administrativa', 'A', 6.9, 104, ['dadm_1', 'dadm_12'], [], 1)
      ]
    },
    {
      id: 'dcon', name: 'Direito Constitucional', short: 'Dir. Const.', block: 'Específicos', simTotalQ: 6, weight: 9, color: '#3b82f6',
      note: '6/60q (10% obj · Específicos) · 14 tópicos · 858 questões Cebraspe (2024–2026)',
      topics: [
        mk('dcon_1', '1. Conceito, classificações, princípios fundamentais', 'B', 3.7, 32, [], [], 0),
        mk('dcon_2', '2. Conceito, classificações, princípios fundamentais (Parte 2)', 'C', 1.8, 32, ['dcon_1'], [], 0),
        mk('dcon_3', '3. Teoria Geral dos Direitos Fundamentais', 'A', 4.5, 187, ['dcon_1'], [], 0),
        mk('dcon_4', '4. Direitos e deveres individuais e coletivos', 'S', 17.3, 187, ['dcon_3'], [], 1),
        mk('dcon_5', '5. Direitos sociais', 'A', 5.4, 46, ['dcon_3'], [], 0),
        mk('dcon_6', '6. Nacionalidade', 'C', 2.1, 18, ['dcon_3'], [], 0),
        mk('dcon_7', '7. Cidadania, direitos políticos', 'B', 3.1, 27, ['dcon_6'], [], 1),
        mk('dcon_8', '8. Partidos políticos', 'C', 1.6, 14, ['dcon_7'], [], 0),
        mk('dcon_9', '9. Organização do Estado (Art. 18 ao 36)', 'S', 13.4, 115, ['dcon_1'], [], 2),
        mk('dcon_10', '10. Administração pública. Disposições gerais, servidores públicos', 'S', 28.4, 244, ['dcon_9'], [], 0),
        mk('dcon_11', '11. Poder Legislativo. Congresso nacional, câmara dos deputados, senado federal, deputados e senadores', 'B', 4.7, 40, ['dcon_9'], [], 0),
        mk('dcon_12', '12. Poder Executivo. Atribuições do Presidente da República e dos ministros de Estado', 'A', 6.2, 53, ['dcon_9'], [], 2),
        mk('dcon_13', '13. Poder Judiciário. Disposições gerais. Órgãos. Competências. Conselho Nacional de Justiça (CNJ)', 'A', 10.3, 88, ['dcon_9'], [], 0),
        mk('dcon_14', '14. Funções essenciais à justiça. Ministério público, advocacia e defensoria públicas', 'B', 4.0, 34, ['dcon_13'], [], 0)
      ]
    },
    {
      id: 'adm', name: 'Administração', short: 'Administração', block: 'Específicos', simTotalQ: 6, weight: 9, color: '#a855f7',
      note: '6/60q (10% obj · Específicos) · 16 tópicos · Estruturas, Processo Organizacional e RH',
      topics: [
        mk('adm_1', '1. Conceitos introdutórios de Administração', 'A', 6.0, 45, [], [], 3),
        mk('adm_2', '2. Características das organizações formais modernas: estrutura organizacional e departamentalização', 'S', 9.5, 75, ['adm_1'], [], 2),
        mk('adm_3', '3. Liderança', 'A', 6.3, 50, ['adm_1'], [], 0),
        mk('adm_4', '4. Motivação e satisfação no trabalho', 'S', 10.1, 80, ['adm_1'], [], 0),
        mk('adm_5', '5. Comportamento, clima e cultura organizacional', 'A', 7.0, 55, ['adm_3', 'adm_4'], [], 1),
        mk('adm_6', '6. Excelência nos serviços públicos. Excelência na gestão dos serviços públicos', 'S', 8.8, 70, ['adm_2'], [], 0),
        mk('adm_7', '7. Gestão de Pessoas. Conceitos e práticas de RH relativas ao servidor público. Planejamento estratégico de RH', 'S', 9.1, 72, ['adm_2'], [], 0),
        mk('adm_8', '8. Gestão de desempenho', 'A', 6.6, 52, ['adm_7'], [], 0),
        mk('adm_9', '9. Gestão por Competências', 'S', 8.6, 68, ['adm_7'], [], 0),
        mk('adm_10', '10. Recrutamento e seleção de pessoas', 'B', 3.8, 30, ['adm_7'], [], 0),
        mk('adm_11', '11. Educação, treinamento e desenvolvimento', 'B', 4.0, 32, ['adm_9'], [], 0),
        mk('adm_12', '12. Gestão do conhecimento', 'B', 3.5, 28, ['adm_11'], [], 0),
        mk('adm_13', '13. Qualidade de vida no trabalho', 'C', 1.9, 15, ['adm_4'], [], 0),
        mk('adm_14', '14. Análise e descrição de cargos', 'C', 1.8, 14, ['adm_7'], [], 0),
        mk('adm_15', '15. A evolução da Administração Pública e a reforma do Estado (Parte I)', 'S', 10.7, 85, ['adm_6'], [], 0),
        mk('adm_16', '16. Convergências e diferenças entre a gestão pública e a gestão privada', 'A', 6.1, 48, ['adm_15'], [], 0)
      ]
    },
    {
      id: 'arq', name: 'Arquivologia', short: 'Arquivologia', block: 'Específicos', simTotalQ: 6, weight: 9, color: '#f59e0b',
      note: '6/60q (10% obj · Específicos) · 10 tópicos · Princípios, Três Idades e Protocolo',
      topics: [
        mk('arq_1', '1. Introdução à Arquivologia e Fundamentos Arquivísticos', 'S', 12.6, 80, [], [], 5),
        mk('arq_2', '2. Documento arquivístico: conceitos, tipologia, suportes físicos e Diplomática', 'A', 7.9, 50, ['arq_1'], [], 1),
        mk('arq_3', '3. Ciclo Vital, Teoria das Três Idades e Normas de Descrição (ISAD(G), ISAAR(CPF), NOBRADE)', 'S', 12.3, 78, ['arq_1'], [], 0),
        mk('arq_4', '4. Fases do arquivamento: técnicas, sistemas e métodos de ordenação e gestão', 'S', 11.8, 75, ['arq_3'], [], 0),
        mk('arq_5', '5. Ciclo Vital dos Documentos (Aprofundamento)', 'A', 6.6, 42, ['arq_3'], [], 0),
        mk('arq_6', '6. Gerenciamento da Informação, gestão de documentos e Arquivos Correntes', 'S', 10.2, 65, ['arq_4'], [], 0),
        mk('arq_7', '7. Atividades de Protocolo: Procedimentos de protocolo de documentos', 'S', 11.0, 70, ['arq_6'], [], 0),
        mk('arq_8', '8. Arquivo Intermediário, Plano de Classificação, Tabela de Temporalidade, transferência e recolhimento', 'S', 12.9, 82, ['arq_6'], [], 0),
        mk('arq_9', '9. Arquivos Permanentes: arranjo, descrição, difusão e instrumentos de pesquisa', 'A', 7.1, 45, ['arq_8'], [], 0),
        mk('arq_10', '10. Preservação, conservação, restauração de documentos e documento digital', 'A', 7.6, 48, ['arq_9'], [], 0)
      ]
    },
    {
      id: 'info', name: 'Informática', short: 'Informática', block: 'Específicos', simTotalQ: 6, weight: 9, color: '#06b6d4',
      note: '6/60q (10% obj · Específicos) · 8 tópicos · Segurança, Sistemas e Planilhas',
      topics: [
        mk('info_1', '1. Intranet', 'B', 6.3, 0, [], [], 0),
        mk('info_2', '2. Conceitos de tecnologia de informação: Segurança da Informação (Parte I)', 'S', 14.5, 0, ['info_1'], [], 1),
        mk('info_3', '3. Conceitos de tecnologia de informação: Segurança da Informação (Parte II)', 'A', 11.5, 0, ['info_2'], [], 1),
        mk('info_4', '4. Aplicativos para edição de planilhas — Excel 2016', 'S', 18.0, 0, [], [], 0),
        mk('info_5', '5. Aplicativos para edição de textos — Word 2016', 'B', 6.0, 0, [], [], 0),
        mk('info_6', '6. Aplicativos para edição de apresentações — PowerPoint 2016', 'A', 11.7, 0, [], [], 0),
        mk('info_7', '7. Sistemas de informações - Parte I', 'S', 16.0, 0, ['info_1'], [], 2),
        mk('info_8', '8. Sistemas de informações - Parte II', 'A', 16.0, 0, ['info_7'], [], 2)
      ]
    },
    {
      id: 'etica', name: 'Ética e Conduta Pública', short: 'Ética', block: 'Gerais', simTotalQ: 6, weight: 8, color: '#ec4899',
      note: '6/60q (10% obj · Gerais) · 2 tópicos principais (268 questões Cebraspe)',
      topics: [
        mk('etica_1', '1. Ética e moral. Ética e função pública', 'S', 52.6, 141, [], [
          ['1.1 Ética, Moral, Princípios, Valores e Doutrinas Éticas', 45.39],
          ['1.2 Ética no Setor Público, Função Pública e Gestão da Ética', 36.88],
          ['1.3 Ética, Democracia, Cidadania e Modernidade Líquida', 17.73]
        ], 3),
        mk('etica_2', '2. Decreto nº 1.171/1994 (Código de Ética Profissional do Servidor Público Civil Federal)', 'S', 47.4, 127, ['etica_1'], [
          ['2.1 Decreto nº 1.171/1994 (Regras Deontológicas, Deveres e Vedações)', 43.28],
          ['2.2 Decreto nº 6.029/2007 (Sistema de Gestão da Ética)', 4.10]
        ], 3)
      ]
    },
    {
      id: 'rlm', name: 'Raciocínio Lógico-Matemático', short: 'RLM', block: 'Gerais', simTotalQ: 6, weight: 7, color: '#14b8a6',
      maintenanceMode: true,
      note: '6/60q (10% obj · Gerais) · Manutenção por questões (Lógica e Probabilidade)',
      topics: [
        mk('rlm_1', '1. Estruturas Lógicas - Cebraspe', 'S', 10.7, 0, [], [], 3),
        mk('rlm_2', '2. Equivalências Lógicas', 'S', 10.7, 0, ['rlm_1'], [], 1),
        mk('rlm_3', '3. Diagramas Lógicos', 'A', 5.4, 0, ['rlm_1'], [], 0),
        mk('rlm_4', '4. Lógica de Primeira Ordem', 'B', 2.4, 0, ['rlm_3'], [], 0),
        mk('rlm_5', '5. Lógica de Argumentação', 'A', 5.3, 0, ['rlm_2', 'rlm_3'], [], 0),
        mk('rlm_6', '6. Associações Lógicas', 'B', 2.4, 0, ['rlm_5'], [], 0),
        mk('rlm_7', '7. Teoria dos Conjuntos', 'A', 4.5, 0, [], [], 1),
        mk('rlm_8', '8. Conjuntos Numéricos', 'C', 1.5, 0, ['rlm_7'], [], 0),
        mk('rlm_9', '9. Operações Básicas; Potenciação e Radiciação e Problemas', 'A', 8.3, 0, ['rlm_8'], [], 0),
        mk('rlm_10', '10. Múltiplos e Divisores. MMC e MDC', 'C', 1.5, 0, ['rlm_9'], [], 0),
        mk('rlm_11', '11. Frações, Razão e Proporção', 'B', 1.8, 0, ['rlm_9'], [], 0),
        mk('rlm_12', '12. Regra de Três Simples e Compostas', 'B', 1.8, 0, ['rlm_11'], [], 0),
        mk('rlm_13', '13. Porcentagem', 'B', 3.0, 0, ['rlm_11'], [], 0),
        mk('rlm_14', '14. Equações do 1º Grau', 'C', 1.5, 0, ['rlm_9'], [], 0),
        mk('rlm_15', '15. Geometria Plana', 'B', 3.4, 0, ['rlm_14'], [], 0),
        mk('rlm_16', '16. Geometria Espacial', 'B', 3.4, 0, ['rlm_15'], [], 0),
        mk('rlm_17', '17. Matrizes e Determinantes', 'C', 1.7, 0, ['rlm_9'], [], 0),
        mk('rlm_18', '18. Sistemas Lineares', 'C', 1.7, 0, ['rlm_14', 'rlm_17'], [], 0),
        mk('rlm_19', '19. Análise Combinatória', 'A', 8.7, 0, ['rlm_7', 'rlm_9'], [], 0),
        mk('rlm_20', '20. Probabilidade', 'S', 18.5, 0, ['rlm_19'], [], 1)
      ]
    },
    {
      id: 'lprf2', name: 'Legislação Relativa à PRF', short: 'Leg. PRF II', block: 'Específicos', simTotalQ: 4, weight: 6, color: '#ca8a04',
      note: '4/60q no simulado (6,7% obj · Específicos) · 1 tópico principal',
      topics: [
        mk('lprf2_1', '2. Decreto nº 1.655/95 - Art. 20 do CTB', 'S', 100.0, 0, ['lprf1_1'], [], 4)
      ]
    },
    {
      id: 'lprf1', name: 'Legislação Relativa à Polícia Rodoviária Federal', short: 'Leg. PRF I', block: 'Específicos', simTotalQ: 2, weight: 3, color: '#eab308',
      note: '2/60q no simulado (3,3% obj · Específicos) · base constitucional que destrava o Decreto 1.655/95',
      topics: [
        mk('lprf1_1', '1. O Perfil Constitucional da PRF e suas Funções Institucionais', 'S', 100.0, 0, [], [], 2)
      ]
    }
  ];
}

// =========================================================================
// 4. COSMETICS CATALOG & 30-TIER BATTLE PASS
// =========================================================================
const CAT_LIST = [
  { id: 'outfit', label: '👕 Fardamento' },
  { id: 'head', label: '🕶️ Cabeça/Visor' },
  { id: 'badge', label: '🛡️ Distintivos' },
  { id: 'weapon', label: '🔫 Equipamento' },
  { id: 'vehicle', label: '🚓 Garagem PRF' },
  { id: 'bg', label: '🌄 Cenário' }
];

const CATALOG = [
  { id: 'out_paisano', cat: 'outfit', name: 'Paisano Concurseiro', rarity: 'comum', price: 0, bp: 0 },
  { id: 'out_cfp', cat: 'outfit', name: 'Recruta ANPRF (Treino)', rarity: 'incomum', price: 120, bp: 3 },
  { id: 'out_adm', cat: 'outfit', name: 'Agente Adm. Social PRF', rarity: 'raro', price: 280, bp: 8 },
  { id: 'out_tatico', cat: 'outfit', name: 'Farda Operacional Azul-Marinho PRF', rarity: 'epico', price: 480, bp: 14 },
  { id: 'out_grr', cat: 'outfit', name: 'Fardamento Tático GRR + Colete', rarity: 'lendario', price: 880, bp: 22 },
  { id: 'out_gala', cat: 'outfit', name: 'Uniforme de Gala Diretoria PRF', rarity: 'mitico', price: 1400, bp: 30 },

  { id: 'hd_none', cat: 'head', name: 'Sem Cobertura', rarity: 'comum', price: 0, bp: 0 },
  { id: 'hd_bone', cat: 'head', name: 'Boné Institucional PRF', rarity: 'incomum', price: 100, bp: 4 },
  { id: 'hd_oculos', cat: 'head', name: 'Óculos Balísticos Policarbonato', rarity: 'raro', price: 220, bp: 9 },
  { id: 'hd_boina', cat: 'head', name: 'Boina Tática + Fone Rádio', rarity: 'epico', price: 420, bp: 15 },
  { id: 'hd_nvg', cat: 'head', name: 'Capacete Balístico + Visor Noturno', rarity: 'lendario', price: 780, bp: 24 },
  { id: 'hd_aura', cat: 'head', name: 'Quepe de Gala Dourado PRF', rarity: 'mitico', price: 1300, bp: 29 },

  { id: 'bd_est', cat: 'badge', name: 'Crachá Funcional Estudante', rarity: 'comum', price: 0, bp: 0 },
  { id: 'bd_prata', cat: 'badge', name: 'Distintivo Metálico Prata PRF', rarity: 'raro', price: 260, bp: 11 },
  { id: 'bd_const', cat: 'badge', name: 'Brasão da República Esmaltado', rarity: 'epico', price: 450, bp: 16 },
  { id: 'bd_14133', cat: 'badge', name: 'Barreta Mérito Administrativo', rarity: 'epico', price: 520, bp: 19 },
  { id: 'bd_ouro', cat: 'badge', name: 'Distintivo Ouro Oficial PRF', rarity: 'lendario', price: 750, bp: 25 },
  { id: 'bd_estrela', cat: 'badge', name: 'Comenda Suprema União', rarity: 'mitico', price: 1200, bp: 28 },

  { id: 'wp_book', cat: 'weapon', name: 'Vade Mecum & Pasta de Processos', rarity: 'comum', price: 0, bp: 0 },
  { id: 'wp_tablet', cat: 'weapon', name: 'Terminal Móvel / Tablet SEI-PRF', rarity: 'incomum', price: 160, bp: 5 },
  { id: 'wp_pistol', cat: 'weapon', name: 'Pistola 9mm + Coldre Tático', rarity: 'raro', price: 340, bp: 12 },
  { id: 'wp_shield', cat: 'weapon', name: 'Escudo Balístico Policial PRF', rarity: 'epico', price: 540, bp: 18 },
  { id: 'wp_carbine', cat: 'weapon', name: 'Carabina 5.56 Tática (Bandoleira)', rarity: 'lendario', price: 860, bp: 23 },
  { id: 'wp_sniper', cat: 'weapon', name: 'Fuzil de Precisão + Luneta Óptica', rarity: 'mitico', price: 1350, bp: 27 },

  { id: 'vh_foot', cat: 'vehicle', name: 'Deslocamento a Pé', rarity: 'comum', price: 0, bp: 0 },
  { id: 'vh_sedan', cat: 'vehicle', name: 'Viatura Sedan Caracterizada PRF', rarity: 'raro', price: 360, bp: 10 },
  { id: 'vh_moto', cat: 'vehicle', name: 'Motocicleta Batedor Harley/BMW PRF', rarity: 'epico', price: 580, bp: 17 },
  { id: 'vh_suv', cat: 'vehicle', name: 'SUV Trailblazer Operacional PRF', rarity: 'epico', price: 720, bp: 20 },
  { id: 'vh_blindado', cat: 'vehicle', name: 'Viatura Blindada Tática GRR', rarity: 'lendario', price: 1050, bp: 26 },
  { id: 'vh_v8', cat: 'vehicle', name: 'Interceptador V8 Mustang/Camaro PRF', rarity: 'mitico', price: 1650, bp: 30 },

  { id: 'bg_quarto', cat: 'bg', name: 'Estação de Estudos (Mesa & Quadro)', rarity: 'comum', price: 0, bp: 0 },
  { id: 'bg_anprf', cat: 'bg', name: 'Pátio da Universidade Corporativa PRF', rarity: 'incomum', price: 140, bp: 2 },
  { id: 'bg_posto', cat: 'bg', name: 'Unidade Operacional BR-101', rarity: 'raro', price: 300, bp: 7 },
  { id: 'bg_brasilia', cat: 'bg', name: 'Sede Nacional PRF — Brasília/DF', rarity: 'epico', price: 520, bp: 13 },
  { id: 'bg_hangar', cat: 'bg', name: 'Hangar Divisão de Operações Aéreas', rarity: 'lendario', price: 920, bp: 21 },

  { id: 'bd_streak7', cat: 'badge', name: 'Insígnia Constância 7 Dias', rarity: 'raro', price: 0, bp: 0, streakReq: 7 },
  { id: 'hd_streak14', cat: 'head', name: 'Visor Tático Constância 14 Dias', rarity: 'epico', price: 0, bp: 0, streakReq: 14 },
  { id: 'bg_streak30', cat: 'bg', name: 'Base Elite Constância 30 Dias', rarity: 'mitico', price: 0, bp: 0, streakReq: 30 }
];

const BATTLE_PASS = Array.from({ length: 30 }, (_, i) => {
  const lvl = i + 1;
  const xpReq = Math.round(i * 220 + i * i * 18);
  const bpItem = CATALOG.find(c => c.bp === lvl);
  if (lvl === 30) return { lvl, xpReq, type: 'bundle', items: ['out_gala', 'vh_v8'], credits: 500, label: 'Gala Diretoria + V8 + 500C', rarity: 'mitico' };
  if (bpItem) return { lvl, xpReq, type: 'item', itemId: bpItem.id, label: bpItem.name, rarity: bpItem.rarity };
  if (lvl % 6 === 0) return { lvl, xpReq, type: 'booster', credits: 120, label: 'Booster XP 2x (3 sessões) + 120C', rarity: 'epico' };
  return { lvl, xpReq, type: 'credits', credits: 80 + lvl * 12, label: `${80 + lvl * 12} Créditos PRF`, rarity: lvl > 15 ? 'raro' : 'comum' };
});

// =========================================================================
// 5. STATE & PERSISTENCE (WITH AUTO-MIGRATION FROM V5/V4)
// =========================================================================
function createDefaultState() {
  const unlocked = {};
  buildSubjects().forEach(s => unlocked[s.id] = 0);
  return {
    operatorName: '',
    xp: 0, credits: 100, xpBoosterLeft: 0,
    shields: 1,
    shieldedDays: [],
    shieldRewardDates: [],
    pinnedTopics: [],
    postSessionCfg: { minNetPct: 60, maxWrong: 4 },
    equippedTitle: { subjId: 'port', rankIdx: 0 },
    unlockedTitleRanks: unlocked,
    owned: ['out_paisano', 'hd_none', 'bd_est', 'wp_book', 'vh_foot', 'bg_quarto'],
    equipped: { outfit: 'out_paisano', head: 'hd_none', badge: 'bd_est', weapon: 'wp_book', vehicle: 'vh_foot', bg: 'bg_quarto' },
    claimedBP: [], claimedMissions: {},
    subjects: buildSubjects(), sessions: [], revisions: []
  };
}

let state = loadState();
let raioxSubjId = 'port';
let raioxTier = 'ALL';
let todayQueueMode = 'optimal';
let wardrobeCat = 'outfit';
let currentRec = null;
let lastPostSessionCtx = null;
let timer = { mode: '50', running: false, sec: 3000, elapsed: 0, iv: null };

let analyticsUI = {
  radarSubjId: 'port',
  diagFilter: 'ALL',
  modeSubjFilter: 'ALL',
  forcePreviewSim: false
};

function loadState() {
  try {
    const d = createDefaultState();
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return {
        ...d, ...p,
        operatorName: typeof p.operatorName === 'string' ? p.operatorName.trim() : d.operatorName,
        shields: typeof p.shields === 'number' ? Math.min(3, Math.max(0, p.shields)) : 1,
        shieldedDays: Array.isArray(p.shieldedDays) ? p.shieldedDays : [],
        shieldRewardDates: Array.isArray(p.shieldRewardDates) ? p.shieldRewardDates : [],
        pinnedTopics: Array.isArray(p.pinnedTopics) ? p.pinnedTopics : [],
        postSessionCfg: { ...d.postSessionCfg, ...(p.postSessionCfg || {}) },
        equipped: { ...d.equipped, ...(p.equipped || {}) },
        subjects: p.subjects?.length ? p.subjects : d.subjects
      };
    }
    for (const k of LEGACY_KEYS) {
      const legacy = localStorage.getItem(k);
      if (!legacy) continue;
      const p = JSON.parse(legacy);
      const freshSubjects = buildSubjects();
      const doneSet = new Set();
      (p.subjects || []).forEach(s => (s.topics || []).forEach(t => { if (t.done) doneSet.add(t.id); }));
      freshSubjects.forEach(s => s.topics.forEach(t => { if (doneSet.has(t.id)) t.done = true; }));
      return {
        ...d,
        operatorName: typeof p.operatorName === 'string' ? p.operatorName.trim() : '',
        xp: p.xp || 0,
        credits: typeof p.credits === 'number' ? p.credits : 100,
        xpBoosterLeft: p.xpBoosterLeft || 0,
        shields: typeof p.shields === 'number' ? Math.min(3, Math.max(0, p.shields)) : 1,
        shieldedDays: Array.isArray(p.shieldedDays) ? p.shieldedDays : [],
        shieldRewardDates: Array.isArray(p.shieldRewardDates) ? p.shieldRewardDates : [],
        equippedTitle: p.equippedTitle || d.equippedTitle,
        unlockedTitleRanks: { ...d.unlockedTitleRanks, ...(p.unlockedTitleRanks || {}) },
        owned: p.owned || d.owned,
        equipped: { ...d.equipped, ...(p.equipped || {}) },
        claimedBP: p.claimedBP || [],
        claimedMissions: p.claimedMissions || {},
        sessions: p.sessions || [],
        revisions: p.revisions || [],
        subjects: freshSubjects
      };
    }
    return d;
  } catch { return createDefaultState(); }
}

function saveState() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {} }

function openNameEditor() {
  document.getElementById('input-op-name').value = state.operatorName || '';
  document.getElementById('modal-name').classList.add('open');
  setTimeout(() => document.getElementById('input-op-name').focus(), 40);
}

function saveOperatorName(e) {
  e.preventDefault();
  state.operatorName = document.getElementById('input-op-name').value.trim();
  saveState();
  closeModal('modal-name');
  renderHUD();
  showToast('✏️ Nome Atualizado', state.operatorName ? `Identificação: Operador ${state.operatorName}` : 'Identificação: Operador');
}

// =========================================================================
// 6. CEBRASPE (C/E) STUDY TRAIL ENGINE + CONSISTENCY SHIELDS
// =========================================================================
const toKey = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const todayKey = () => toKey(new Date());
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const fmtBR = k => k ? k.split('-').reverse().join('/') : '--';
const diffDays = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000);

const DAILY_MIN_GOAL = 30;
const MAX_SHIELDS = 3;

function getLevelInfo(xp) {
  let cur = BATTLE_PASS[0], nxt = BATTLE_PASS[1];
  for (let i = 0; i < BATTLE_PASS.length; i++) {
    if (xp >= BATTLE_PASS[i].xpReq) { cur = BATTLE_PASS[i]; nxt = BATTLE_PASS[i+1] || null; }
  }
  const pct = nxt ? Math.min(100, Math.round(((xp - cur.xpReq) / (nxt.xpReq - cur.xpReq)) * 100)) : 100;
  let rank = CAREER_RANKS[0].name;
  for (const r of CAREER_RANKS) if (cur.lvl >= r.lvl) rank = r.name;
  return { lvl: cur.lvl, nxtXp: nxt ? nxt.xpReq : cur.xpReq, pct, rank, isMax: !nxt };
}

function getDayMinutes(dayKey) {
  return state.sessions
    .filter(s => s.date.slice(0, 10) === dayKey)
    .reduce((acc, x) => acc + x.min, 0);
}

function isDayValidForStreak(dayKey) {
  return getDayMinutes(dayKey) >= DAILY_MIN_GOAL || (state.shieldedDays || []).includes(dayKey);
}

function getStreak() {
  let s = 0;
  let cur = new Date();
  if (!isDayValidForStreak(toKey(cur))) cur = addDays(cur, -1);
  while (isDayValidForStreak(toKey(cur))) {
    s++;
    cur = addDays(cur, -1);
  }
  return s;
}

function reconcileStreakShields() {
  const yesterday = toKey(addDays(new Date(), -1));
  const dayBefore = toKey(addDays(new Date(), -2));
  if (
    isDayValidForStreak(dayBefore) &&
    !isDayValidForStreak(yesterday) &&
    state.shields > 0
  ) {
    state.shields = Math.max(0, state.shields - 1);
    state.shieldedDays.push(yesterday);
    saveState();
    setTimeout(() => {
      showToast('🛡️ Escudo de Constância Ativado', `Ontem (${fmtBR(yesterday)}) foi protegido. Restam ${state.shields}/${MAX_SHIELDS} escudos.`);
    }, 400);
  }
}

function checkConsistencyRewards() {
  const tk = todayKey();
  const streak = getStreak();
  let changed = false;

  if (getDayMinutes(tk) >= DAILY_MIN_GOAL && streak > 0 && streak % 7 === 0) {
    if (!state.shieldRewardDates.includes(tk)) {
      state.shieldRewardDates.push(tk);
      if (state.shields < MAX_SHIELDS) {
        state.shields++;
        showToast('🛡️ Novo Escudo Ganho!', `${streak} dias seguidos! Escudos: ${state.shields}/${MAX_SHIELDS}.`);
      }
      changed = true;
    }
  }

  CATALOG.filter(it => it.streakReq && streak >= it.streakReq).forEach(it => {
    if (!state.owned.includes(it.id)) {
      state.owned.push(it.id);
      changed = true;
      burstParticles('#06b6d4');
      openCelebrate('🔥', `CONSTÂNCIA ${it.streakReq} DIAS!`, it.name, 'Item exclusivo desbloqueado apenas por tempo de estudo! Equipe em Avatar & Loja.');
    }
  });

  if (changed) saveState();
}

function resumeLastSession() {
  const last = state.sessions[state.sessions.length - 1];
  if (last) {
    studyNow(last.subjId, last.topicId);
    startTimer();
  } else {
    launchRecommended();
  }
}

function findTopicGlobal(topicId) {
  for (const s of state.subjects) {
    const t = s.topics.find(x => x.id === topicId);
    if (t) return { subj: s, topic: t };
  }
  return null;
}

function getTopicMetrics(topicId, sessionsSource = state.sessions) {
  const ss = sessionsSource.filter(s => s.topicId === topicId);
  const min = ss.reduce((a, x) => a + x.min, 0);
  const r = ss.reduce((a, x) => a + x.r, 0);
  const w = ss.reduce((a, x) => a + x.w, 0);
  const tot = r + w;
  const net = r - w;
  const netPct = tot > 0 ? Math.round((net / tot) * 100) : null;
  const lastDays = ss.length ? Math.max(0, diffDays(ss[ss.length - 1].date.slice(0, 10), todayKey())) : 14;
  return { min, r, w, tot, net, netPct, lastDays, sessionsCount: ss.length };
}

function getTopicStrategicProfile(subj, topic) {
  const totalWeight = state.subjects.reduce((acc, s) => acc + s.weight, 0) || 100;
  const subjShare = (subj?.weight || 0) / totalWeight;
  const subjPctSum = (subj?.topics || []).reduce((acc, x) => acc + (x.pct || 0), 0) || 100;
  const internalPct = topic?.pct || 0;
  const normalizedInternalShare = internalPct / subjPctSum;
  const globalPct = subjShare * normalizedInternalShare * 100;

  const sample = topic?.sample || 0;
  const sampleFactor = sample > 0
    ? Math.min(1.25, 0.80 + Math.log10(sample + 1) * 0.18)
    : 1.0;

  const simBonus = Math.min(12, (topic?.simQ || 0) * 3.0);
  const incScore = Math.min(46, (globalPct * 8.5 + internalPct * 0.08) * sampleFactor + simBonus);
  const incMult = 1 + Math.min(0.35, (globalPct * 0.07) * sampleFactor);

  return { subjShare, internalPct, globalPct, sample, sampleFactor, simBonus, incScore, incMult };
}

function getDownstreamTrailValue(topicId) {
  const visited = new Set([topicId]);
  const queue = [{ id: topicId, depth: 0 }];
  let unlockCount = 0;
  let weightedGlobalPct = 0;
  const directUnlocks = [];

  while (queue.length) {
    const { id, depth } = queue.shift();
    if (depth >= 4) continue;
    state.subjects.forEach(s => {
      s.topics.forEach(t => {
        if (visited.has(t.id)) return;
        if ((t.prereqIds || []).includes(id)) {
          visited.add(t.id);
          if (!t.done) {
            unlockCount++;
            if (depth === 0) directUnlocks.push(t.name);
            const p = getTopicStrategicProfile(s, t);
            weightedGlobalPct += p.globalPct * Math.pow(0.68, depth);
          }
          queue.push({ id: t.id, depth: depth + 1 });
        }
      });
    });
  }
  return { unlockCount, weightedGlobalPct, directUnlocks };
}

function isTopicBaseSatisfied(topic) {
  if (topic.done) return true;
  const m = getTopicMetrics(topic.id);
  return (m.tot >= 15 && m.netPct !== null && m.netPct >= 70);
}

function getPrereqStatus(topic) {
  const ids = topic.prereqIds || [];
  if (!ids.length) return { status: 'unlocked', missing: [], inProgress: [], label: '🔓 Base Inicial' };

  const missing = [], inProgress = [];
  ids.forEach(pid => {
    const found = findTopicGlobal(pid);
    if (!found) return;
    const pt = found.topic;
    if (!isTopicBaseSatisfied(pt)) {
      const pm = getTopicMetrics(pt.id);
      if (pm.sessionsCount > 0 || pm.min > 0) inProgress.push(pt);
      else missing.push(pt);
    }
  });

  if (!missing.length && !inProgress.length) return { status: 'unlocked', missing: [], inProgress: [], label: '🔓 Liberado' };
  if (!missing.length && inProgress.length > 0) return { status: 'progress', missing: [], inProgress, label: `⏳ Em andamento: ${inProgress[0].name.slice(0, 32)}...` };
  return { status: 'locked', missing, inProgress, label: `🔒 Requer: ${missing[0].name.slice(0, 36)}...` };
}

function getSubjectMetrics(subj, sessionsSource = state.sessions) {
  const ss = sessionsSource.filter(s => s.subjId === subj.id);
  const min = ss.reduce((a, x) => a + x.min, 0);
  const r = ss.reduce((a, x) => a + x.r, 0);
  const w = ss.reduce((a, x) => a + x.w, 0);
  const tot = r + w;
  const net = r - w;
  const netPct = tot > 0 ? Math.round((net / tot) * 100) : null;
  const done = subj.topics.filter(t => t.done).length;
  const cov = Math.round((done / Math.max(1, subj.topics.length)) * 100);
  const daysSet = new Set(ss.map(s => s.date.slice(0, 10)));
  const essays = ss.filter(s => s.type === 'Redação' || s.essayScore !== null);
  const avgEssay = essays.length ? (essays.reduce((a, x) => a + (x.essayScore || 20), 0) / essays.length) : 0;

  let masteryPts = (ss.length * 22) + (done * 35) + (daysSet.size * 18) + (tot * 1.4) + Math.max(0, net) * 1.2;
  if (subj.id === 'red') masteryPts += essays.length * 75 + avgEssay * 4;
  if (netPct !== null && netPct >= 75) masteryPts += 65;
  masteryPts = Math.round(masteryPts);

  let rankIdx = 0;
  for (let i = 0; i < MASTERY_THRESHOLDS.length; i++) if (masteryPts >= MASTERY_THRESHOLDS[i]) rankIdx = i;
  const curTh = MASTERY_THRESHOLDS[rankIdx];
  const nxtTh = MASTERY_THRESHOLDS[rankIdx + 1] || null;
  const pctNext = nxtTh ? Math.min(100, Math.round(((masteryPts - curTh) / (nxtTh - curTh)) * 100)) : 100;

  return { min, r, w, tot, net, netPct, done, totalTopics: subj.topics.length, cov, days: daysSet.size, essays: essays.length, avgEssay, masteryPts, rankIdx, nxtTh, pctNext };
}

function computeQueue() {
  const dueMap = {};
  state.revisions.forEach(rv => {
    if (!rv.done && rv.due <= todayKey()) dueMap[rv.topicId] = (dueMap[rv.topicId] || 0) + 1;
  });

  const pinnedSet = new Set(state.pinnedTopics || []);
  const recentSubjs = state.sessions.slice(-5).map(s => s.subjId);
  const recentCounts = {};
  recentSubjs.forEach(id => { recentCounts[id] = (recentCounts[id] || 0) + 1; });

  const unlockedCandidates = [];
  state.subjects.forEach(subj => {
    const subjRecencyPen = (recentCounts[subj.id] || 0) * -9;
    const blockBonus = subj.block === 'Específicos' ? 6 : subj.block === 'Discursiva' ? 4 : 0;

    subj.topics.forEach((t, tIdx) => {
      const pre = getPrereqStatus(t);
      if (pre.status === 'locked') return;

      const m = getTopicMetrics(t.id);
      const tc = TIER_CFG[t.tier] || TIER_CFG.B;
      const prof = getTopicStrategicProfile(subj, t);
      const trail = !t.done ? getDownstreamTrailValue(t.id) : { unlockCount: 0, weightedGlobalPct: 0, directUnlocks: [] };

      const weightPart = subj.weight * 2.1 + blockBonus;
      const tierPart = tc.boost;
      const incPart = prof.incScore;
      const trailUnlockPart = Math.min(34, trail.weightedGlobalPct * 4.5 + Math.min(4, trail.unlockCount) * 3.5);
      const revPart = dueMap[t.id] ? 46 : 0;
      const pinBonus = pinnedSet.has(t.id) ? 70 : 0;

      let cebraspeRiskPart = 0;
      if (m.netPct === null) cebraspeRiskPart = t.done ? 4 : 18;
      else if (m.netPct < 0) cebraspeRiskPart = 55;
      else if (m.netPct < 60) cebraspeRiskPart = 36 + (60 - m.netPct) * 0.4;
      else if (m.netPct < 75) cebraspeRiskPart = (78 - m.netPct) * 0.9;

      const progressPenalty = pre.status === 'progress' ? -18 : 0;
      const donePen = (t.done && !revPart && !pinBonus && (m.netPct === null || m.netPct >= 75)) ? -40 : 0;
      const rlmPen = (subj.maintenanceMode && !revPart && !pinBonus && (m.netPct === null || m.netPct >= 60)) ? -14 : 0;
      const seqTieBreaker = Math.max(0, 8 - tIdx * 0.35);

      const score = Math.max(1, Math.round(
        weightPart + tierPart + incPart + trailUnlockPart + revPart + pinBonus + cebraspeRiskPart +
        progressPenalty + donePen + rlmPen + subjRecencyPen + seqTieBreaker
      ));

      const sampleTxt = prof.sample > 0 ? ` · amostra ${prof.sample}q` : '';
      const simTxt = t.simQ > 0 ? ` · ${t.simQ}q simulado` : '';
      let reason = '';
      if (pinBonus > 0) {
        reason = `📌 Fixado no topo da fila de atenção pós-sessão para reforço imediato.`;
      } else if (m.netPct !== null && m.netPct < 0) {
        reason = `⚠️ Nota Líquida negativa (${m.netPct}%). Revisar base antes de avançar.`;
      } else if (revPart > 0) {
        reason = `Revisão espaçada vencida — consolidar agora para proteger nota líquida.`;
      } else if (m.netPct !== null && m.netPct < 75) {
        reason = `Nota Líquida em ${m.netPct}% (meta ≥ 75%). Reforçar com bateria C/E.`;
      } else if (trail.unlockCount > 0 && trail.weightedGlobalPct >= 2.5) {
        reason = `Tópico-base: vale ~${prof.globalPct.toFixed(1).replace('.', ',')}% e destrava +${trail.unlockCount} dependente(s) (~${trail.weightedGlobalPct.toFixed(1).replace('.', ',')}% da prova${simTxt}).`;
      } else {
        reason = `Impacto global ~${prof.globalPct.toFixed(2).replace('.', ',')}% (${prof.internalPct.toFixed(1).replace('.', ',')}% em ${subj.short}, Peso ${subj.weight}${sampleTxt}${simTxt}).`;
      }

      unlockedCandidates.push({
        subj, topic: t, pre, prof, trail, score, reason,
        hasRev: revPart > 0,
        isPinned: pinBonus > 0,
        isRisk: m.netPct !== null && m.netPct < 50
      });
    });
  });

  unlockedCandidates.sort((a, b) => b.score - a.score);

  const out = [], seen = {};
  for (const item of unlockedCandidates) {
    const c = seen[item.subj.id] || 0;
    if (!item.isPinned && out.length < 4 && c >= 1) continue;
    if (c >= 2) continue;
    out.push(item); seen[item.subj.id] = c + 1;
    if (out.length >= 5) break;
  }
  return out;
}

function computeTopUnlockers(limit = 6) {
  const list = [];
  state.subjects.forEach(subj => {
    subj.topics.forEach(t => {
      if (t.done) return;
      const pre = getPrereqStatus(t);
      if (pre.status === 'locked') return;
      const trail = getDownstreamTrailValue(t.id);
      if (trail.unlockCount <= 0) return;
      const prof = getTopicStrategicProfile(subj, t);
      list.push({
        subj, topic: t, pre, prof, trail,
        unlockScore: trail.unlockCount * 15 + trail.weightedGlobalPct * 4 + subj.weight
      });
    });
  });
  list.sort((a, b) => b.unlockScore - a.unlockScore);
  return list.slice(0, limit);
}

// =========================================================================
// 7. HIGH-DETAIL 2D TACTICAL SVG AVATAR ENGINE (6 LAYERS)
// =========================================================================
function renderAvatarSVG(eq, viewBox = '0 0 440 320', full = true) {
  const defs = `<defs>
    <linearGradient id="skinGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#d8a482"/><stop offset="55%" stop-color="#e7b898"/><stop offset="100%" stop-color="#c9906e"/>
    </linearGradient>
    <linearGradient id="prfNavy" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1e3a8a"/><stop offset="55%" stop-color="#172554"/><stop offset="100%" stop-color="#0b132b"/>
    </linearGradient>
    <linearGradient id="tacticalDark" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1e293b"/><stop offset="60%" stop-color="#0f172a"/><stop offset="100%" stop-color="#040711"/>
    </linearGradient>
    <linearGradient id="khakiGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#8c734b"/><stop offset="100%" stop-color="#5c492d"/>
    </linearGradient>
    <linearGradient id="goldMetal" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fef08a"/><stop offset="45%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#92400e"/>
    </linearGradient>
    <linearGradient id="silverMetal" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f8fafc"/><stop offset="50%" stop-color="#94a3b8"/><stop offset="100%" stop-color="#475569"/>
    </linearGradient>
    <linearGradient id="gunMetal" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#475569"/><stop offset="50%" stop-color="#1e293b"/><stop offset="100%" stop-color="#090d16"/>
    </linearGradient>
    <linearGradient id="glassVisor" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.45"/><stop offset="50%" stop-color="#020617" stop-opacity="0.92"/><stop offset="100%" stop-color="#0f172a" stop-opacity="0.96"/>
    </linearGradient>
  </defs>`;

  const bg = {
    bg_quarto: `<rect width="440" height="320" fill="#080e1c"/><rect x="0" y="0" width="440" height="225" fill="#0c1528"/><rect x="235" y="28" width="175" height="98" rx="4" fill="#0f172a" stroke="#334155" stroke-width="2"/><rect x="242" y="35" width="161" height="84" fill="#071124"/><line x1="252" y1="52" x2="345" y2="52" stroke="#f59e0b" stroke-width="2"/><line x1="252" y1="66" x2="388" y2="66" stroke="#3b82f6" stroke-width="1.5"/><line x1="252" y1="79" x2="365" y2="79" stroke="#10b981" stroke-width="1.5"/><text x="322" y="106" text-anchor="middle" fill="#fbbf24" font-size="9" font-weight="900" letter-spacing="1">EDITAL PRF · CEBRASPE</text><rect x="230" y="182" width="195" height="10" rx="2" fill="#334155"/><rect x="248" y="192" width="10" height="33" fill="#1e293b"/><rect x="398" y="192" width="10" height="33" fill="#1e293b"/><rect x="275" y="142" width="76" height="40" rx="3" fill="#1e293b" stroke="#475569"/><rect x="280" y="146" width="66" height="30" fill="#0c4a6e"/><rect x="307" y="182" width="12" height="4" fill="#64748b"/><rect y="225" width="440" height="95" fill="#070c18"/><line x1="0" y1="225" x2="440" y2="225" stroke="#1e293b" stroke-width="2"/>`,
    bg_anprf: `<rect width="440" height="225" fill="#0b1d3a"/><rect x="210" y="95" width="215" height="130" fill="#162544" stroke="#283c63"/><rect x="225" y="112" width="42" height="24" fill="#0c4a6e"/><rect x="280" y="112" width="42" height="24" fill="#0c4a6e"/><rect x="335" y="112" width="42" height="24" fill="#0c4a6e"/><rect x="385" y="34" width="4" height="191" fill="#cbd5e1"/><rect x="323" y="38" width="62" height="38" fill="#15803d" stroke="#166534"/><polygon points="354,43 380,57 354,71 328,57" fill="#facc15"/><circle cx="354" cy="57" r="8" fill="#1d4ed8"/><text x="270" y="76" text-anchor="middle" fill="#fbbf24" font-size="11" font-weight="900" letter-spacing="1.2">UNIPRF · FLORIANÓPOLIS</text><rect y="225" width="440" height="95" fill="#111827"/>`,
    bg_posto: `<rect width="440" height="215" fill="#171936"/><circle cx="360" cy="138" r="34" fill="#f59e0b" opacity="0.22"/><circle cx="360" cy="138" r="20" fill="#fbbf24" opacity="0.65"/><path d="M225,130 L425,130 L415,146 L235,146 Z" fill="#1e3a8a" stroke="#f59e0b" stroke-width="1.5"/><rect x="255" y="146" width="12" height="69" fill="#334155"/><rect x="385" y="146" width="12" height="69" fill="#334155"/><rect x="285" y="156" width="80" height="59" fill="#0f172a" stroke="#3b82f6"/><text x="325" y="141" text-anchor="middle" fill="#fff" font-size="9" font-weight="900">POLÍCIA RODOVIÁRIA FEDERAL</text><rect y="215" width="440" height="105" fill="#0f172a"/><line x1="0" y1="268" x2="440" y2="268" stroke="#f59e0b" stroke-width="3" stroke-dasharray="22 14"/>`,
    bg_brasilia: `<rect width="440" height="220" fill="#0a1933"/><rect x="285" y="84" width="18" height="136" fill="#cbd5e1"/><rect x="309" y="84" width="18" height="136" fill="#94a3b8"/><path d="M225,220 A40,22 0 0,1 305,220 Z" fill="#e2e8f0"/><path d="M312,196 A40,22 0 0,0 392,196 Z" fill="#cbd5e1"/><rect x="215" y="205" width="190" height="15" fill="#1e293b"/><text x="310" y="64" text-anchor="middle" fill="#fbbf24" font-size="10" font-weight="900" letter-spacing="1">SEDE NACIONAL PRF · DF</text><rect y="220" width="440" height="100" fill="#0b1324"/>`,
    bg_hangar: `<rect width="440" height="320" fill="#060b16"/><path d="M18,220 L18,64 Q220,12 422,64 L422,220 Z" fill="#0e172a" stroke="#334155" stroke-width="2"/><line x1="18" y1="115" x2="422" y2="115" stroke="#1e293b" stroke-width="1.5"/><line x1="18" y1="168" x2="422" y2="168" stroke="#1e293b" stroke-width="1.5"/><text x="220" y="54" text-anchor="middle" fill="#22d3ee" font-size="11" font-weight="900" letter-spacing="1.4">DIVISÃO DE OPERAÇÕES AÉREAS · DOA</text><rect y="220" width="440" height="100" fill="#091020"/><line x1="0" y1="220" x2="440" y2="220" stroke="#f59e0b" stroke-width="2" stroke-dasharray="14 8"/>`,
    bg_streak30: `<rect width="440" height="320" fill="#040b18"/><rect width="440" height="220" fill="#071730"/><circle cx="330" cy="90" r="46" fill="#06b6d4" opacity="0.18"/><circle cx="330" cy="90" r="24" fill="#fbbf24" opacity="0.35"/><polygon points="220,220 270,110 390,110 430,220" fill="#0f2547" stroke="#06b6d4" stroke-width="2"/><text x="330" y="155" text-anchor="middle" fill="#fbbf24" font-size="11" font-weight="900" letter-spacing="1.5">ELITE 30 DIAS · PRF</text><rect y="220" width="440" height="100" fill="#060d1c"/><line x1="0" y1="220" x2="440" y2="220" stroke="#06b6d4" stroke-width="2"/>`
  }[eq.bg] || `<rect width="440" height="320" fill="#091122"/>`;

  const veh = {
    vh_foot: '',
    vh_sedan: `<g transform="translate(182,176)"><ellipse cx="122" cy="84" rx="112" ry="8" fill="#000" opacity="0.55"/><path d="M16,62 L40,34 L142,32 L182,50 L224,55 L228,74 L10,74 Z" fill="url(#prfNavy)" stroke="#60a5fa" stroke-width="1.4"/><polygon points="48,37 92,36 92,50 38,50" fill="#081226"/><polygon points="98,36 138,36 164,50 98,50" fill="#081226"/><rect x="12" y="58" width="214" height="7" fill="#f59e0b"/><rect x="12" y="65" width="214" height="3" fill="#ffffff"/><text x="118" y="56" text-anchor="middle" fill="#fff" font-size="8.5" font-weight="900" letter-spacing="1.5">PRF</text><rect x="86" y="26" width="16" height="6" rx="1.5" fill="#ef4444" class="giro-r"/><rect x="102" y="26" width="16" height="6" rx="1.5" fill="#3b82f6" class="giro-b"/><circle cx="54" cy="74" r="16" fill="#050811" stroke="#94a3b8" stroke-width="3"/><circle cx="54" cy="74" r="7" fill="#334155"/><circle cx="182" cy="74" r="16" fill="#050811" stroke="#94a3b8" stroke-width="3"/><circle cx="182" cy="74" r="7" fill="#334155"/></g>`,
    vh_moto: `<g transform="translate(222,178)"><ellipse cx="92" cy="82" rx="82" ry="7" fill="#000" opacity="0.55"/><circle cx="34" cy="66" r="18" fill="#050811" stroke="#94a3b8" stroke-width="3.5"/><circle cx="34" cy="66" r="8" fill="#334155"/><circle cx="150" cy="66" r="18" fill="#050811" stroke="#94a3b8" stroke-width="3.5"/><circle cx="150" cy="66" r="8" fill="#334155"/><line x1="115" y1="26" x2="150" y2="66" stroke="#cbd5e1" stroke-width="4"/><path d="M22,52 L56,36 L108,36 L134,54 L104,64 L44,64 Z" fill="url(#prfNavy)" stroke="#f59e0b" stroke-width="1.6"/><rect x="16" y="42" width="24" height="18" rx="3" fill="#f8fafc" stroke="#1e3a8a" stroke-width="1.5"/><text x="28" y="54" text-anchor="middle" fill="#1e3a8a" font-size="7" font-weight="900">PRF</text><path d="M110,26 L122,12 L127,15 L116,30 Z" fill="#38bdf8" opacity="0.7"/><circle cx="116" cy="24" r="4" fill="#ef4444" class="giro-r"/><circle cx="24" cy="36" r="4" fill="#3b82f6" class="giro-b"/></g>`,
    vh_suv: `<g transform="translate(176,160)"><ellipse cx="126" cy="98" rx="116" ry="9" fill="#000" opacity="0.6"/><path d="M16,74 L24,28 L158,26 L196,50 L232,56 L234,88 L12,88 Z" fill="url(#prfNavy)" stroke="#f59e0b" stroke-width="1.6"/><rect x="32" y="33" width="44" height="19" rx="2" fill="#081226"/><rect x="82" y="33" width="46" height="19" rx="2" fill="#081226"/><polygon points="134,33 156,33 184,52 134,52" fill="#081226"/><rect x="14" y="68" width="218" height="8" fill="#f59e0b"/><rect x="14" y="76" width="218" height="3" fill="#fff"/><text x="115" y="64" text-anchor="middle" fill="#fff" font-size="10" font-weight="900" letter-spacing="2">PRF</text><rect x="82" y="19" width="20" height="7" rx="2" fill="#ef4444" class="giro-r"/><rect x="102" y="19" width="20" height="7" rx="2" fill="#3b82f6" class="giro-b"/><circle cx="56" cy="88" r="18" fill="#050811" stroke="#cbd5e1" stroke-width="3.5"/><circle cx="56" cy="88" r="8" fill="#475569"/><circle cx="188" cy="88" r="18" fill="#050811" stroke="#cbd5e1" stroke-width="3.5"/><circle cx="188" cy="88" r="8" fill="#475569"/></g>`,
    vh_blindado: `<g transform="translate(172,152)"><ellipse cx="128" cy="106" rx="120" ry="9" fill="#000" opacity="0.65"/><polygon points="14,94 18,32 166,24 214,48 238,66 238,94" fill="url(#tacticalDark)" stroke="#64748b" stroke-width="2"/><rect x="34" y="38" width="36" height="14" fill="#020617" stroke="#475569"/><rect x="80" y="38" width="36" height="14" fill="#020617" stroke="#475569"/><polygon points="132,36 164,36 196,54 132,54" fill="#020617" stroke="#475569"/><rect x="16" y="74" width="220" height="7" fill="#f59e0b"/><text x="118" y="69" text-anchor="middle" fill="#fbbf24" font-size="10" font-weight="900" letter-spacing="1.5">GRR · BLINDADO PRF</text><circle cx="58" cy="96" r="20" fill="#030712" stroke="#94a3b8" stroke-width="4"/><circle cx="58" cy="96" r="9" fill="#334155"/><circle cx="190" cy="96" r="20" fill="#030712" stroke="#94a3b8" stroke-width="4"/><circle cx="190" cy="96" r="9" fill="#334155"/></g>`,
    vh_v8: `<g transform="translate(172,178)"><ellipse cx="128" cy="82" rx="120" ry="8" fill="#000" opacity="0.65"/><path d="M10,64 L36,44 L80,28 L156,28 L194,45 L236,52 L240,70 L8,70 Z" fill="url(#tacticalDark)" stroke="#f59e0b" stroke-width="2"/><polygon points="84,32 148,32 178,46 74,46" fill="#020617" stroke="#38bdf8" stroke-width="1"/><rect x="12" y="57" width="224" height="6" fill="#f59e0b"/><rect x="12" y="63" width="224" height="2.5" fill="#06b6d4"/><text x="126" y="55" text-anchor="middle" fill="#fbbf24" font-size="9" font-weight="900" letter-spacing="2">PRF INTERCEPTOR V8</text><rect x="104" y="22" width="16" height="5" fill="#ef4444" class="giro-r"/><rect x="120" y="22" width="16" height="5" fill="#06b6d4" class="giro-b"/><circle cx="56" cy="70" r="16" fill="#030712" stroke="#f59e0b" stroke-width="3"/><circle cx="56" cy="70" r="7" fill="#1e293b"/><circle cx="192" cy="70" r="16" fill="#030712" stroke="#f59e0b" stroke-width="3"/><circle cx="192" cy="70" r="7" fill="#1e293b"/></g>`
  }[eq.vehicle] || '';

  const outMap = {
    out_paisano: { shirt: '#334155', pants: '#1e293b', stripe: null, vest: false },
    out_cfp:     { shirt: '#1d4ed8', pants: '#0f172a', stripe: '#f59e0b', vest: false, cfp: true },
    out_adm:     { shirt: 'url(#prfNavy)', pants: '#0b132b', stripe: '#f59e0b', tie: true },
    out_tatico:  { shirt: 'url(#prfNavy)', pants: '#0f172a', stripe: '#f59e0b', vest: true, grr: false },
    out_grr:     { shirt: 'url(#khakiGrad)', pants: '#3f321e', stripe: '#f59e0b', vest: true, grr: true },
    out_gala:    { shirt: 'url(#prfNavy)', pants: '#090d16', stripe: '#fbbf24', gala: true }
  };
  const op = outMap[eq.outfit] || outMap.out_paisano;

  let outDetails = `<polygon points="96,136 112,148 128,136 122,132 112,140 102,132" fill="#091020" stroke="#475569" stroke-width="1"/><line x1="112" y1="148" x2="112" y2="216" stroke="#091020" stroke-width="1.3" opacity="0.6"/><path d="M58,148 L66,146 L66,158 L62,162 L58,158 Z" fill="#1e3a8a" stroke="#f59e0b" stroke-width="1"/><path d="M158,148 L166,146 L166,158 L162,162 L158,158 Z" fill="#1e3a8a" stroke="#f59e0b" stroke-width="1"/>`;
  if (op.stripe) outDetails += `<line x1="83" y1="224" x2="83" y2="282" stroke="${op.stripe}" stroke-width="2.5"/><line x1="141" y1="224" x2="141" y2="282" stroke="${op.stripe}" stroke-width="2.5"/>`;
  if (op.cfp) outDetails += `<text x="112" y="178" text-anchor="middle" fill="#fbbf24" font-size="9" font-weight="900">ALUNO PRF</text>`;
  if (op.tie) outDetails += `<polygon points="109,144 115,144 117,196 112,205 107,196" fill="#0f172a" stroke="#f59e0b" stroke-width="1"/><rect x="108" y="168" width="8" height="2" fill="#fbbf24"/>`;
  if (op.vest) outDetails += `<path d="M78,142 L94,142 L112,154 L130,142 L146,142 L144,214 L80,214 Z" fill="url(#tacticalDark)" stroke="${op.grr ? '#f59e0b' : '#475569'}" stroke-width="1.8"/><line x1="82" y1="176" x2="142" y2="176" stroke="#334155" stroke-width="2" stroke-dasharray="6 3"/><line x1="82" y1="186" x2="142" y2="186" stroke="#334155" stroke-width="2" stroke-dasharray="6 3"/><rect x="85" y="191" width="14" height="19" rx="2" fill="#1e293b" stroke="#475569"/><rect x="103" y="191" width="14" height="19" rx="2" fill="#1e293b" stroke="#475569"/><rect x="125" y="191" width="14" height="19" rx="2" fill="#1e293b" stroke="#475569"/><rect x="85" y="158" width="30" height="11" rx="2" fill="#090d16" stroke="#f59e0b" stroke-width="0.9"/><text x="100" y="166" text-anchor="middle" fill="#fbbf24" font-size="7.5" font-weight="900">${op.grr ? 'GRR · PRF' : 'PRF'}</text>`;
  if (op.gala) outDetails += `<rect x="64" y="136" width="24" height="8" rx="3" fill="url(#goldMetal)"/><rect x="136" y="136" width="24" height="8" rx="3" fill="url(#goldMetal)"/><polygon points="84,138 96,138 140,216 128,216" fill="url(#goldMetal)" opacity="0.9"/><circle cx="112" cy="162" r="2.5" fill="#fbbf24"/><circle cx="112" cy="176" r="2.5" fill="#fbbf24"/><circle cx="112" cy="190" r="2.5" fill="#fbbf24"/>`;

  const badge = {
    bd_est: `<g transform="translate(122,155)"><rect width="15" height="20" rx="2" fill="#f8fafc" stroke="#64748b"/><rect x="2" y="2" width="11" height="4" fill="#1d4ed8"/><circle cx="7.5" cy="11" r="3" fill="#94a3b8"/></g>`,
    bd_prata: `<g transform="translate(121,150)"><path d="M9,0 L18,4 L16,17 L9,22 L2,17 L0,4 Z" fill="url(#silverMetal)" stroke="#334155" stroke-width="1"/><circle cx="9" cy="10" r="4" fill="#1e3a8a"/></g>`,
    bd_const: `<g transform="translate(121,150)"><path d="M9,0 L18,4 L16,17 L9,22 L2,17 L0,4 Z" fill="#1d4ed8" stroke="url(#goldMetal)" stroke-width="1.5"/><polygon points="9,4 11,9 16,9 12,12 13,17 9,14 5,17 6,12 2,9 7,9" fill="#fbbf24"/></g>`,
    bd_14133: `<g transform="translate(121,152)"><rect x="1" y="0" width="16" height="6" fill="#1d4ed8"/><rect x="6" y="0" width="6" height="6" fill="#facc15"/><circle cx="9" cy="13" r="7" fill="url(#goldMetal)" stroke="#78350f"/></g>`,
    bd_ouro: `<g transform="translate(120,149)"><path d="M10,0 L20,5 L18,18 L10,24 L2,18 L0,5 Z" fill="url(#goldMetal)" stroke="#78350f" stroke-width="1.2"/><circle cx="10" cy="11" r="4.5" fill="#1e3a8a" stroke="#fff" stroke-width="0.8"/></g>`,
    bd_estrela: `<g transform="translate(119,148)"><polygon points="11,0 14,8 22,8 16,13 18,21 11,16 4,21 6,13 0,8 8,8" fill="url(#goldMetal)" stroke="#06b6d4" stroke-width="1.2"/><circle cx="11" cy="11" r="3.5" fill="#1d4ed8"/></g>`,
    bd_streak7: `<g transform="translate(120,150)"><circle cx="10" cy="11" r="9" fill="#0f172a" stroke="#f59e0b" stroke-width="1.8"/><text x="10" y="14" text-anchor="middle" fill="#fbbf24" font-size="8" font-weight="900">7d</text></g>`
  }[eq.badge] || '';

  const head = {
    hd_none: '',
    hd_bone: `<g><path d="M84,92 C84,68 140,68 140,92 Z" fill="url(#prfNavy)" stroke="#f59e0b" stroke-width="1.2"/><rect x="82" y="90" width="66" height="7" rx="3" fill="#0f172a"/><rect x="104" y="76" width="16" height="8" rx="2" fill="#f59e0b"/></g>`,
    hd_oculos: `<g><rect x="90" y="99" width="18" height="10" rx="3" fill="url(#glassVisor)" stroke="#94a3b8" stroke-width="1.5"/><rect x="116" y="99" width="18" height="10" rx="3" fill="url(#glassVisor)" stroke="#94a3b8" stroke-width="1.5"/><line x1="108" y1="103" x2="116" y2="103" stroke="#cbd5e1" stroke-width="2"/><line x1="93" y1="101" x2="101" y2="106" stroke="#fff" stroke-width="1" opacity="0.5"/></g>`,
    hd_boina: `<g><path d="M82,92 C82,66 146,64 142,92 Z" fill="#0f172a" stroke="#f59e0b" stroke-width="1.4"/><circle cx="126" cy="82" r="4.5" fill="url(#goldMetal)"/><path d="M84,102 L84,114 L92,116" fill="none" stroke="#64748b" stroke-width="2.2"/></g>`,
    hd_nvg: `<g><path d="M80,98 C80,62 144,62 144,98 L140,104 L84,104 Z" fill="url(#tacticalDark)" stroke="#64748b" stroke-width="2"/><rect x="88" y="85" width="11" height="16" rx="3" fill="#050811" stroke="#22c55e" stroke-width="1.3"/><rect x="101" y="85" width="10" height="16" rx="3" fill="#050811" stroke="#22c55e" stroke-width="1.3"/><rect x="113" y="85" width="10" height="16" rx="3" fill="#050811" stroke="#22c55e" stroke-width="1.3"/><rect x="125" y="85" width="11" height="16" rx="3" fill="#050811" stroke="#22c55e" stroke-width="1.3"/><circle cx="93.5" cy="93" r="2.5" fill="#22c55e" opacity="0.7"/><circle cx="130.5" cy="93" r="2.5" fill="#22c55e" opacity="0.7"/></g>`,
    hd_aura: `<g><path d="M80,88 L144,88 L138,70 L86,70 Z" fill="url(#prfNavy)" stroke="url(#goldMetal)" stroke-width="1.6"/><rect x="82" y="88" width="64" height="6" rx="2" fill="#050811"/><rect x="86" y="84" width="52" height="4" fill="url(#goldMetal)"/><circle cx="112" cy="78" r="5" fill="url(#goldMetal)"/></g>`,
    hd_streak14: `<g><path d="M84,95 L140,95 L138,108 L86,108 Z" fill="url(#glassVisor)" stroke="#06b6d4" stroke-width="1.8"/><line x1="90" y1="101" x2="134" y2="101" stroke="#22d3ee" stroke-width="1.5" opacity="0.8"/></g>`
  }[eq.head] || '';

  const weapon = {
    wp_book: `<g transform="translate(138,175) rotate(-7)"><rect width="34" height="45" rx="3" fill="url(#prfNavy)" stroke="url(#goldMetal)" stroke-width="1.6"/><rect x="4" y="0" width="3" height="45" fill="#f59e0b"/><rect x="10" y="8" width="20" height="8" rx="1" fill="#f59e0b"/><text x="20" y="30" text-anchor="middle" fill="#fff" font-size="6.5" font-weight="900">CF/88</text></g>`,
    wp_tablet: `<g transform="translate(138,175) rotate(-5)"><rect width="38" height="48" rx="4" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/><rect x="4" y="5" width="30" height="38" fill="#082f49"/><line x1="8" y1="12" x2="28" y2="12" stroke="#22d3ee" stroke-width="1.5"/><line x1="8" y1="18" x2="30" y2="18" stroke="#38bdf8" stroke-width="1.2"/><line x1="8" y1="24" x2="24" y2="24" stroke="#f59e0b" stroke-width="1.2"/><text x="19" y="37" text-anchor="middle" fill="#fbbf24" font-size="6" font-weight="900">SEI · PRF</text></g>`,
    wp_pistol: `<g transform="translate(144,194)"><rect x="0" y="0" width="38" height="10" rx="2" fill="url(#gunMetal)" stroke="#94a3b8" stroke-width="1"/><line x1="6" y1="3" x2="26" y2="3" stroke="#cbd5e1" stroke-width="1"/><rect x="34" y="2" width="6" height="6" fill="#090d16"/><rect x="4" y="10" width="11" height="18" rx="2" fill="#0f172a" stroke="#475569" transform="rotate(14 4 10)"/><path d="M15,10 L22,10 L20,16 L14,16" fill="none" stroke="#94a3b8" stroke-width="1.2"/></g>`,
    wp_shield: `<g transform="translate(135,148)"><rect width="42" height="76" rx="7" fill="url(#tacticalDark)" stroke="#3b82f6" stroke-width="2.2"/><rect x="7" y="10" width="28" height="12" rx="2" fill="url(#glassVisor)" stroke="#38bdf8" stroke-width="1.2"/><rect x="6" y="34" width="30" height="4" fill="#f59e0b"/><text x="21" y="52" text-anchor="middle" fill="#fff" font-size="10" font-weight="900" letter-spacing="1">PRF</text><circle cx="8" cy="8" r="1.5" fill="#94a3b8"/><circle cx="34" cy="8" r="1.5" fill="#94a3b8"/><circle cx="8" cy="68" r="1.5" fill="#94a3b8"/><circle cx="34" cy="68" r="1.5" fill="#94a3b8"/></g>`,
    wp_carbine: `<g transform="translate(96,184) rotate(-14)"><polygon points="0,6 22,8 22,16 0,21" fill="#0f172a" stroke="#475569"/><rect x="22" y="7" width="56" height="11" rx="2" fill="url(#gunMetal)" stroke="#06b6d4" stroke-width="1.1"/><line x1="26" y1="6" x2="76" y2="6" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="3 2"/><rect x="42" y="0" width="16" height="6" rx="1" fill="#1e293b" stroke="#38bdf8"/><rect x="78" y="10" width="32" height="4" fill="#334155"/><rect x="110" y="9" width="7" height="6" fill="#090d16"/><path d="M52,18 L62,18 L66,38 L55,39 Z" fill="#1e293b" stroke="#475569"/><rect x="36" y="18" width="9" height="16" rx="2" fill="#090d16" transform="rotate(15 36 18)"/></g>`,
    wp_sniper: `<g transform="translate(86,180) rotate(-11)"><polygon points="0,7 26,9 26,17 0,23" fill="#1e293b" stroke="#f59e0b"/><rect x="26" y="8" width="66" height="10" rx="2" fill="url(#tacticalDark)" stroke="#f59e0b" stroke-width="1.2"/><rect x="40" y="-2" width="44" height="8" rx="3" fill="#0f172a" stroke="#06b6d4" stroke-width="1.3"/><rect x="92" y="11" width="44" height="4" fill="#475569"/><rect x="136" y="9" width="9" height="8" fill="#090d16"/><line x1="86" y1="18" x2="94" y2="32" stroke="#94a3b8" stroke-width="2"/><line x1="84" y1="18" x2="78" y2="32" stroke="#94a3b8" stroke-width="2"/></g>`
  }[eq.weapon] || '';

  return `<svg viewBox="${viewBox}" style="width:100%;height:100%;display:block" xmlns="http://www.w3.org/2000/svg">
    ${defs}
    ${full ? bg : '<rect width="440" height="320" fill="#091020"/>'}
    ${full ? veh : ''}
    <g class="${full ? 'avatar-idle' : ''}">
      ${full ? '<ellipse cx="112" cy="296" rx="52" ry="10" fill="#000" opacity="0.55"/>' : ''}
      <rect x="84" y="218" width="23" height="68" rx="5" fill="${op.pants}" stroke="#1e293b"/>
      <rect x="117" y="218" width="23" height="68" rx="5" fill="${op.pants}" stroke="#1e293b"/>
      <path d="M80,276 L109,276 L110,292 L78,292 Z" fill="#050811" stroke="#334155"/>
      <path d="M115,276 L144,276 L146,292 L114,292 Z" fill="#050811" stroke="#334155"/>
      <rect x="56" y="140" width="19" height="72" rx="8" fill="${op.shirt}" stroke="#1e293b"/>
      <rect x="149" y="140" width="19" height="72" rx="8" fill="${op.shirt}" stroke="#1e293b"/>
      <circle cx="65.5" cy="214" r="7.5" fill="url(#skinGrad)"/>
      <circle cx="158.5" cy="214" r="7.5" fill="url(#skinGrad)"/>
      <path d="M72,138 C72,132 152,132 152,138 L147,224 L77,224 Z" fill="${op.shirt}" stroke="#334155" stroke-width="1.2"/>
      <rect x="76" y="213" width="72" height="11" rx="2" fill="#050811" stroke="#475569"/>
      <rect x="81" y="212" width="12" height="13" rx="2" fill="#1e293b" stroke="#64748b"/>
      <rect x="131" y="212" width="12" height="13" rx="2" fill="#1e293b" stroke="#64748b"/>
      <rect x="104" y="213" width="16" height="11" rx="2" fill="url(#goldMetal)"/>
      ${outDetails}${badge}
      <rect x="103" y="122" width="18" height="18" rx="5" fill="url(#skinGrad)"/>
      <rect x="87" y="75" width="50" height="55" rx="23" fill="url(#skinGrad)" stroke="#b8815f" stroke-width="0.8"/>
      ${eq.head !== 'hd_nvg' ? '<path d="M85,94 C85,69 139,69 139,94 C130,83 94,83 85,94 Z" fill="#1c1917"/>' : ''}
      <line x1="95" y1="98" x2="104" y2="99" stroke="#1c1917" stroke-width="2" stroke-linecap="round"/>
      <line x1="120" y1="99" x2="129" y2="98" stroke="#1c1917" stroke-width="2" stroke-linecap="round"/>
      <circle cx="100" cy="104" r="2.6" fill="#0f172a"/><circle cx="124" cy="104" r="2.6" fill="#0f172a"/>
      <path d="M105,117 Q112,121 119,117" fill="none" stroke="#854d37" stroke-width="2" stroke-linecap="round"/>
      ${head}${weapon}
    </g>
  </svg>`;
}

// =========================================================================
// 8. ACTIONS: SESSIONS, POST-SESSION MODE, MISSIONS, TITLES, STORE, DEMO
// =========================================================================
function calcRewards(subj, topic, min, type, r, w, done, essayScore) {
  const tier = topic?.tier || 'B';
  const tMult = (TIER_CFG[tier] || TIER_CFG.B).mult;
  const prof = getTopicStrategicProfile(subj, topic);
  const incMult = prof.incMult;
  const boost = state.xpBoosterLeft > 0 ? 2.0 : 1.0;
  const net = r - w;
  const tot = r + w;
  const netPct = tot > 0 ? Math.round((net / tot) * 100) : 0;
  const cleanHit = tot >= 10 && netPct >= 60;
  const baseXp = (min * 2.5) + (tot * 4) + (Math.max(0, net) * 3) + (type === 'Redação' ? 150 : 0) + (done ? 100 : 0) + (essayScore ? essayScore * 4 : 0);
  const xp = Math.round(baseXp * tMult * incMult * boost);
  const cr = Math.max(15, Math.round(((min * 0.7) + Math.max(0, net) * 1.5 + (type === 'Redação' ? 70 : 0) + (done ? 40 : 0)) * tMult * incMult)) + (cleanHit ? 30 : 0);
  return { xp, cr, tMult, incMult, boost, net, tot, netPct, cleanHit, prof };
}

function awardXP(xpGain, crGain, toastTitle) {
  const oldLvl = getLevelInfo(state.xp).lvl;
  state.xp += xpGain;
  state.credits += crGain;
  const newInfo = getLevelInfo(state.xp);
  saveState();

  showToast(toastTitle, `+${xpGain} XP · +${crGain} Créditos PRF`);
  if (newInfo.lvl > oldLvl) {
    burstParticles('#f59e0b');
    openCelebrate('🎖️', 'LEVEL UP!', `Nível ${newInfo.lvl} — ${newInfo.rank}`, `Você subiu para o Nível ${newInfo.lvl}! Resgate novas recompensas em Missões & Passe.`);
  }
}

function checkNewTitles() {
  for (const s of state.subjects) {
    const m = getSubjectMetrics(s);
    const prev = state.unlockedTitleRanks[s.id] || 0;
    if (m.rankIdx > prev) {
      state.unlockedTitleRanks[s.id] = m.rankIdx;
      const titleName = TITLE_TRACKS[s.id][m.rankIdx];
      saveState();
      burstParticles('#a855f7');
      openCelebrate('🏅', 'NOVO TÍTULO DESBLOQUEADO!', titleName, `Você alcançou o Nível ${m.rankIdx + 1}/6 em ${s.short}! Acesse "Títulos" para equipar no HUD.`);
      break;
    }
  }
}

function togglePostSessionConfig() {
  const box = document.getElementById('post-session-settings');
  if (!box) return;
  const open = box.style.display === 'none';
  box.style.display = open ? 'block' : 'none';
  if (open) {
    document.getElementById('cfg-min-net').value = state.postSessionCfg?.minNetPct ?? 60;
    document.getElementById('cfg-max-wrong').value = state.postSessionCfg?.maxWrong ?? 4;
  }
}

function savePostSessionConfig() {
  const minNet = parseInt(document.getElementById('cfg-min-net').value, 10);
  const maxW = parseInt(document.getElementById('cfg-max-wrong').value, 10);
  state.postSessionCfg = {
    minNetPct: Number.isFinite(minNet) ? Math.max(-100, Math.min(100, minNet)) : 60,
    maxWrong: Number.isFinite(maxW) ? Math.max(1, Math.min(100, maxW)) : 4
  };
  saveState();
  showToast('⚙️ Gatilho Salvo', `Alerta se líq. < ${state.postSessionCfg.minNetPct}% ou erradas ≥ ${state.postSessionCfg.maxWrong}.`);
}

function openPostSessionModal(subj, topic, r, w, net, netPct) {
  lastPostSessionCtx = { subjId: subj.id, subjShort: subj.short, topicId: topic.id, topicName: topic.name };
  document.getElementById('ps-stat-pill').textContent = `${r}C / ${w}E · Líq: ${net} (${netPct}%)`;
  document.getElementById('ps-topic-title').textContent = `${subj.short}: ${topic.name}`;
  document.getElementById('ps-summary').textContent = `Desempenho abaixo do limite configurado (meta ≥ ${state.postSessionCfg.minNetPct}% líq. e < ${state.postSessionCfg.maxWrong} erros). Escolha uma ação imediata:`;
  document.getElementById('modal-post-session').classList.add('open');
}

function postSessionScheduleRev(days) {
  if (!lastPostSessionCtx) return;
  state.revisions.push({
    id: `rv_ps_${Date.now()}_${days}`,
    subjId: lastPostSessionCtx.subjId,
    topicId: lastPostSessionCtx.topicId,
    topicName: lastPostSessionCtx.topicName,
    stage: days === 1 ? '24h (Reforço)' : `${days}d (Reforço)`,
    due: toKey(addDays(new Date(), days)),
    done: false
  });
  saveState();
  closeModal('modal-post-session');
  renderAll();
  showToast('🧠 Revisão Curta Agendada', `Marcada para daqui a ${days === 1 ? '24h' : days + ' dias'}.`);
}

function postSessionBoostTopic() {
  if (!lastPostSessionCtx) return;
  const arr = state.pinnedTopics || [];
  if (!arr.includes(lastPostSessionCtx.topicId)) {
    state.pinnedTopics = [lastPostSessionCtx.topicId, ...arr].slice(0, 5);
  }
  saveState();
  closeModal('modal-post-session');
  renderAll();
  showToast('📌 Enviado ao Topo da Fila', `${lastPostSessionCtx.subjShort} priorizado em "Hoje".`);
}

function unpinTopic(topicId) {
  state.pinnedTopics = (state.pinnedTopics || []).filter(id => id !== topicId);
  saveState();
  renderToday();
  showToast('📌 Removido do Topo', 'O tópico voltou à ordenação padrão.');
}

function submitSession(e) {
  e.preventDefault();
  const subjId = document.getElementById('log-subject').value;
  const topicId = document.getElementById('log-topic').value;
  const min = parseInt(document.getElementById('log-min').value, 10) || 1;
  const type = document.getElementById('log-type').value;
  const r = parseInt(document.getElementById('log-right').value, 10) || 0;
  const w = parseInt(document.getElementById('log-wrong').value, 10) || 0;
  const done = document.getElementById('log-done').checked;
  const essayRaw = document.getElementById('log-essay-score').value;
  const essayScore = (subjId === 'red' && essayRaw !== '') ? parseFloat(essayRaw) : null;

  const subj = state.subjects.find(s => s.id === subjId);
  const topic = subj?.topics.find(t => t.id === topicId);
  if (!subj || !topic) return;

  const rew = calcRewards(subj, topic, min, type, r, w, done, essayScore);
  if (state.xpBoosterLeft > 0) state.xpBoosterLeft--;

  const now = new Date();
  state.sessions.push({
    id: 's_' + Date.now(), subjId, topicId, topicName: topic.name, type, min, r, w, essayScore,
    xp: rew.xp, cr: rew.cr, date: now.toISOString(), isReal: true
  });
  if (done) {
    topic.done = true;
    state.pinnedTopics = (state.pinnedTopics || []).filter(id => id !== topicId);
  }

  const revs = (TIER_CFG[topic.tier] || TIER_CFG.B).revs;
  revs.forEach(d => {
    state.revisions.push({
      id: `rv_${Date.now()}_${d}_${Math.random().toString(36).slice(2,5)}`,
      subjId, topicId, topicName: topic.name,
      stage: d === 1 ? '24h' : `${d}d`,
      due: toKey(addDays(now, d)), done: false
    });
  });

  awardXP(rew.xp, rew.cr, `✅ Sessão Registrada (${subj.short})`);
  checkNewTitles();
  checkConsistencyRewards();

  const cfg = state.postSessionCfg || { minNetPct: 60, maxWrong: 4 };
  const needsPostAlert = rew.tot > 0 && (rew.netPct < cfg.minNetPct || w >= cfg.maxWrong);

  document.getElementById('log-right').value = 0;
  document.getElementById('log-wrong').value = 0;
  document.getElementById('log-essay-score').value = '';
  document.getElementById('log-done').checked = false;
  resetTimer();
  renderAll();

  if (needsPostAlert) {
    openPostSessionModal(subj, topic, r, w, rew.net, rew.netPct);
  }
}

function getMissions() {
  const tk = todayKey();
  const wk = tk.slice(0, 7) + '-W' + Math.ceil(new Date().getDate() / 7);
  const todayS = state.sessions.filter(s => s.date.slice(0, 10) === tk);
  const tierSHit = todayS.filter(s => {
    const sb = state.subjects.find(x => x.id === s.subjId);
    const tp = sb?.topics.find(x => x.id === s.topicId);
    return tp?.tier === 'S';
  }).length;
  const qToday = todayS.reduce((a, x) => a + x.r + x.w, 0);
  const netToday = todayS.reduce((a, x) => a + (x.r - x.w), 0);
  const revDoneToday = state.revisions.filter(r => r.done && r.doneDate === tk).length;
  const weekStart = toKey(addDays(new Date(), -6));
  const essaysWeek = state.sessions.filter(s => s.date.slice(0, 10) >= weekStart && (s.subjId === 'red' || s.type === 'Redação')).length;

  return [
    { key: `m1_${tk}`, title: 'Ataque Tier S Liberado', desc: 'Estudar 1 tópico Tier S com base desbloqueada hoje', cur: tierSHit, target: 1, xp: 100, cr: 60 },
    { key: `m2_${tk}`, title: 'Bateria Cebraspe Positiva', desc: 'Resolver 30 questões hoje com Nota Líquida > 0', cur: netToday > 0 ? qToday : Math.min(qToday, 29), target: 30, xp: 130, cr: 80 },
    { key: `m3_${tk}`, title: 'Zerar Revisões do Dia', desc: 'Concluir pelo menos 1 revisão espaçada hoje', cur: revDoneToday, target: 1, xp: 80, cr: 50 },
    { key: `m4_${wk}`, title: 'Entrega de Redação Semanal', desc: 'Entregar 1 Redação Discursiva na semana', cur: essaysWeek, target: 1, xp: 220, cr: 150 }
  ];
}

function claimMission(key, xp, cr, title) {
  if (state.claimedMissions[key]) return;
  state.claimedMissions[key] = true;
  burstParticles('#10b981');
  awardXP(xp, cr, `🎖️ Missão Concluída: ${title}`);
  renderAll();
}

function equipTitle(subjId, rankIdx) {
  state.equippedTitle = { subjId, rankIdx };
  saveState();
  showToast('🏅 Título Equipado!', `${TITLE_TRACKS[subjId][rankIdx]} agora aparece no seu HUD.`);
  renderAll();
}

function buyOrEquip(itemId) {
  const it = CATALOG.find(c => c.id === itemId);
  if (!it) return;
  if (state.owned.includes(itemId)) {
    state.equipped[it.cat] = itemId;
    saveState();
    showToast('🪖 Equipado!', it.name);
    renderAll();
    return;
  }
  if (it.streakReq) {
    showToast('🔒 Item de Constância', `Desbloqueado apenas ao atingir ${it.streakReq} dias seguidos de estudo (30m+/dia).`);
    return;
  }
  if (state.credits < it.price) {
    showToast('Créditos insuficientes', `Faltam ${it.price - state.credits} C para ${it.name}.`);
    return;
  }
  state.credits -= it.price;
  state.owned.push(itemId);
  state.equipped[it.cat] = it.id;
  saveState();
  burstParticles('#f59e0b');
  showToast('🪙 Compra Confirmada!', `${it.name} equipado no avatar.`);
  renderAll();
}

function claimBP(lvl) {
  const curLvl = getLevelInfo(state.xp).lvl;
  if (lvl > curLvl || state.claimedBP.includes(lvl)) return;
  const b = BATTLE_PASS.find(x => x.lvl === lvl);
  state.claimedBP.push(lvl);
  if (b.type === 'credits') state.credits += b.credits;
  else if (b.type === 'booster') { state.xpBoosterLeft += 3; state.credits += b.credits; }
  else if (b.type === 'item') {
    if (!state.owned.includes(b.itemId)) state.owned.push(b.itemId);
    const it = CATALOG.find(c => c.id === b.itemId);
    if (it) state.equipped[it.cat] = it.id;
  } else if (b.type === 'bundle') {
    state.credits += b.credits;
    b.items.forEach(id => {
      if (!state.owned.includes(id)) state.owned.push(id);
      const it = CATALOG.find(c => c.id === id);
      if (it) state.equipped[it.cat] = it.id;
    });
  }
  saveState();
  burstParticles('#f59e0b');
  showToast(`🎁 Tier ${lvl} Resgatado!`, b.label);
  renderAll();
}

function claimAllBP() {
  const curLvl = getLevelInfo(state.xp).lvl;
  let n = 0;
  BATTLE_PASS.forEach(b => {
    if (b.lvl <= curLvl && !state.claimedBP.includes(b.lvl)) {
      state.claimedBP.push(b.lvl);
      if (b.credits) state.credits += b.credits;
      if (b.type === 'booster') state.xpBoosterLeft += 3;
      if (b.itemId && !state.owned.includes(b.itemId)) state.owned.push(b.itemId);
      if (b.items) b.items.forEach(id => { if (!state.owned.includes(id)) state.owned.push(id); });
      n++;
    }
  });
  saveState();
  if (n > 0) { burstParticles('#06b6d4'); showToast(`🎁 ${n} Tiers Resgatados!`, 'Confira seus itens em Avatar & Loja.'); renderAll(); }
  else showToast('Tudo em dia', 'Nenhuma recompensa pendente.');
}

function completeRev(id) {
  const rv = state.revisions.find(x => x.id === id);
  if (!rv || rv.done) return;
  rv.done = true; rv.doneDate = todayKey();
  awardXP(50, 25, `🧠 Revisão ${rv.stage} Concluída`);
  renderAll();
}

function simulateDemo() {
  const now = new Date();
  const demoSessions = [
    { s: 'port',  t: 'port_2',  type: 'Questões Cebraspe', d: 5, m: 55, r: 28, w: 4, done: true },
    { s: 'port',  t: 'port_3',  type: 'Questões Cebraspe', d: 4, m: 50, r: 25, w: 4, done: true },
    { s: 'lprf1', t: 'lprf1_1', type: 'Questões Cebraspe', d: 4, m: 45, r: 24, w: 2, done: true },
    { s: 'etica', t: 'etica_1', type: 'Questões Cebraspe', d: 3, m: 45, r: 26, w: 3, done: true },
    { s: 'dadm',  t: 'dadm_1',  type: 'Questões Cebraspe', d: 3, m: 60, r: 30, w: 4, done: true },
    { s: 'dadm',  t: 'dadm_4',  type: 'Questões Cebraspe', d: 2, m: 55, r: 26, w: 4, done: true },
    { s: 'dadm',  t: 'dadm_5',  type: 'Questões Cebraspe', d: 0, m: 65, r: 31, w: 5, done: true },
    { s: 'dcon',  t: 'dcon_1',  type: 'Questões Cebraspe', d: 3, m: 50, r: 24, w: 3, done: true },
    { s: 'dcon',  t: 'dcon_9',  type: 'Questões Cebraspe', d: 1, m: 65, r: 30, w: 4, done: true },
    { s: 'red',   t: 'red_0',   type: 'Teoria', d: 4, m: 30, r: 0, w: 0, done: true },
    { s: 'red',   t: 'red_1',   type: 'Redação', d: 1, m: 75, r: 0, w: 0, done: true, es: 26.5 },
    { s: 'adm',   t: 'adm_1',   type: 'Questões Cebraspe', d: 2, m: 45, r: 21, w: 3, done: true },
    { s: 'arq',   t: 'arq_1',   type: 'Questões Cebraspe', d: 2, m: 50, r: 23, w: 3, done: true },
    { s: 'info',  t: 'info_1',  type: 'Questões Cebraspe', d: 1, m: 40, r: 20, w: 2, done: true }
  ];

  let totXp = 0, totCr = 480;
  demoSessions.forEach((ds, i) => {
    const sb = state.subjects.find(x => x.id === ds.s);
    const tp = sb?.topics.find(x => x.id === ds.t);
    if (!sb || !tp) return;
    const rew = calcRewards(sb, tp, ds.m, ds.type, ds.r, ds.w, ds.done, ds.es || null);
    state.sessions.push({
      id: `demo_${Date.now()}_${i}`, subjId: ds.s, topicId: ds.t, topicName: tp.name,
      type: ds.type, min: ds.m, r: ds.r, w: ds.w, essayScore: ds.es || null,
      xp: rew.xp, cr: rew.cr, date: addDays(now, -ds.d).toISOString(), isReal: true
    });
    if (ds.done) tp.done = true;
    totXp += rew.xp; totCr += rew.cr;
  });

  state.revisions.push(
    { id: 'rv_d1', subjId: 'dadm', topicId: 'dadm_5', topicName: '5. Ato administrativo', stage: '24h', due: todayKey(), done: false },
    { id: 'rv_d2', subjId: 'dcon', topicId: 'dcon_9', topicName: '9. Organização do Estado (Art. 18 ao 36)', stage: '7d', due: toKey(addDays(now, -1)), done: false }
  );

  state.subjects.forEach(s => {
    const m = getSubjectMetrics(s);
    state.unlockedTitleRanks[s.id] = Math.max(state.unlockedTitleRanks[s.id] || 0, m.rankIdx);
  });
  state.equippedTitle = { subjId: 'dadm', rankIdx: state.unlockedTitleRanks.dadm || 2 };

  awardXP(totXp, totCr, '⚡ Progresso Demo Injetado!');
  checkConsistencyRewards();
  renderAll();
}

// =========================================================================
// 8B. ANALYTICS ENGINE: BOTTLENECKS, BASE VS NOISE, MODES, ROI & RADAR
// =========================================================================
function buildPreviewAnalyticsData() {
  const now = new Date();
  const sampleSessions = [
    { id: 'sim_1', subjId: 'port', topicId: 'port_14', topicName: '14. Compreensão e interpretação de textos', type: 'Questões Cebraspe', min: 70, r: 26, w: 12, essayScore: null, date: addDays(now, -5).toISOString(), isSim: true },
    { id: 'sim_2', subjId: 'port', topicId: 'port_12', topicName: '12. Mecanismos de coesão textuais. Reescrita de frases e parágrafos. Reorganização de orações e períodos', type: 'Teoria', min: 95, r: 12, w: 8, essayScore: null, date: addDays(now, -3).toISOString(), isSim: true },
    { id: 'sim_3', subjId: 'port', topicId: 'port_11', topicName: '11. Regência Verbal, Nominal e Crase', type: 'Revisão', min: 40, r: 16, w: 4, essayScore: null, date: addDays(now, -1).toISOString(), isSim: true },
    { id: 'sim_4', subjId: 'red', topicId: 'red_1', topicName: '1. Teoria Geral da Produção Textual - Aspectos Estruturais', type: 'Redação', min: 80, r: 0, w: 0, essayScore: 22.5, date: addDays(now, -4).toISOString(), isSim: true },
    { id: 'sim_5', subjId: 'red', topicId: 'red_5', topicName: '5. Rodada de Temas', type: 'Redação', min: 85, r: 0, w: 0, essayScore: 26.0, date: addDays(now, -1).toISOString(), isSim: true },
    { id: 'sim_6', subjId: 'dadm', topicId: 'dadm_5', topicName: '5. Ato administrativo', type: 'Questões Cebraspe', min: 65, r: 22, w: 10, essayScore: null, date: addDays(now, -4).toISOString(), isSim: true },
    { id: 'sim_7', subjId: 'dadm', topicId: 'dadm_6', topicName: '6. Licitações e Contratos Administrativos. Lei nº 14.133/2021 (licitações - parte 1)', type: 'Teoria', min: 110, r: 8, w: 7, essayScore: null, date: addDays(now, -2).toISOString(), isSim: true },
    { id: 'sim_8', subjId: 'dadm', topicId: 'dadm_1', topicName: '1. Princípios básicos da administração', type: 'Revisão', min: 30, r: 18, w: 2, essayScore: null, date: addDays(now, -1).toISOString(), isSim: true },
    { id: 'sim_9', subjId: 'dcon', topicId: 'dcon_4', topicName: '4. Direitos e deveres individuais e coletivos', type: 'Questões Cebraspe', min: 60, r: 24, w: 6, essayScore: null, date: addDays(now, -3).toISOString(), isSim: true },
    { id: 'sim_10', subjId: 'dcon', topicId: 'dcon_9', topicName: '9. Organização do Estado (Art. 18 ao 36)', type: 'Questões Cebraspe', min: 55, r: 14, w: 12, essayScore: null, date: addDays(now, -2).toISOString(), isSim: true },
    { id: 'sim_11', subjId: 'adm', topicId: 'adm_2', topicName: '2. Características das organizações formais modernas: estrutura organizacional e departamentalização', type: 'Questões Cebraspe', min: 50, r: 21, w: 5, essayScore: null, date: addDays(now, -2).toISOString(), isSim: true },
    { id: 'sim_12', subjId: 'arq', topicId: 'arq_1', topicName: '1. Introdução à Arquivologia e Fundamentos Arquivísticos', type: 'Questões Cebraspe', min: 45, r: 20, w: 4, essayScore: null, date: addDays(now, -2).toISOString(), isSim: true },
    { id: 'sim_13', subjId: 'info', topicId: 'info_2', topicName: '2. Conceitos de tecnologia de informação: Segurança da Informação (Parte I)', type: 'Teoria', min: 85, r: 9, w: 8, essayScore: null, date: addDays(now, -3).toISOString(), isSim: true },
    { id: 'sim_14', subjId: 'etica', topicId: 'etica_1', topicName: '1. Ética e moral. Ética e função pública', type: 'Questões Cebraspe', min: 35, r: 20, w: 3, essayScore: null, date: addDays(now, -1).toISOString(), isSim: true },
    { id: 'sim_15', subjId: 'rlm', topicId: 'rlm_1', topicName: '1. Estruturas Lógicas - Cebraspe', type: 'Questões Cebraspe', min: 40, r: 19, w: 3, essayScore: null, date: addDays(now, -2).toISOString(), isSim: true },
    { id: 'sim_16', subjId: 'lprf2', topicId: 'lprf2_1', topicName: '2. Decreto nº 1.655/95 - Art. 20 do CTB', type: 'Questões Cebraspe', min: 30, r: 11, w: 7, essayScore: null, date: addDays(now, -1).toISOString(), isSim: true }
  ];

  const simDoneIds = new Set(['port_2', 'dadm_1', 'dcon_1', 'adm_1', 'arq_1', 'info_1', 'etica_1', 'lprf1_1']);
  return { sessions: sampleSessions, doneIds: simDoneIds };
}

function getAnalyticsSource() {
  const hasReal = Array.isArray(state.sessions) && state.sessions.length > 0;
  if (hasReal && !analyticsUI.forcePreviewSim) {
    return { sessions: state.sessions, doneIds: null, isSimulated: false, hasReal: true };
  }
  const preview = buildPreviewAnalyticsData();
  return { sessions: preview.sessions, doneIds: preview.doneIds, isSimulated: true, hasReal };
}

function computeTopicDiagnostics(source) {
  const rows = [];
  state.subjects.forEach(subj => {
    subj.topics.forEach(t => {
      const m = getTopicMetrics(t.id, source.sessions);
      const prof = getTopicStrategicProfile(subj, t);
      const trail = getDownstreamTrailValue(t.id);
      const isDone = source.doneIds ? (source.doneIds.has(t.id) || t.done) : t.done;

      const netFactor = m.tot > 0
        ? Math.max(0, (75 - m.netPct) / 100)
        : (isDone ? 0.25 : 0.78);

      const incidenceIndex = Math.min(100, (prof.globalPct * 5.2) + (prof.internalPct * 0.45) + (t.simQ || 0) * 6);
      const prereqIndex = Math.min(100, trail.unlockCount * 22 + trail.weightedGlobalPct * 6);
      const exposureWeight = Math.max(8, incidenceIndex * 0.65 + prereqIndex * 0.35 + (subj.weight * 1.4));
      const bottleneckScore = Math.round(exposureWeight * (0.35 + netFactor * 1.25));

      let diagType = 'BALANCED';
      let diagLabel = '✅ Saudável';
      let diagReason = 'Desempenho adequado ou baixa exposição crítica no momento.';

      if (m.tot > 0 && m.tot < 15 && m.netPct < 65) {
        diagType = 'BASE';
        diagLabel = '🧱 Lacuna de Base';
        diagReason = `${m.tot}q com nota líquida de ${m.netPct}%. Reforçar teoria e lei seca antes de ampliar bateria.`;
      } else if (m.tot >= 15 && m.netPct < 65) {
        diagType = 'NOISE';
        diagLabel = '🎯 Ruído / Chute';
        diagReason = `${m.tot}q resolvidas com líquida em ${m.netPct}%. Revisar enunciados, chutes e revisão espaçada.`;
      } else if (m.tot === 0 && !isDone && (prof.globalPct >= 1.2 || trail.unlockCount > 0)) {
        diagType = 'BASE';
        diagLabel = '🧱 Lacuna de Base';
        diagReason = `Sem questões em tópico relevante (${trail.unlockCount > 0 ? `destrava +${trail.unlockCount}` : `~${prof.globalPct.toFixed(1)}% da prova`}).`;
      }

      const action = diagType === 'NOISE'
        ? 'Caderno de erros C/E + revisão 24h/7d'
        : diagType === 'BASE'
          ? 'Teoria/Lei Seca enxuta + 15–20 questões C/E'
          : 'Manutenção periódica';

      rows.push({
        subj, topic: t, m, prof, trail, isDone,
        bottleneckScore, diagType, diagLabel, diagReason, action
      });
    });
  });

  rows.sort((a, b) => b.bottleneckScore - a.bottleneckScore);
  return rows;
}

function computeStudyModesAnalytics(source, subjFilter = 'ALL') {
  const modes = [
    { key: 'Questões Cebraspe', label: '📝 Questões Cebraspe' },
    { key: 'Teoria', label: '📖 Teoria / Lei Seca' },
    { key: 'Revisão', label: '🧠 Revisão' },
    { key: 'Redação', label: '✍️ Redação (0–30)' }
  ];

  const filtered = source.sessions.filter(s => subjFilter === 'ALL' || s.subjId === subjFilter);

  const stats = modes.map(md => {
    const ss = filtered.filter(s =>
      md.key === 'Redação'
        ? (s.type === 'Redação' || s.subjId === 'red' || s.essayScore !== null)
        : s.type === md.key
    );
    const min = ss.reduce((a, x) => a + (x.min || 0), 0);
    const r = ss.reduce((a, x) => a + (x.r || 0), 0);
    const w = ss.reduce((a, x) => a + (x.w || 0), 0);
    const tot = r + w;
    const net = r - w;
    const netPct = tot > 0 ? Math.round((net / tot) * 100) : null;
    const netPerMin = min > 0 ? (net / min).toFixed(2) : '0.00';
    const essays = ss.filter(x => typeof x.essayScore === 'number' && !Number.isNaN(x.essayScore));
    const avgEssay = essays.length
      ? (essays.reduce((a, x) => a + x.essayScore, 0) / essays.length).toFixed(1)
      : null;

    return {
      ...md,
      min,
      netPct,
      netPerMin,
      avgEssay,
      scoresSeries: essays.map(x => x.essayScore)
    };
  });

  const theoryMin = stats.find(x => x.key === 'Teoria')?.min || 0;
  const questMin = stats.find(x => x.key === 'Questões Cebraspe')?.min || 0;
  let balanceAlert = 'Equilíbrio saudável entre leitura/teoria e resolução de questões.';
  if (theoryMin > questMin * 1.45 && theoryMin >= 60) {
    balanceAlert = `⚠️ Excesso de teoria passiva (${theoryMin}m em Teoria vs. ${questMin}m em Questões). Converta tempo em baterias Cebraspe (C/E).`;
  } else if (questMin > theoryMin * 2.5 && questMin >= 90 && (stats[0].netPct ?? 100) < 60) {
    balanceAlert = `⚠️ Alto volume de questões (${questMin}m) com rendimento líquido baixo (${stats[0].netPct ?? '--'}%). Consolide a base.`;
  }

  return { stats, balanceAlert };
}

function computeSubjectRadarData(source) {
  const diagRows = computeTopicDiagnostics(source);
  return state.subjects.map(subj => {
    const m = getSubjectMetrics(subj, source.sessions);
    const covRatio = m.done / Math.max(1, m.totalTopics);
    const netNorm = m.netPct !== null
      ? Math.max(5, Math.min(100, Math.round(((m.netPct + 100) / 200) * 100)))
      : (subj.id === 'red' && m.avgEssay > 0
          ? Math.max(10, Math.min(100, Math.round((m.avgEssay / 30) * 100)))
          : Math.max(12, Math.min(85, Math.round(25 + covRatio * 55))));

    const combinedIndex = Math.round(netNorm * 0.72 + (covRatio * 100) * 0.28);
    const topGap = diagRows.find(d => d.subj.id === subj.id);

    const lockedTrailTopics = subj.topics.filter(t => !t.done && getPrereqStatus(t).status === 'locked').length;
    let distortionNote = 'Alinhado';
    if (m.min >= 90 && (m.netPct !== null && m.netPct < 55)) {
      distortionNote = '⚠️ Muitas horas com nota líquida baixa';
    } else if (m.min === 0 && subj.weight >= 8) {
      distortionNote = '⏳ Sem horas registradas em frente relevante';
    } else if (lockedTrailTopics >= 3 && covRatio < 0.35) {
      distortionNote = `🔒 ${lockedTrailTopics} tópicos aguardando base`;
    }

    return {
      subj,
      min: m.min,
      netPct: m.netPct,
      cov: m.cov,
      done: m.done,
      totalTopics: m.totalTopics,
      combinedIndex,
      topGap,
      distortionNote
    };
  });
}

function renderBombaPatchRadarSVG(radarItems, selectedId) {
  const n = radarItems.length;
  if (!n) return '<div class="card-sub">Sem disciplinas para exibir.</div>';

  const cx = 220, cy = 195, maxR = 124;
  const levels = [0.25, 0.5, 0.75, 1.0];

  const getPt = (idx, ratio) => {
    const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / n;
    const r = maxR * Math.max(0.04, Math.min(1, ratio));
    return {
      x: +(cx + r * Math.cos(angle)).toFixed(1),
      y: +(cy + r * Math.sin(angle)).toFixed(1)
    };
  };

  let gridSvg = '';
  levels.forEach(lv => {
    const pts = radarItems.map((_, i) => {
      const p = getPt(i, lv);
      return `${p.x},${p.y}`;
    }).join(' ');
    gridSvg += `<polygon points="${pts}" fill="none" stroke="var(--radar-grid)" stroke-width="1.2" />`;
  });

  const targetPts = radarItems.map((_, i) => {
    const p = getPt(i, 0.78);
    return `${p.x},${p.y}`;
  }).join(' ');
  gridSvg += `<polygon points="${targetPts}" fill="none" stroke="var(--radar-target)" stroke-width="1.2" stroke-dasharray="4 3" />`;

  let axesSvg = '';
  let labelsSvg = '';
  radarItems.forEach((item, i) => {
    const outer = getPt(i, 1);
    const lblPt = getPt(i, 1.24);
    const isSel = item.subj.id === selectedId;
    axesSvg += `<line x1="${cx}" y1="${cy}" x2="${outer.x}" y2="${outer.y}" stroke="var(--radar-axis)" stroke-width="1" />`;

    let anchor = 'middle';
    if (lblPt.x < cx - 14) anchor = 'end';
    else if (lblPt.x > cx + 14) anchor = 'start';

    labelsSvg += `
      <text x="${lblPt.x}" y="${lblPt.y + 4}" text-anchor="${anchor}"
        class="radar-vertex-label ${isSel ? 'active' : ''}"
        onclick="selectRadarSubject('${item.subj.id}')">${item.subj.short}</text>`;
  });

  const shapePts = radarItems.map((item, i) => {
    const p = getPt(i, item.combinedIndex / 100);
    return `${p.x},${p.y}`;
  }).join(' ');

  let dotsSvg = '';
  radarItems.forEach((item, i) => {
    const p = getPt(i, item.combinedIndex / 100);
    const isSel = item.subj.id === selectedId;
    dotsSvg += `
      <circle cx="${p.x}" cy="${p.y}" r="${isSel ? 6.5 : 4.5}"
        fill="${isSel ? 'var(--gold-bright)' : item.subj.color}"
        stroke="var(--bg-surface)" stroke-width="1.8"
        class="radar-vertex"
        onmouseenter="selectRadarSubject('${item.subj.id}')"
        onclick="selectRadarSubject('${item.subj.id}')">
        <title>${item.subj.name}: Forma ${item.combinedIndex}/100 · Líq ${item.netPct !== null ? item.netPct + '%' : '--'} · ${item.cov}% edital</title>
      </circle>`;
  });

  return `
    <svg viewBox="0 0 440 390" class="radar-svg" xmlns="http://www.w3.org/2000/svg">
      ${gridSvg}
      ${axesSvg}
      <polygon points="${shapePts}" fill="var(--radar-fill)" stroke="var(--radar-stroke)" stroke-width="2.4" />
      ${dotsSvg}
      ${labelsSvg}
    </svg>`;
}

function selectRadarSubject(subjId) {
  analyticsUI.radarSubjId = subjId;
  renderAnalyticsSuite();
}

function setAnalyticsDiagFilter(filter) {
  analyticsUI.diagFilter = filter;
  renderAnalyticsSuite();
}

function setAnalyticsModeFilter(subjId) {
  analyticsUI.modeSubjFilter = subjId;
  renderAnalyticsSuite();
}

function toggleAnalyticsPreviewSim() {
  analyticsUI.forcePreviewSim = !analyticsUI.forcePreviewSim;
  renderAnalyticsSuite();
}

function renderAnalyticsSuite() {
  const host = document.getElementById('analytics-suite-host');
  if (!host) return;

  const source = getAnalyticsSource();
  const radarItems = computeSubjectRadarData(source);
  if (!radarItems.some(x => x.subj.id === analyticsUI.radarSubjId)) {
    analyticsUI.radarSubjId = radarItems[0]?.subj.id || 'port';
  }
  const activeRadar = radarItems.find(x => x.subj.id === analyticsUI.radarSubjId) || radarItems[0];

  const diagRows = computeTopicDiagnostics(source);
  const top5Weak = diagRows.slice(0, 5);
  const filteredDiag = diagRows.filter(d => {
    if (analyticsUI.diagFilter === 'BASE') return d.diagType === 'BASE';
    if (analyticsUI.diagFilter === 'NOISE') return d.diagType === 'NOISE';
    return d.diagType !== 'BALANCED';
  }).slice(0, 6);

  const modesData = computeStudyModesAnalytics(source, analyticsUI.modeSubjFilter);

  const badgeHtml = source.isSimulated
    ? `<span class="badge badge-accent">🧪 Dados de Exemplo (PRF)</span>`
    : `<span class="badge prereq-unlocked">✅ Dados Reais Registrados</span>`;

  const toggleSimBtn = source.hasReal
    ? `<button onclick="toggleAnalyticsPreviewSim()" class="btn btn-ghost btn-sm">${analyticsUI.forcePreviewSim ? 'Ver Dados Reais' : 'Comparar Exemplo'}</button>`
    : `<button onclick="simulateDemo()" class="btn btn-primary btn-sm">⚡ Carregar Demo</button>`;

  host.innerHTML = `
    <div class="analytics-banner ${source.isSimulated ? 'is-sim' : ''}">
      <div class="tags-row">
        ${badgeHtml}
        <span class="card-sub">${source.isSimulated ? 'Base de exemplo para visualizar o diagnóstico antes de registrar sessões.' : 'Métricas calculadas sobre suas sessões salvas.'}</span>
      </div>
      ${toggleSimBtn}
    </div>

    <div class="card" style="margin-bottom:20px">
      <div class="row-between" style="margin-bottom:12px">
        <div>
          <h3 class="card-title"> Radar por Disciplina </h3>
          <p class="card-sub">Polígono dinâmico de ${radarItems.length} eixos (tracejado dourado = meta 78 pts). Clique em um vértice.</p>
        </div>
        <span class="badge badge-accent">Forma (0–100)</span>
      </div>

      <div class="radar-layout">
        <div>
          <div class="radar-stage">${renderBombaPatchRadarSVG(radarItems, activeRadar?.subj.id)}</div>
          <div class="radar-legend">
            ${radarItems.map(it => `
              <button class="radar-legend-btn ${it.subj.id === activeRadar?.subj.id ? 'active' : ''}"
                onclick="selectRadarSubject('${it.subj.id}')">${it.subj.short} (${it.combinedIndex})</button>
            `).join('')}
          </div>
        </div>

        ${activeRadar ? `
          <div class="radar-detail-box">
            <div class="row-between">
              <span style="font-size:0.94rem;font-weight:900;color:${activeRadar.subj.color}">${activeRadar.subj.name}</span>
              <span class="badge badge-accent">Forma: ${activeRadar.combinedIndex}/100</span>
            </div>
            <div class="grid-2" style="gap:8px">
              <div class="sub-box">
                <div class="mini-label">Nota Líquida</div>
                <div style="font-size:1.05rem;font-weight:900;color:var(--cyan)">${activeRadar.netPct !== null ? activeRadar.netPct + '%' : '--'}</div>
              </div>
              <div class="sub-box">
                <div class="mini-label">Tempo Líquido</div>
                <div style="font-size:1.05rem;font-weight:900">${Math.floor(activeRadar.min / 60)}h ${String(activeRadar.min % 60).padStart(2, '0')}m</div>
              </div>
              <div class="sub-box">
                <div class="mini-label">Edital</div>
                <div style="font-size:1.05rem;font-weight:900;color:var(--gold-bright)">${activeRadar.cov}% (${activeRadar.done}/${activeRadar.totalTopics})</div>
              </div>
              <div class="sub-box">
                <div class="mini-label">Peso na Prova</div>
                <div style="font-size:1.05rem;font-weight:900">${activeRadar.subj.weight}% (${activeRadar.subj.block})</div>
              </div>
            </div>
            <div class="callout">
              <div class="mini-label" style="margin-bottom:3px">Principal Gargalo</div>
              <div style="font-size:0.8rem;font-weight:700">${activeRadar.topGap ? activeRadar.topGap.topic.name : 'Sem gargalos'}</div>
              <div class="card-sub" style="margin-top:2px">${activeRadar.distortionNote}</div>
            </div>
            <button onclick="studyNow('${activeRadar.subj.id}','${activeRadar.topGap?.topic.id || activeRadar.subj.topics[0].id}')" class="btn btn-primary btn-sm">▶ Atacar ${activeRadar.subj.short}</button>
          </div>
        ` : ''}
      </div>
    </div>

    <div class="card" style="margin-bottom:20px">
      <div class="section-head">
        <h3 class="card-title">🔥 Top 5 Gargalos Reais (Incidência × Desempenho Líquido)</h3>
        <p class="card-sub">Prioriza alta incidência ou base de pré-requisito com nota líquida baixa.</p>
      </div>
      <div class="stack">
        ${top5Weak.map((item, idx) => `
          <div class="queue-item" style="align-items:flex-start">
            <div style="display:flex;gap:10px;min-width:0">
              <span class="q-num">#${idx + 1}</span>
              <div style="min-width:0">
                <div class="tags-row">
                  <span style="font-size:0.74rem;font-weight:800;color:${item.subj.color}">${item.subj.short}</span>
                  <span class="badge badge-accent">~${item.prof.globalPct.toFixed(1).replace('.', ',')}% prova</span>
                  ${item.trail.unlockCount > 0 ? `<span class="badge prereq-progress">🔓 +${item.trail.unlockCount}</span>` : ''}
                  <span class="badge ${item.m.netPct !== null && item.m.netPct < 50 ? 'prereq-locked' : 'badge-accent'}">
                    Líq: ${item.m.netPct !== null ? item.m.netPct + '%' : 'Sem Q'}
                  </span>
                </div>
                <div style="font-size:0.88rem;font-weight:800;margin-top:3px">${item.topic.name}</div>
                <div class="card-sub" style="margin-top:2px">${item.diagReason} · <b class="txt-cyan">${item.action}</b></div>
              </div>
            </div>
            <button onclick="studyNow('${item.subj.id}','${item.topic.id}')" class="btn btn-ghost btn-sm" style="flex-shrink:0">Treinar ▶</button>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="card" style="margin-bottom:20px">
      <div class="row-between" style="margin-bottom:12px">
        <div>
          <h3 class="card-title">🧪 Diagnóstico: Lacuna de Base vs. Ruído / Chute</h3>
          <p class="card-sub">Separa falta de base teórica de erros por chute ou falta de revisão.</p>
        </div>
        <div class="seg-group">
          <button class="seg-btn ${analyticsUI.diagFilter === 'ALL' ? 'active' : ''}" onclick="setAnalyticsDiagFilter('ALL')">Todos</button>
          <button class="seg-btn ${analyticsUI.diagFilter === 'BASE' ? 'active' : ''}" onclick="setAnalyticsDiagFilter('BASE')">Base</button>
          <button class="seg-btn ${analyticsUI.diagFilter === 'NOISE' ? 'active' : ''}" onclick="setAnalyticsDiagFilter('NOISE')">Ruído/Chute</button>
        </div>
      </div>
      <div class="grid-2">
        ${filteredDiag.length ? filteredDiag.map(d => `
          <div class="diag-card ${d.diagType === 'BASE' ? 'is-base' : 'is-noise'}">
            <div class="row-between">
              <span class="badge ${d.diagType === 'BASE' ? 'prereq-locked' : 'badge-accent'}">${d.diagLabel}</span>
              <span class="meta-muted">${d.subj.short} · ${d.m.tot}q · Líq ${d.m.netPct !== null ? d.m.netPct + '%' : '--'}</span>
            </div>
            <div style="font-size:0.85rem;font-weight:800">${d.topic.name}</div>
            <div class="card-sub">${d.diagReason}</div>
          </div>
        `).join('') : '<div class="card-sub">Nenhum tópico crítico neste filtro.</div>'}
      </div>
    </div>

    <div class="card" style="margin-bottom:20px">
      <div class="row-between" style="margin-bottom:12px">
        <div>
          <h3 class="card-title">📡 Radar por Tipo de Estudo</h3>
          <p class="card-sub">Desempenho líquido e rendimento por minuto (líq/min).</p>
        </div>
        <select onchange="setAnalyticsModeFilter(this.value)" class="select-compact">
          <option value="ALL" ${analyticsUI.modeSubjFilter === 'ALL' ? 'selected' : ''}>Todas as Disciplinas</option>
          ${state.subjects.map(s => `<option value="${s.id}" ${analyticsUI.modeSubjFilter === s.id ? 'selected' : ''}>${s.short}</option>`).join('')}
        </select>
      </div>

      <div class="mode-grid" style="margin-bottom:10px">
        ${modesData.stats.map(st => `
          <div class="mode-kpi">
            <div style="font-size:0.76rem;font-weight:800">${st.label}</div>
            <div style="font-size:1.15rem;font-weight:900;color:var(--cyan)">
              ${st.key === 'Redação'
                ? (st.avgEssay ? `${st.avgEssay}/30` : '--/30')
                : (st.netPct !== null ? `${st.netPct}%` : '--%')}
            </div>
            <div class="card-sub">
              ${st.min}m · <b>${st.netPerMin}</b> líq/min
              ${st.scoresSeries.length ? `<br/>Notas: <b>${st.scoresSeries.join(' → ')}</b>` : ''}
            </div>
          </div>
        `).join('')}
      </div>

      <div class="callout">${modesData.balanceAlert}</div>
    </div>

    <div class="card" style="margin-bottom:20px">
      <div class="section-head">
        <h3 class="card-title">⚖️ Tempo Líquido vs. Retorno por Disciplina</h3>
        <p class="card-sub">Horas investidas, cobertura do edital, nota líquida e alertas de distorção.</p>
      </div>
      <div class="data-table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Disciplina</th>
              <th>Tempo Líq.</th>
              <th>Edital</th>
              <th>Nota Líq.</th>
              <th>Status / Distorção</th>
            </tr>
          </thead>
          <tbody>
            ${radarItems.map(it => `
              <tr>
                <td><strong style="color:${it.subj.color}">${it.subj.short}</strong> <span class="card-sub">(${it.subj.weight}%)</span></td>
                <td><b>${Math.floor(it.min / 60)}h ${String(it.min % 60).padStart(2, '0')}m</b></td>
                <td><b>${it.cov}%</b> <span class="card-sub">(${it.done}/${it.totalTopics})</span></td>
                <td><strong class="${(it.netPct ?? 0) >= 70 ? 'txt-green' : (it.netPct ?? 0) >= 45 ? 'txt-gold' : 'txt-red'}">${it.netPct !== null ? it.netPct + '%' : '--'}</strong></td>
                <td class="card-sub">${it.distortionNote}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// =========================================================================
// 9. RENDERERS
// =========================================================================
function renderAll() {
  renderHUD();
  renderToday();
  renderStudySelects();
  renderRaioX();
  renderRevisions();
  renderMissionsAndBP();
  renderTitles();
  renderWardrobe();
  renderProgress();
}

function renderHUD() {
  const info = getLevelInfo(state.xp);
  const opEl = document.getElementById('hud-op-label');
  if (opEl) opEl.textContent = state.operatorName ? `Operador ${state.operatorName}` : 'Operador';

  document.getElementById('hud-mini-avatar').innerHTML = renderAvatarSVG(state.equipped, '55 56 114 114', false);
  document.getElementById('hud-lvl').textContent = info.lvl;
  document.getElementById('hud-rank').textContent = info.rank;
  const eqT = state.equippedTitle || { subjId: 'port', rankIdx: 0 };
  const tName = TITLE_TRACKS[eqT.subjId]?.[eqT.rankIdx] || 'Amador';
  document.getElementById('hud-title').textContent = `🏅 ${tName}`;
  document.getElementById('hud-xp-fill').style.width = `${info.pct}%`;
  document.getElementById('hud-xp-text').textContent = info.isMax ? `${state.xp} XP (MÁX)` : `${state.xp} / ${info.nxtXp} XP`;
  document.getElementById('hud-credits').textContent = state.credits.toLocaleString('pt-BR');
  document.getElementById('hud-streak').textContent = `${getStreak()}d`;

  const shEl = document.getElementById('hud-shields');
  if (shEl) shEl.textContent = `${state.shields}/${MAX_SHIELDS}`;

  const bst = document.getElementById('hud-booster');
  bst.style.display = state.xpBoosterLeft > 0 ? 'inline-flex' : 'none';
  bst.textContent = `⚡ 2x (${state.xpBoosterLeft})`;

  const bpUnclaimed = BATTLE_PASS.filter(b => b.lvl <= info.lvl && !state.claimedBP.includes(b.lvl)).length;
  const bpPill = document.getElementById('nav-bp-pill');
  bpPill.textContent = bpUnclaimed; bpPill.style.display = bpUnclaimed ? 'inline-block' : 'none';

  const dueRev = state.revisions.filter(r => !r.done && r.due <= todayKey()).length;
  const revPill = document.getElementById('nav-rev-pill');
  revPill.textContent = dueRev; revPill.style.display = dueRev ? 'inline-block' : 'none';
}

function setTodayQueueMode(mode) {
  todayQueueMode = mode;
  document.querySelectorAll('[data-qmode]').forEach(b => b.classList.toggle('active', b.dataset.qmode === mode));
  renderTodayQueueOnly();
}

function openUnlockablesView() {
  switchTab('raiox');
  raioxTier = 'UNLOCKERS';
  renderRaioX();
}

function renderTodayQueueOnly() {
  const qEl = document.getElementById('attack-queue');
  if (!qEl) return;

  if (todayQueueMode === 'unlockers') {
    const unlockers = computeTopUnlockers(5);
    qEl.innerHTML = !unlockers.length
      ? `<div class="card-sub">Todos os tópicos-base liberados já foram concluídos!</div>`
      : unlockers.map((item, i) => `
        <div class="queue-item">
          <div style="display:flex;align-items:center;gap:10px;min-width:0">
            <span class="q-num">${i + 1}</span>
            <div style="min-width:0">
              <div class="tags-row">
                <span style="font-size:0.74rem;font-weight:800;color:${item.subj.color}">${item.subj.short}</span>
                <span class="badge prereq-unlocked">🔓 Destrava +${item.trail.unlockCount} tópico(s)</span>
                <span class="meta-muted">~${item.trail.weightedGlobalPct.toFixed(1).replace('.', ',')}% na trilha</span>
              </div>
              <div style="font-size:0.86rem;font-weight:700;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${item.topic.name}</div>
            </div>
          </div>
          <button onclick="studyNow('${item.subj.id}','${item.topic.id}')" class="btn btn-primary btn-sm">Destravar ▶</button>
        </div>`).join('');
    return;
  }

  const q = computeQueue();
  qEl.innerHTML = q.map((item, i) => `
    <div class="queue-item">
      <div style="display:flex;align-items:center;gap:10px;min-width:0">
        <span class="q-num">${i + 1}</span>
        <div style="min-width:0">
          <div class="tags-row">
            <span style="font-size:0.74rem;font-weight:800;color:${item.subj.color}">${item.subj.short}</span>
            <span class="badge tier-${item.topic.tier}">Tier ${item.topic.tier}</span>
            <span class="meta-muted">~${item.prof.globalPct.toFixed(1).replace('.', ',')}% prova</span>
            ${item.trail.unlockCount > 0 ? `<span class="badge prereq-unlocked" title="Concluir este tópico libera +${item.trail.unlockCount} assuntos">🔓 +${item.trail.unlockCount}</span>` : ''}
            ${item.isPinned ? `<button onclick="unpinTopic('${item.topic.id}')" class="badge badge-accent" title="Clique para desafixar">📌 Fixado ×</button>` : ''}
            ${item.hasRev ? '<span class="badge prereq-locked">⏰ Revisão</span>' : ''}
            ${item.isRisk ? '<span class="badge prereq-locked">⚠️ Risco</span>' : ''}
          </div>
          <div style="font-size:0.86rem;font-weight:700;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${item.topic.name}</div>
        </div>
      </div>
      <button onclick="studyNow('${item.subj.id}','${item.topic.id}')" class="btn btn-ghost btn-sm">Estudar ▶</button>
    </div>`).join('');
}

function renderToday() {
  const todayMin = getDayMinutes(todayKey());
  const goalPct = Math.min(100, Math.round((todayMin / DAILY_MIN_GOAL) * 100));
  const goalHit = todayMin >= DAILY_MIN_GOAL;
  const dueRevs = state.revisions.filter(r => !r.done && r.due <= todayKey()).length;
  const lastS = state.sessions[state.sessions.length - 1];
  const lastSubj = lastS ? state.subjects.find(s => s.id === lastS.subjId) : null;

  const resEl = document.getElementById('resume-card');
  if (resEl) {
    resEl.innerHTML = `
      <div class="resume-strip">
        <div style="min-width:0;flex:1">
          <div class="tags-row">
            <span class="badge ${goalHit ? 'prereq-unlocked' : 'badge-accent'}">${goalHit ? '✅ Piso Diário Batido' : '⚡ Retomada em 10s'}</span>
            <span style="font-size:0.88rem;font-weight:800">Meta Diária: ${todayMin} / ${DAILY_MIN_GOAL} min líquidos</span>
          </div>
          <div class="pbar" style="margin-top:8px;height:7px">
            <div class="pbar-fill" style="width:${goalPct}%;background:${goalHit ? 'var(--green)' : 'var(--gold)'}"></div>
          </div>
          <div class="resume-meta">
            <span>📌 Último: <b>${lastS ? `${lastSubj?.short || ''} · ${lastS.topicName.slice(0, 34)}${lastS.topicName.length > 34 ? '...' : ''}` : 'Nenhum'}</b></span>
            <span>🧠 Revisões: <b style="color:${dueRevs > 0 ? 'var(--red)' : 'var(--green)'}">${dueRevs > 0 ? `${dueRevs} vencendo` : 'Em dia'}</b></span>
            <span>🛡️ Escudos: <b>${state.shields}/${MAX_SHIELDS}</b></span>
          </div>
        </div>
        <div class="actions-row">
          <button onclick="resumeLastSession()" class="btn btn-green btn-sm">▶ ${lastS ? 'Retomar' : 'Iniciar'}</button>
          ${dueRevs > 0 ? `<button onclick="switchTab('revisions')" class="btn btn-danger btn-sm">🧠 Revisar (${dueRevs})</button>` : ''}
        </div>
      </div>`;
  }

  const q = computeQueue();
  currentRec = q[0];
  if (currentRec) {
    const { subj, topic, pre, prof, trail, score, reason } = currentRec;
    document.getElementById('rec-score').textContent = `Score: ${score}`;
    const pb = document.getElementById('rec-prereq-badge');
    pb.textContent = pre.label;
    pb.className = `badge prereq-${pre.status}`;

    document.getElementById('rec-subj').textContent = `${subj.short} (${subj.block}) · Peso ${subj.weight}`;
    const rt = document.getElementById('rec-tier');
    rt.textContent = TIER_CFG[topic.tier].label;
    rt.className = `badge tier-${topic.tier}`;
    document.getElementById('rec-sample').textContent =
      `· ~${prof.globalPct.toFixed(2).replace('.', ',')}% da prova${prof.sample > 0 ? ` · ${prof.sample}q` : ''}${topic.simQ > 0 ? ` · ${topic.simQ}q sim.` : ''}`;
    document.getElementById('rec-topic').textContent = topic.name;
    document.getElementById('rec-reason').textContent = reason;

    const sbBox = document.getElementById('rec-subtopics-box');
    if (topic.subs && topic.subs.length) {
      sbBox.innerHTML = `<strong>🔥 Subtópicos:</strong> ${topic.subs.map(x => `${x.name} (<b>${x.pct.toFixed(1).replace('.', ',')}%</b>)`).join(' · ')}`;
    } else if (trail.unlockCount > 0) {
      sbBox.innerHTML = `<strong>🔓 Impacto na Trilha:</strong> Concluir destrava <b>+${trail.unlockCount} tópico(s)</b> (~${trail.weightedGlobalPct.toFixed(1).replace('.', ',')}% da prova) · ${TIER_CFG[topic.tier].rec}`;
    } else {
      sbBox.innerHTML = `<strong>💡 Estratégia:</strong> ${TIER_CFG[topic.tier].rec}`;
    }
  }

  renderTodayQueueOnly();
}

function renderStudySelects() {
  const sSel = document.getElementById('log-subject');
  const prevS = sSel.value;
  sSel.innerHTML = state.subjects.map(s => `<option value="${s.id}">${s.short} — ${s.name} (Peso ${s.weight})</option>`).join('');
  if (prevS && state.subjects.some(s => s.id === prevS)) sSel.value = prevS;
  onLogSubjectChange(false);
}

function onLogSubjectChange(resetTopic = true) {
  const sId = document.getElementById('log-subject').value;
  const tSel = document.getElementById('log-topic');
  const prevT = resetTopic ? null : tSel.value;
  const subj = state.subjects.find(s => s.id === sId);
  if (!subj) return;
  tSel.innerHTML = subj.topics.map(t => {
    const pre = getPrereqStatus(t);
    const icon = pre.status === 'locked' ? '🔒 ' : pre.status === 'progress' ? '⏳ ' : '🔓 ';
    return `<option value="${t.id}">${icon}[Tier ${t.tier}] ${t.name}</option>`;
  }).join('');
  if (prevT && subj.topics.some(t => t.id === prevT)) tSel.value = prevT;
  document.getElementById('essay-field-wrap').style.display = sId === 'red' ? 'block' : 'none';
  if (sId === 'red') document.getElementById('log-type').value = 'Redação';
  updateSessionPreview();
}

function updateSessionPreview() {
  const sId = document.getElementById('log-subject').value;
  const tId = document.getElementById('log-topic').value;
  const subj = state.subjects.find(s => s.id === sId);
  const topic = subj?.topics.find(t => t.id === tId);
  const min = parseInt(document.getElementById('log-min').value, 10) || 0;
  const type = document.getElementById('log-type').value;
  const r = parseInt(document.getElementById('log-right').value, 10) || 0;
  const w = parseInt(document.getElementById('log-wrong').value, 10) || 0;
  const done = document.getElementById('log-done').checked;
  const es = document.getElementById('log-essay-score').value ? parseFloat(document.getElementById('log-essay-score').value) : null;

  if (topic) {
    const pre = getPrereqStatus(topic);
    const hint = document.getElementById('log-prereq-hint');
    hint.textContent = pre.label;
    hint.style.color = pre.status === 'unlocked' ? 'var(--green)' : pre.status === 'progress' ? 'var(--gold-bright)' : 'var(--red)';
  }

  const rew = calcRewards(subj, topic, min, type, r, w, done, es);
  const netPct = rew.netPct;
  const nb = document.getElementById('log-net-badge');
  nb.textContent = `Líq: ${rew.net} (${netPct}%)`;
  nb.style.color = rew.tot === 0 ? 'var(--text-muted)' : netPct >= 70 ? 'var(--green)' : netPct >= 40 ? 'var(--gold-bright)' : 'var(--red)';

  const qBar = document.getElementById('log-quality-bar');
  const qLbl = document.getElementById('log-quality-label');
  const cBadge = document.getElementById('log-clean-badge');
  if (qBar && qLbl && cBadge) {
    const pctClamped = Math.max(0, Math.min(100, rew.netPct));
    qBar.style.width = rew.tot > 0 ? `${pctClamped}%` : '0%';
    qBar.style.background = rew.cleanHit ? 'var(--green)' : rew.netPct >= 40 ? 'var(--gold)' : 'var(--red)';
    qLbl.textContent = rew.tot === 0
      ? 'Qualidade Líquida (meta ≥ 60% em 10+ questões)'
      : rew.tot < 10
        ? `Qualidade: ${rew.netPct}% (+${10 - rew.tot}q para Acerto Limpo)`
        : `Qualidade: ${rew.netPct}% (${rew.cleanHit ? 'Acerto Limpo ativo!' : 'Meta ≥ 60%'})`;
    cBadge.style.display = rew.cleanHit ? 'inline-flex' : 'none';
  }

  document.getElementById('log-xp-prev').textContent = `+${rew.xp} XP`;
  document.getElementById('log-cr-prev').textContent = `+${rew.cr} C`;
  document.getElementById('log-mult-info').textContent = `Tier ${topic?.tier || 'B'} (${rew.tMult}x) · Peso/Amostra (${rew.incMult.toFixed(2)}x)${rew.boost > 1 ? ' × 2x' : ''}`;
}

function renderRaioX() {
  document.getElementById('raiox-subj-pills').innerHTML = state.subjects.map(s =>
    `<button class="pill-tab ${s.id === raioxSubjId ? 'active' : ''}" onclick="raioxSubjId='${s.id}';renderRaioX()">${s.short} (P${s.weight})</button>`
  ).join('');

  const tiers = [
    ['ALL', 'Todos'],
    ['UNLOCKERS', '🔓 Destrava Mais'],
    ['UNLOCKED', '✅ Liberados'],
    ['S', 'Tier S'],
    ['A', 'Tier A'],
    ['B', 'Tier B'],
    ['C', 'Tier C']
  ];
  document.getElementById('raiox-tier-pills').innerHTML = tiers.map(([k, l]) =>
    `<button class="pill-tab ${k === raioxTier ? 'active' : ''}" onclick="raioxTier='${k}';renderRaioX()">${l}</button>`
  ).join('');

  const subj = state.subjects.find(s => s.id === raioxSubjId);
  const sm = getSubjectMetrics(subj);
  document.getElementById('raiox-subject-header').innerHTML = `
    <div class="row-between">
      <div>
        <div class="card-title" style="color:${subj.color}">${subj.name} — Peso ${subj.weight}% (${subj.block})</div>
        <div class="card-sub">${subj.note}</div>
      </div>
      <div class="tags-row" style="font-size:0.82rem;font-weight:800">
        <span>Cobertura: <b class="txt-gold">${sm.cov}%</b> (${sm.done}/${sm.totalTopics})</span>
        <span>· Líquida: <b class="txt-cyan">${sm.netPct !== null ? sm.netPct + '%' : '--'}</b></span>
      </div>
    </div>`;

  let filtered = subj.topics.filter(t => {
    if (raioxTier === 'ALL') return true;
    if (raioxTier === 'UNLOCKED') return getPrereqStatus(t).status !== 'locked';
    if (raioxTier === 'UNLOCKERS') return !t.done && getPrereqStatus(t).status !== 'locked' && getDownstreamTrailValue(t.id).unlockCount > 0;
    return t.tier === raioxTier;
  });

  if (raioxTier === 'UNLOCKERS') {
    filtered = [...filtered].sort((a, b) => getDownstreamTrailValue(b.id).unlockCount - getDownstreamTrailValue(a.id).unlockCount);
  }

  document.getElementById('raiox-topics-list').innerHTML = !filtered.length
    ? `<div class="card" style="text-align:center;color:var(--text-muted)">Nenhum tópico neste filtro.</div>`
    : filtered.map(t => {
        const tc = TIER_CFG[t.tier];
        const pre = getPrereqStatus(t);
        const prof = getTopicStrategicProfile(subj, t);
        const trail = !t.done ? getDownstreamTrailValue(t.id) : { unlockCount: 0, directUnlocks: [] };
        const hasSubs = t.subs && t.subs.length > 0;
        const prereqNames = (t.prereqIds || []).map(pid => findTopicGlobal(pid)?.topic.name).filter(Boolean);
        return `
          <div class="topic-card ${pre.status === 'locked' ? 'is-locked-topic' : ''}" id="tc_${t.id}">
            <div class="topic-header ${hasSubs ? 'expandable' : ''}" ${hasSubs ? `onclick="document.getElementById('tc_${t.id}').classList.toggle('open')"` : ''}>
              <div style="display:flex;align-items:center;gap:11px;min-width:0">
                <input type="checkbox" ${t.done ? 'checked' : ''} style="width:17px;height:17px;accent-color:var(--gold);flex-shrink:0" onclick="event.stopPropagation();toggleTopic('${subj.id}','${t.id}')" />
                <div style="min-width:0">
                  <div class="tags-row">
                    <span class="badge tier-${t.tier}">Tier ${t.tier}</span>
                    ${t.pct ? `<span class="meta-muted">~${prof.globalPct.toFixed(1).replace('.', ',')}% prova</span>` : ''}
                    ${trail.unlockCount > 0 ? `<span class="badge prereq-unlocked" title="Concluir libera: ${trail.directUnlocks.join(' | ')}">🔓 Destrava +${trail.unlockCount}</span>` : ''}
                    ${pre.status === 'locked' ? `<span class="badge prereq-locked">${pre.label}</span>` : ''}
                  </div>
                  <div style="font-size:0.9rem;font-weight:700;color:${t.done ? 'var(--text-dim)' : 'var(--text-main)'};text-decoration:${t.done?'line-through':'none'};margin-top:3px">${t.name}</div>
                </div>
              </div>
              <div class="actions-row" style="flex-shrink:0">
                <button class="btn ${pre.status === 'locked' ? 'btn-ghost' : 'btn-primary'} btn-sm" onclick="event.stopPropagation();studyNow('${subj.id}','${t.id}')">
                  ${pre.status === 'locked' ? 'Forçar' : 'Estudar ▶'}
                </button>
                ${hasSubs ? '<span class="meta-muted">▼</span>' : ''}
              </div>
            </div>
            ${hasSubs ? `
              <div class="topic-body">
                ${prereqNames.length ? `<div style="font-size:0.76rem;margin-bottom:6px">🔗 <strong>Pré-requisito:</strong> ${prereqNames.join(' + ')}</div>` : ''}
                <div class="card-sub" style="margin-bottom:8px">💡 ${tc.rec}</div>
                <div class="stack" style="gap:6px">${t.subs.map(st => `
                  <div class="subtopic-row hot">
                    <div style="font-weight:600">${st.name}</div>
                    <div class="pbar"><div class="pbar-fill" style="width:${Math.min(100, (st.pct / 55) * 100)}%"></div></div>
                    <div style="text-align:right;font-weight:800">${st.pct.toFixed(2).replace('.',',')}%</div>
                  </div>`).join('')}
                </div>
              </div>` : ''}
          </div>`;
      }).join('');
}

function renderRevisions() {
  const f = document.getElementById('rev-filter').value;
  const revs = state.revisions
    .filter(rv => f === 'due' ? (!rv.done && rv.due <= todayKey()) : f === 'pending' ? !rv.done : rv.done)
    .sort((a, b) => a.due.localeCompare(b.due));

  document.getElementById('rev-list').innerHTML = !revs.length
    ? `<div style="text-align:center;padding:28px;color:var(--text-muted)">Nenhuma revisão neste filtro.</div>`
    : revs.map(rv => {
        const late = !rv.done && rv.due < todayKey();
        return `<div class="queue-item" style="border-color:${late ? 'var(--red)' : 'var(--border)'}">
          <div style="min-width:0">
            <div class="tags-row">
              <span class="badge tier-A">${rv.stage}</span>
              <span style="font-size:0.75rem;font-weight:700;color:${late ? 'var(--red)' : 'var(--text-muted)'}">${rv.done ? 'Concluída' : fmtBR(rv.due)}</span>
            </div>
            <div style="font-size:0.86rem;font-weight:700;margin-top:3px">${rv.topicName}</div>
          </div>
          ${!rv.done ? `<button onclick="completeRev('${rv.id}')" class="btn btn-green btn-sm">Concluir ✔</button>` : '<span class="txt-green" style="font-weight:800">✔</span>'}
        </div>`;
      }).join('');
}

function renderMissionsAndBP() {
  const ms = getMissions();
  document.getElementById('missions-grid').innerHTML = ms.map(m => {
    const pct = Math.min(100, Math.round((m.cur / m.target) * 100));
    const ready = m.cur >= m.target;
    const claimed = !!state.claimedMissions[m.key];
    return `
      <div class="sub-box" style="border-color:${ready && !claimed ? 'var(--gold)' : 'var(--border)'};display:flex;flex-direction:column;justify-content:space-between;gap:9px">
        <div>
          <div class="row-between" style="font-size:0.73rem;font-weight:800">
            <span class="txt-gold">+${m.xp} XP · +${m.cr} C</span>
            <span class="meta-muted">${Math.min(m.cur, m.target)}/${m.target}</span>
          </div>
          <div style="font-size:0.88rem;font-weight:800;margin-top:3px">${m.title}</div>
          <div class="card-sub">${m.desc}</div>
        </div>
        <div>
          <div class="pbar" style="margin-bottom:8px"><div class="pbar-fill" style="width:${pct}%;background:${ready?'var(--green)':'var(--blue)'}"></div></div>
          ${claimed
            ? `<div class="txt-green" style="text-align:center;font-size:0.76rem;font-weight:800">✔ Resgatada</div>`
            : ready
              ? `<button onclick="claimMission('${m.key}',${m.xp},${m.cr},'${m.title}')" class="btn btn-primary btn-sm" style="width:100%">🎁 Resgatar</button>`
              : `<div class="card-sub" style="text-align:center">Em progresso</div>`}
        </div>
      </div>`;
  }).join('');

  const info = getLevelInfo(state.xp);
  document.getElementById('bp-lvl-label').textContent = `Nível ${info.lvl} / 30`;
  document.getElementById('bp-xp-label').textContent = `${state.xp.toLocaleString('pt-BR')} XP Total`;
  document.getElementById('bp-bar').style.width = `${Math.max(3, Math.round((info.lvl / 30) * 100))}%`;

  document.getElementById('bp-track').innerHTML = BATTLE_PASS.map(b => {
    const unl = info.lvl >= b.lvl;
    const clm = state.claimedBP.includes(b.lvl);
    const icon = b.type === 'credits' ? '🪙' : b.type === 'booster' ? '⚡' : b.type === 'bundle' ? '👑' : '🎁';
    return `
      <div class="bp-card ${unl ? 'rar-' + b.rarity : 'locked'}">
        <div class="row-between">
          <span style="font-size:0.7rem;font-weight:900" class="txt-gold">TIER ${b.lvl}</span>
          <span class="txt-${b.rarity}" style="font-size:0.65rem;font-weight:800;text-transform:uppercase">${b.rarity}</span>
        </div>
        <div style="text-align:center;padding:6px 0">
          <div style="font-size:1.8rem;margin-bottom:5px">${icon}</div>
          <div style="font-size:0.78rem;font-weight:700;min-height:34px">${b.label}</div>
          <div class="card-sub" style="font-size:0.68rem">${b.xpReq.toLocaleString('pt-BR')} XP</div>
        </div>
        ${clm ? `<div class="txt-green" style="text-align:center;font-size:0.74rem;font-weight:800">✔ Resgatado</div>`
              : unl ? `<button onclick="claimBP(${b.lvl})" class="btn btn-primary btn-sm" style="width:100%">Resgatar 🎁</button>`
                    : `<div class="card-sub" style="text-align:center">🔒 Bloqueado</div>`}
      </div>`;
  }).join('');
}

function renderTitles() {
  const eq = state.equippedTitle || { subjId: 'port', rankIdx: 0 };
  document.getElementById('titles-equipped-banner').textContent = `Equipado: 🏅 ${TITLE_TRACKS[eq.subjId]?.[eq.rankIdx] || 'Amador'}`;

  document.getElementById('titles-grid').innerHTML = state.subjects.map(s => {
    const m = getSubjectMetrics(s);
    const track = TITLE_TRACKS[s.id];
    const curName = track[m.rankIdx];
    const nxtName = track[m.rankIdx + 1] || null;
    const rar = MASTERY_RARITIES[m.rankIdx];
    const isEq = eq.subjId === s.id && eq.rankIdx === m.rankIdx;

    return `
      <div class="card rar-${rar}" style="display:flex;flex-direction:column;justify-content:space-between;gap:10px">
        <div>
          <div class="row-between">
            <span style="font-size:0.78rem;font-weight:800;color:${s.color}">${s.short}</span>
            <span class="badge txt-${rar}" style="background:var(--bg-elevated)">Nível ${m.rankIdx+1}/6 · ${MASTERY_RARITY_LABELS[m.rankIdx]}</span>
          </div>
          <div class="txt-${rar}" style="font-size:1.15rem;font-weight:900;margin:5px 0">🏅 ${curName}</div>
          <div class="card-sub" style="margin-bottom:8px">
            ${s.id === 'red' ? `Redações: <b>${m.essays}</b> · Média: <b>${m.avgEssay.toFixed(1)}</b> · ` : `Questões: <b>${m.tot}</b> · Líq.: <b>${m.netPct !== null ? m.netPct+'%' : '--'}</b> · `}
            Tempo: <b>${Math.floor(m.min/60)}h${m.min%60}m</b>
          </div>
          <div class="row-between card-sub" style="margin-bottom:4px">
            <span>${nxtName ? `Próximo: <b>${nxtName}</b>` : '👑 Maestria Máxima'}</span>
            <span>${m.masteryPts}${m.nxtTh ? ' / ' + m.nxtTh : ''} pts</span>
          </div>
          <div class="pbar"><div class="pbar-fill" style="width:${m.pctNext}%"></div></div>
        </div>
        <div class="row-between" style="padding-top:8px;border-top:1px solid var(--border)">
          <span class="card-sub" style="font-size:0.68rem">${track.join(' → ')}</span>
          ${isEq
            ? `<span class="badge prereq-unlocked">✔ No HUD</span>`
            : `<button onclick="equipTitle('${s.id}',${m.rankIdx})" class="btn btn-primary btn-sm">Equipar</button>`}
        </div>
      </div>`;
  }).join('');
}

function renderWardrobe() {
  document.getElementById('wardrobe-credits').textContent = state.credits.toLocaleString('pt-BR');
  const eqT = state.equippedTitle || { subjId: 'port', rankIdx: 0 };
  document.getElementById('wardrobe-title-tag').textContent = `🏅 ${TITLE_TRACKS[eqT.subjId]?.[eqT.rankIdx] || 'Amador'}`;
  document.getElementById('wardrobe-stage').innerHTML = renderAvatarSVG(state.equipped, '0 0 440 320', true);

  document.getElementById('wardrobe-loadout').innerHTML = CAT_LIST.map(c => {
    const it = CATALOG.find(x => x.id === state.equipped[c.id]);
    const itemName = it?.name || '--';
    return `<div class="loadout-item" title="${itemName}">
      <div class="card-sub" style="font-size:0.66rem">${c.label}</div>
      <span class="loadout-value txt-${it?.rarity || 'comum'}">${itemName}</span>
    </div>`;
  }).join('');

  document.getElementById('wardrobe-cats').innerHTML = CAT_LIST.map(c =>
    `<button class="pill-tab ${c.id === wardrobeCat ? 'active' : ''}" onclick="wardrobeCat='${c.id}';renderWardrobe()">${c.label}</button>`
  ).join('');

  const items = CATALOG.filter(c => c.cat === wardrobeCat);
  document.getElementById('wardrobe-grid').innerHTML = items.map(it => {
    const owned = state.owned.includes(it.id);
    const eq = state.equipped[it.cat] === it.id;
    return `
      <div class="sub-box rar-${it.rarity}" style="display:flex;flex-direction:column;justify-content:space-between;gap:9px">
        <div>
          <div class="row-between" style="font-size:0.66rem;font-weight:800;text-transform:uppercase">
            <span class="txt-${it.rarity}">${it.rarity}</span>
            <span class="card-sub">${it.streakReq ? `🔥 ${it.streakReq}d seguidos` : it.bp ? `Passe Tier ${it.bp}` : 'Inicial'}</span>
          </div>
          <div style="font-size:0.86rem;font-weight:800;margin-top:4px">${it.name}</div>
        </div>
        ${owned
          ? (eq ? `<span class="badge prereq-unlocked" style="justify-content:center;padding:5px">✔ Equipado</span>`
                : `<button onclick="buyOrEquip('${it.id}')" class="btn btn-blue btn-sm" style="width:100%">Equipar</button>`)
          : it.streakReq
            ? `<span class="badge prereq-locked" style="justify-content:center;padding:5px">🔒 Requer ${it.streakReq}d seguidos</span>`
            : `<button onclick="buyOrEquip('${it.id}')" class="btn ${state.credits >= it.price ? 'btn-primary' : 'btn-ghost'} btn-sm" style="width:100%">🪙 Comprar (${it.price} C)</button>`}
      </div>`;
  }).join('');
}

function renderProgress() {
  const totMin = state.sessions.reduce((a, x) => a + x.min, 0);
  const r = state.sessions.reduce((a, x) => a + x.r, 0);
  const w = state.sessions.reduce((a, x) => a + x.w, 0);
  const totQ = r + w;
  const netPct = totQ > 0 ? Math.round(((r - w) / totQ) * 100) : null;

  let allT = 0, doneT = 0;
  state.subjects.forEach(s => { allT += s.topics.length; doneT += s.topics.filter(t => t.done).length; });
  const cov = Math.round((doneT / Math.max(1, allT)) * 100);
  const rem = allT - doneT;
  const daysEst = rem === 0 ? 0 : Math.ceil((rem * 2) / 2.5);

  document.getElementById('an-hours').textContent = `${Math.floor(totMin/60)}h ${String(totMin%60).padStart(2,'0')}m`;
  document.getElementById('an-net').textContent = netPct !== null ? `${netPct}%` : '--%';
  document.getElementById('an-cov').textContent = `${cov}%`;
  document.getElementById('an-forecast').textContent = rem === 0 ? 'Edital Zerado!' : fmtBR(toKey(addDays(new Date(), daysEst)));

  renderAnalyticsSuite();

  const map = {};
  state.sessions.forEach(s => { const k = s.date.slice(0,10); map[k] = (map[k] || 0) + s.min; });
  const now = new Date();
  let hm = '';
  for (let i = 83; i >= 0; i--) {
    const k = toKey(addDays(now, -i));
    const m = map[k] || 0;
    const col = m === 0 ? 'var(--hm-0)' : m < 30 ? '#065f46' : m < 75 ? '#059669' : m < 130 ? '#10b981' : '#f59e0b';
    hm += `<div class="hm-cell" style="background:${col}" onmouseenter="document.getElementById('hm-info').textContent='${fmtBR(k)} — ${m} min líquidos'" onclick="document.getElementById('hm-info').textContent='${fmtBR(k)} — ${m} min líquidos'"></div>`;
  }
  document.getElementById('heatmap-grid').innerHTML = hm;

  const netTotal = r - w;
  const essaysCount = state.sessions.filter(s => s.subjId === 'red' || s.type === 'Redação').length;
  const dconSubj = state.subjects.find(s => s.id === 'dcon');
  const dconBaseDone = dconSubj ? dconSubj.topics.filter(t => ['dcon_1', 'dcon_3', 'dcon_4'].includes(t.id) && t.done).length : 0;
  const curStreak = getStreak();

  const milestones = [
    { icon: '⚖️', title: 'Base Constitucional', cur: dconBaseDone, target: 3, unit: 'tópicos' },
    { icon: '✍️', title: '10 Redações', cur: essaysCount, target: 10, unit: 'redações' },
    { icon: '🎯', title: '500 Líquidas', cur: Math.max(0, netTotal), target: 500, unit: 'líq.' },
    { icon: '🔥', title: '14 Dias Seguidos', cur: curStreak, target: 14, unit: 'dias' }
  ];

  const mGrid = document.getElementById('milestones-grid');
  if (mGrid) {
    mGrid.innerHTML = milestones.map(ms => {
      const done = ms.cur >= ms.target;
      const pct = Math.min(100, Math.round((ms.cur / ms.target) * 100));
      return `
        <div class="milestone-card ${done ? 'done' : ''}">
          <div class="row-between">
            <span style="font-size:1.15rem">${ms.icon}</span>
            <span class="badge ${done ? 'prereq-unlocked' : 'badge-accent'}">${done ? '✔ Feito' : `${pct}%`}</span>
          </div>
          <div style="font-size:0.82rem;font-weight:800">${ms.title}</div>
          <div>
            <div class="card-sub" style="margin-bottom:4px;font-size:0.72rem">${Math.min(ms.cur, ms.target)} / ${ms.target} ${ms.unit}</div>
            <div class="pbar"><div class="pbar-fill" style="width:${pct}%;background:${done ? 'var(--green)' : 'var(--gold)'}"></div></div>
          </div>
        </div>`;
    }).join('');
  }
}

// =========================================================================
// 10. TIMER, NAVIGATION, MODALS, BACKUP & PARTICLES
// =========================================================================
function setTimerMode(m) {
  pauseTimer(); timer.mode = m; timer.elapsed = 0;
  timer.sec = m === '25' ? 1500 : m === '50' ? 3000 : 0;
  document.querySelectorAll('.seg-btn').forEach(b => b.classList.toggle('active', b.dataset.tmode === m));
  updateTimerUI();
}
function updateTimerUI() {
  const m = Math.floor(timer.sec / 60), s = timer.sec % 60;
  document.getElementById('timer-display').textContent = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  document.getElementById('timer-sub').textContent = timer.running ? `Em foco · Acumulado: ${Math.floor(timer.elapsed/60)}m` : `Acumulado: ${Math.floor(timer.elapsed/60)}m`;
}
function toggleTimer() { timer.running ? pauseTimer() : startTimer(); }
function startTimer() {
  if (timer.running) return;
  timer.running = true;
  document.getElementById('btn-timer-toggle').textContent = '⏸ Pausar';
  timer.iv = setInterval(() => {
    timer.elapsed++;
    if (timer.mode === 'free') timer.sec++;
    else if (--timer.sec <= 0) { timer.sec = 0; pauseTimer(); pullTimerMinutes(); showToast('⏱️ Tempo Concluído!', 'Registre sua sessão agora.'); }
    updateTimerUI();
  }, 1000);
  updateTimerUI();
}
function pauseTimer() {
  timer.running = false; clearInterval(timer.iv);
  document.getElementById('btn-timer-toggle').textContent = '▶ Iniciar';
  updateTimerUI();
}
function resetTimer() { setTimerMode(timer.mode); }
function pullTimerMinutes() {
  pauseTimer();
  if (timer.elapsed > 0) document.getElementById('log-min').value = Math.max(1, Math.round(timer.elapsed / 60));
  updateSessionPreview();
  showToast('⏱️ Minutos puxados', `${document.getElementById('log-min').value} min prontos no formulário.`);
}

function switchTab(t) {
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('active', p.id === 'tab-' + t));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === t));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function studyNow(sId, tId) {
  switchTab('study');
  document.getElementById('log-subject').value = sId;
  onLogSubjectChange(true);
  document.getElementById('log-topic').value = tId;
  updateSessionPreview();
  showToast('🎯 Tópico Carregado', 'Pronto para iniciar no cronômetro.');
}
function launchRecommended() { if (currentRec) { studyNow(currentRec.subj.id, currentRec.topic.id); startTimer(); } }
function toggleTopic(sId, tId) {
  const t = state.subjects.find(x => x.id === sId)?.topics.find(x => x.id === tId);
  if (t) { t.done = !t.done; saveState(); checkNewTitles(); renderAll(); }
}

function openCelebrate(icon, badge, title, desc) {
  document.getElementById('cel-icon').textContent = icon;
  document.getElementById('cel-badge').textContent = badge;
  document.getElementById('cel-title').textContent = title;
  document.getElementById('cel-desc').textContent = desc;
  document.getElementById('modal-celebrate').classList.add('open');
}
function openResetModal() { document.getElementById('modal-reset').classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }
function confirmReset() {
  state = createDefaultState(); saveState(); closeModal('modal-reset'); renderAll();
  showToast('🗑️ Dados Zerados', 'Pronto para começar sua jornada oficial.');
}

function exportJSON() {
  const blob = new Blob([JSON.stringify({ schema: 'prf_command_v6', exportedAt: new Date().toISOString(), data: state }, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = `prf_command_v6_${todayKey()}.json`; a.click();
  URL.revokeObjectURL(url);
  showToast('⬇️ Backup Exportado', 'Arquivo JSON salvo com sucesso.');
}
function importJSON(e) {
  const f = e.target.files[0]; if (!f) return;
  const rd = new FileReader();
  rd.onload = ev => {
    try {
      const p = JSON.parse(ev.target.result);
      const d = p.data || p;
      if (!d.subjects) throw 0;
      state = { ...createDefaultState(), ...d };
      saveState(); renderAll();
      showToast('⬆️ Backup Importado!', 'Todos os dados foram restaurados.');
    } catch { showToast('Erro', 'Arquivo JSON inválido.'); }
  };
  rd.readAsText(f);
}

function showToast(title, body) {
  const wrap = document.getElementById('toast-wrap');
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<div style="font-size:0.82rem;font-weight:800">${title}</div><div class="card-sub" style="margin-top:2px">${body}</div>`;
  wrap.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity 0.3s'; setTimeout(() => el.remove(), 300); }, 3400);
}

function burstParticles(color) {
  const cx = window.innerWidth / 2, cy = window.innerHeight / 3;
  for (let i = 0; i < 22; i++) {
    const sp = document.createElement('div');
    sp.className = 'spark';
    sp.style.left = cx + 'px'; sp.style.top = cy + 'px';
    sp.style.background = i % 2 === 0 ? color : '#06b6d4';
    const ang = (Math.PI * 2 * i) / 22, dist = 70 + Math.random() * 110;
    sp.style.setProperty('--tx', `${Math.cos(ang) * dist}px`);
    sp.style.setProperty('--ty', `${Math.sin(ang) * dist}px`);
    document.body.appendChild(sp);
    setTimeout(() => sp.remove(), 950);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  applyTheme(localStorage.getItem(THEME_KEY) || 'dark');
  reconcileStreakShields();
  setTimerMode('50');
  renderAll();
});
