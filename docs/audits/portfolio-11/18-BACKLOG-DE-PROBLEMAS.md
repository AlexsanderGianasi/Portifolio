# Backlog de problemas

**15 registros** · P0 0 · P1 3 · P2 7 · P3 2 · P4 3. P4 descreve oportunidades. O agrupamento reúne sintomas da mesma causa sob um ID. [JSON estruturado](data/issues.json)

| ID | Prioridade | Problema | Área | Complexidade | Evidência |
|---|---|---|---|---|---|
| [AUD-NAV-001](#aud-nav-001) | P1 | O menu fecha antes de navegar por toque em WebKit | Menu móvel compartilhado | Média | [Evidência](evidences/screenshots/AUD-NAV-001-webkit-apos-toque.png) |
| [AUD-A11Y-001](#aud-a11y-001) | P1 | Nome acessível da prévia omite a palavra visível | Casos expandidos e acionador de prévia | Baixa | [Evidência](data/axe.json) |
| [AUD-PERF-001](#aud-perf-001) | P1 | Carga fria e trabalho de thread principal excedem metas de laboratório | Trajetória, Serviços, catálogo e Bella Massa | Alta | [Evidência](data/performance.json) |
| [AUD-NAV-002](#aud-nav-002) | P2 | Erro EN perde idioma e pulo recarrega arquivo genérico | Fallback e skip link 404 | Média | [Evidência](evidences/screenshots/AUD-NAV-002-404-idioma-foco.png) |
| [AUD-FUN-001](#aud-fun-001) | P2 | Busca de título sem acentos perde HS Imãs | Catálogo de projetos | Baixa | [Evidência](evidences/screenshots/AUD-FUN-001-busca-sem-acento.png) |
| [AUD-MOB-001](#aud-mob-001) | P2 | Ilustração permite scroll horizontal em tablet e paisagem | Hero de Hard e Soft Skills | Baixa | [Evidência](evidences/screenshots/AUD-MOB-001-hard-skills-1024.png) |
| [AUD-MOB-002](#aud-mob-002) | P2 | Mascote intercepta o centro de controles de cards | Mascote fixo sobre catálogos | Média | [Evidência](evidences/screenshots/AUD-MOB-002-mascote-360.png) |
| [AUD-I18N-001](#aud-i18n-001) | P2 | Trocar idioma de um orçamento perde o assunto | Seletor de idioma em Contato | Baixa | [Evidência](evidences/screenshots/AUD-I18N-001-orcamento-ao-trocar-idioma.png) |
| [AUD-PRIV-001](#aud-priv-001) | P2 | Finalidade e processador ficam sem contexto no envio | Formulários EmailJS | Baixa | [Evidência](data/routes.json) |
| [AUD-SEO-001](#aud-seo-001) | P2 | SEO social depende de SITE_URL ausente no build padrão | Configuração de release | Baixa | [Evidência](data/configured-seo.json) |
| [AUD-A11Y-002](#aud-a11y-002) | P3 | A sequência do catálogo pula de h1 direto para h3 | Títulos dos cards no catálogo | Baixa | [Evidência](data/axe.json) |
| [AUD-ARCH-001](#aud-arch-001) | P3 | Documentação confunde rotas e fonte ativa | Documentação e fontes da demo | Baixa | [Evidência](02-INVENTARIO-DA-APLICACAO.md) |
| [AUD-UX-001](#aud-ux-001) | P4 | Atalhos técnicos e catálogo pedem descoberta em camadas | Menu e cards | Média | [Evidência](evidences/screenshots/projetos-390x844-dark-viewport.png) |
| [AUD-REC-001](#aud-rec-001) | P4 | Evidências podem ligar ferramentas a contribuições verificáveis | Competências e estudos de caso | Média | [Evidência](17-AVALIACAO-RECRUTADOR.md) |
| [AUD-UI-001](#aud-ui-001) | P4 | Componentes visuais repetem decisões de superfície | Tokens e variações por rota | Média | [Evidência](04-UI-UX.md) |

## AUD-NAV-001

**O menu fecha antes de navegar por toque em WebKit** · P1 · Navegação

| Campo | Registro |
|---|---|
| Página e componente | Menu móvel compartilhado |
| Ambiente | WebKit 27.2, iPhone 13 emulado, 390 × 844, PT; EN no reteste |
| Frequência | Reproduzido isoladamente e em 10 origens no lote WebKit |
| Reprodução | Abra a Home, toque no menu e toque em Contato. Repita com Serviços e na Home EN. |
| Esperado | O link selecionado abre a rota indicada e o menu fecha depois da interação. |
| Observado | O painel fecha e a URL permanece na origem. Enter e rodapé chegam a Contato. |
| Causa e grau de certeza | Header transfere o foco para Início. O focusout com relatedTarget nulo aciona o fechamento antes de concluir o toque. |
| Impacto técnico | Links do menu ficam indisponíveis por toque no cenário WebKit. |
| Impacto comercial | Pode interromper orçamento e descoberta de serviços. |
| Impacto para recrutamento | Pode impedir acesso a casos e contato profissional. |
| Arquivos envolvidos | src/App.tsx:142 |
| Correção proposta | Tratar toque interno como interação no menu e fechar após ativação real. Preservar Escape, saída de foco por teclado e clique fora. |
| Complexidade e risco | Média · Alto |
| Estado | Confirmado em engine, aparelho físico pendente |

[Evidência principal](evidences/screenshots/AUD-NAV-001-webkit-apos-toque.png) · [Complemento](data/targeted-retests.json)

## AUD-A11Y-001

**Nome acessível da prévia omite a palavra visível** · P1 · Acessibilidade

| Campo | Registro |
|---|---|
| Página e componente | Casos expandidos e acionador de prévia |
| Ambiente | Edge 159, 1440 × 900, PT, escuro |
| Frequência | 3 de 3 diálogos de projeto nas análises axe |
| Reprodução | Abra cada projeto no catálogo, localize a prévia de celular e compare o texto com o nome anunciado. |
| Esperado | O nome acessível contém o rótulo visível, conforme WCAG 2.5.3. |
| Observado | A UI mostra “Interagir”, mas o nome começa por “Testar versão mobile” e omite o texto visível. |
| Causa e grau de certeza | aria-label substitui o rótulo textual, e a legenda tem aria-hidden. |
| Impacto técnico | Controle perde equivalência entre texto visual e comando por voz. |
| Impacto comercial | Dificulta experimentar a demonstração pelo rótulo que aparece. |
| Impacto para recrutamento | Dificulta verificar interatividade com tecnologia assistiva. |
| Arquivos envolvidos | src/project-presentation.tsx:39 |
| Correção proposta | Alinhar nome e legenda a partir da mesma tradução, preservando o contexto do projeto. |
| Complexidade e risco | Baixa · Baixo |
| Estado | Confirmado por axe e código |

[Evidência principal](data/axe.json) · [Complemento](evidences/screenshots/hs-imas-expand-100.png)

## AUD-PERF-001

**Carga fria e trabalho de thread principal excedem metas de laboratório** · P1 · Performance

| Campo | Registro |
|---|---|
| Página e componente | Trajetória, Serviços, catálogo e Bella Massa |
| Ambiente | Edge 159, Lighthouse 13.8 e CDP móvel 390 × 844 com CPU 4× |
| Frequência | Duas amostras frias por rota no perfil 4× e uma rodada Lighthouse |
| Reprodução | Abra Trajetória, Serviços, Projetos e a demo de padaria com cache vazio em rede móvel emulada. |
| Esperado | LCP de referência até 2,5 s e Lighthouse Performance de pelo menos 90. |
| Observado | Trajetória 77/865,5 ms TBT e Serviços 86/498,5 ms TBT. Projetos chegou a 3,50 s de LCP e Bella Massa a 5,24 s no perfil 4×. |
| Causa e grau de certeza | Comprovados volume de mídia PNG na padaria e JS comum. A participação exata de cada efeito na CPU exige perfil isolado. |
| Impacto técnico | Perda de margem em rede/CPU limitada. |
| Impacto comercial | Atraso até identificar oferta ou abrir prova comercial. |
| Impacto para recrutamento | Demonstração parece mais lenta que a interface do portfólio. |
| Arquivos envolvidos | src/App.tsx · src/light-rays.tsx · public/projects/padaria/ |
| Correção proposta | Criar orçamento por rota, converter numa nova exportação autorizada e medir efeitos e hidratação separadamente. |
| Complexidade e risco | Alta · Alto |
| Estado | Confirmado em laboratório |

[Evidência principal](data/performance.json) · [Complemento](evidences/lighthouse/journey.json)

## AUD-NAV-002

**Erro EN perde idioma e pulo recarrega arquivo genérico** · P2 · Navegação

| Campo | Registro |
|---|---|
| Página e componente | Fallback e skip link 404 |
| Ambiente | Edge, 1440 × 900, PT/EN, preview local |
| Frequência | 2 de 2 endereços ausentes amostrados no reteste |
| Reprodução | Acesse /en/unknown-audit/ e /endereco-ausente/. Use Tab e Enter no primeiro link. |
| Esperado | Manter URL inválida, idioma e mover foco para main. |
| Observado | EN mostra PT-BR. Em ambos o pulo abre /404.html#main e troca o documento. |
| Causa e grau de certeza | Fallback do preview sempre usa 404.html. Skip link deriva o caminho conhecido de erro e o base interfere no hash relativo. |
| Impacto técnico | Idioma e URL de erro deixam de corresponder ao contexto. |
| Impacto comercial | Cria hesitação para visitante internacional em uma recuperação. |
| Impacto para recrutamento | A navegação de recuperação parece inacabada. |
| Arquivos envolvidos | vite.config.ts · src/App.tsx:578 · scripts/render.mjs |
| Correção proposta | Resolver fallback EN e construir o pulo para a própria URL em uso. Verificar status no host. |
| Complexidade e risco | Média · Médio |
| Estado | Confirmado no preview e no DOM |

[Evidência principal](evidences/screenshots/AUD-NAV-002-404-idioma-foco.png) · [Complemento](data/reproductions.json)

## AUD-FUN-001

**Busca de título sem acentos perde HS Imãs** · P2 · Busca

| Campo | Registro |
|---|---|
| Página e componente | Catálogo de projetos |
| Ambiente | Edge, Firefox e WebKit, build local; PT e tema escuro no reteste |
| Frequência | Duas formas sem diacrítico no reteste retornaram zero |
| Reprodução | Digite HS Imãs, hs imas e HS IMAS com espaços ao redor. |
| Esperado | Resultados equivalentes para caixa, espaços e diacríticos relevantes ao título. |
| Observado | A busca com acento funciona. Sem acento retorna zero e exibe estado vazio. |
| Causa e grau de certeza | A comparação chama trim e toLocaleLowerCase. Diacríticos não são normalizados. |
| Impacto técnico | Falso negativo previsível em teclados sem acentos. |
| Impacto comercial | Cliente pode concluir que o caso de referência não existe. |
| Impacto para recrutamento | Recrutador pode perder o estudo real. |
| Arquivos envolvidos | src/App.tsx:356 |
| Correção proposta | Normalizar tokens consultados e campos, preservando a escrita exibida. |
| Complexidade e risco | Baixa · Baixo |
| Estado | Confirmado |

[Evidência principal](evidences/screenshots/AUD-FUN-001-busca-sem-acento.png) · [Complemento](data/reproductions.json)

## AUD-MOB-001

**Ilustração permite scroll horizontal em tablet e paisagem** · P2 · Responsividade

| Campo | Registro |
|---|---|
| Página e componente | Hero de Hard e Soft Skills |
| Ambiente | Edge, 768–1201 px nas amostras, PT/EN, escuro |
| Frequência | Quatro rotas afetadas. 11 px a 1024 no reteste |
| Reprodução | Abra /habilidades/ em 1024 × 768 e desloque horizontalmente. |
| Esperado | Largura rolável igual à viewport e nenhum deslocamento horizontal. |
| Observado | A página desloca 11 px. Medições também registraram 8–9 px em tablet e paisagem. |
| Causa e grau de certeza | Ocultar apenas o pseudoelemento da órbita em DevTools eliminou o excesso no reteste, de 11 para 0 px. |
| Impacto técnico | Layout movimenta lateralmente ao rolar e no reflow. |
| Impacto comercial | Prejudica sensação de acabamento em tablet. |
| Impacto para recrutamento | Leitura da página de competências perde estabilidade. |
| Arquivos envolvidos | src/skills-page.css:40 |
| Correção proposta | Conter a decoração sem recortar texto, imagem ou foco. Repetir varredura nas duas perspectivas. |
| Complexidade e risco | Baixa · Baixo |
| Estado | Confirmado e contribuição isolada |

[Evidência principal](evidences/screenshots/AUD-MOB-001-hard-skills-1024.png) · [Complemento](data/targeted-retests.json)

## AUD-MOB-002

**Mascote intercepta o centro de controles de cards** · P2 · Toque

| Campo | Registro |
|---|---|
| Página e componente | Mascote fixo sobre catálogos |
| Ambiente | Edge a 360 × 640 em Projetos EN e 820 × 1180 em Serviços PT |
| Frequência | Dois alvos nomeados no reteste |
| Reprodução | Abra as páginas sem rolar e use hit test no centro do flip visível. |
| Esperado | Centro do controle pertence ao próprio card enquanto estiver visível. |
| Observado | Technical details · HS Imãs e Virar card · Sites Institucionais têm o centro coberto pelo mascote nas amostras. |
| Causa e grau de certeza | Posição fixa e camada do mascote coincidem com o alvo da área scrollável. |
| Impacto técnico | Toque pode abrir assistente em vez do card. |
| Impacto comercial | Adiciona tentativa e erro à consulta de serviço. |
| Impacto para recrutamento | Pode ocultar o atalho técnico. |
| Arquivos envolvidos | src/portfolio-mascot.css · src/project-showcase.css |
| Correção proposta | Reservar um corredor de interação ou mover o acionador quando sobrepor controles ativos. |
| Complexidade e risco | Média · Médio |
| Estado | Confirmado por geometria e hit test |

[Evidência principal](evidences/screenshots/AUD-MOB-002-mascote-360.png) · [Complemento](evidences/screenshots/AUD-MOB-002-mascote-820.png)

## AUD-I18N-001

**Trocar idioma de um orçamento perde o assunto** · P2 · Internacionalização

| Campo | Registro |
|---|---|
| Página e componente | Seletor de idioma em Contato |
| Ambiente | Edge, 390 × 844, PT para EN, tema claro |
| Frequência | Reproduzido com Essencial |
| Reprodução | Abra Contato com reason=quote, subject=Essencial e fragmento do formulário. Escolha EN. |
| Esperado | Preservar a intenção, o assunto traduzido e posição do formulário. |
| Observado | Chega a /en/contact/ com seletor vazio. A query explícita EN traduz o plano corretamente. |
| Causa e grau de certeza | O link de idioma constrói apenas a rota irmã. O prefill já sabe normalizar título de outro idioma. |
| Impacto técnico | Estado compartilhável desaparece ao trocar idioma. |
| Impacto comercial | Pode gerar pedido com serviço indefinido. |
| Impacto para recrutamento | Aumenta dúvida em contato profissional com assunto pré-definido. |
| Arquivos envolvidos | src/App.tsx:188 · src/contact-page.tsx:96 |
| Correção proposta | Preservar reason e subject permitidos e âncora relevante. Preferir slug estável quando possível. |
| Complexidade e risco | Baixa · Médio |
| Estado | Confirmado |

[Evidência principal](evidences/screenshots/AUD-I18N-001-orcamento-ao-trocar-idioma.png) · [Complemento](data/reproductions.json)

## AUD-PRIV-001

**Finalidade e processador ficam sem contexto no envio** · P2 · Privacidade

| Campo | Registro |
|---|---|
| Página e componente | Formulários EmailJS |
| Ambiente | Build local, Contato e formulário opcional em Serviços, PT/EN |
| Frequência | Observação nas duas superfícies |
| Reprodução | Abra o formulário e procure explicação curta do destino e uso dos dados ao enviar. |
| Esperado | Explicar finalidade e disponibilizar informação de privacidade com relação ao contato. |
| Observado | O botão envia nome, e-mail e mensagem ao EmailJS sem aviso junto ao envio. |
| Causa e grau de certeza | Envio está centralizado e a UI atual mostra validação e feedback sem texto de finalidade. |
| Impacto técnico | Dados saem do navegador para um processador, o que pede transparência. |
| Impacto comercial | A ausência reduz previsibilidade para quem informa dados de negócio. |
| Impacto para recrutamento | O fluxo de recrutador também coleta endereço e mensagem. |
| Arquivos envolvidos | src/contact-page.tsx · src/interactive.tsx |
| Correção proposta | Exibir nota proporcional sobre finalidade, canal e política do responsável. Verificar configuração da conta. |
| Complexidade e risco | Baixa · Baixo |
| Estado | Confirmado por código e inspeção de interface |

[Evidência principal](data/routes.json) · [Complemento](../../../src/interactive.tsx)

## AUD-SEO-001

**SEO social depende de SITE_URL ausente no build padrão** · P2 · SEO

| Campo | Registro |
|---|---|
| Página e componente | Configuração de release |
| Ambiente | Build local padrão e build isolado com domínio de teste |
| Frequência | Todos os caminhos no build padrão sem canônica. Configurado validou as famílias amostradas. |
| Reprodução | Gere o build sem SITE_URL, compare com o build isolado e confira head e sitemap. |
| Esperado | A publicação inclui domínio final, canonical, hreflang recíproco, sitemap e OG absoluto. |
| Observado | Default local não gera esses campos. Com SITE_URL produziram-se 50 URLs no sitemap. |
| Causa e grau de certeza | Dependência de ambiente é documentada, mas a confirmação precisa integrar o processo de release. |
| Impacto técnico | Risco operacional de publicar uma saída sem metadados canônicos. |
| Impacto comercial | Compartilhamento pode ficar sem imagem ou URL esperada. |
| Impacto para recrutamento | Casos individuais perdem qualidade de apresentação em links. |
| Arquivos envolvidos | scripts/render.mjs:6 · README.md |
| Correção proposta | Definir ambiente de release e validar saída no host. Garantir aliases canônicos e status 404. |
| Complexidade e risco | Baixa · Baixo |
| Estado | Condição reproduzida, host pendente |

[Evidência principal](data/configured-seo.json) · [Complemento](data/routes.json)

## AUD-A11Y-002

**A sequência do catálogo pula de h1 direto para h3** · P3 · Semântica

| Campo | Registro |
|---|---|
| Página e componente | Títulos dos cards no catálogo |
| Ambiente | Edge, PT, claro e escuro |
| Frequência | Dois scans do catálogo |
| Reprodução | Abra Projetos e liste títulos usando inspector ou leitor. |
| Esperado | Agrupar a coleção sob h2 e então usar h3 nos cards. |
| Observado | Os primeiros títulos de card são h3 sem nível de coleção. |
| Causa e grau de certeza | O componente é compartilhado com Home, que fornece título de seção. O catálogo não fornece equivalente semântico. |
| Impacto técnico | Navegação por títulos fica menos previsível. |
| Impacto comercial | Pequena dificuldade para localizar vitrine por headings. |
| Impacto para recrutamento | Pequena dificuldade para saltar a um estudo. |
| Arquivos envolvidos | src/App.tsx · src/project-showcase.tsx |
| Correção proposta | Adicionar heading de coleção ou ajustar nível de título por contexto. |
| Complexidade e risco | Baixa · Baixo |
| Estado | Confirmado por axe como boa prática |

[Evidência principal](data/axe.json) · [Complemento](data/routes.json)

## AUD-ARCH-001

**Documentação confunde rotas e fonte ativa** · P3 · Manutenção

| Campo | Registro |
|---|---|
| Página e componente | Documentação e fontes da demo |
| Ambiente | Git local e README |
| Frequência | Observação estática |
| Reprodução | Compare tabela de rotas do README com manifesto e entradas de Vite. |
| Esperado | Instruções apontam para rotas e fonte que realmente chegam ao build. |
| Observado | README agrupa Sobre com trajetória e existem implementações de padaria com fontes e saídas distintas. |
| Causa e grau de certeza | O histórico de migração está registrado parcialmente e ainda há fontes legadas. |
| Impacto técnico | Risco de editar componente que não é publicado. |
| Impacto comercial | Pode atrasar atualização de demo e preços ilustrativos. |
| Impacto para recrutamento | Reduz a clareza de manutenção no repositório. |
| Arquivos envolvidos | README.md · projects/padaria/ · public/projects/padaria/ |
| Correção proposta | Identificar entrada ativa e separar descrição de Sobre da trajetória no mapa. |
| Complexidade e risco | Baixa · Baixo |
| Estado | Confirmado por leitura e build |

[Evidência principal](02-INVENTARIO-DA-APLICACAO.md) · [Complemento](../../../README.md)

## AUD-UX-001

**Atalhos técnicos e catálogo pedem descoberta em camadas** · P4 · Descoberta

| Campo | Registro |
|---|---|
| Página e componente | Menu e cards |
| Ambiente | Edge 390 × 844 e 1440 × 900, PT |
| Frequência | Observação editorial nas rotas Projetos e Serviços |
| Reprodução | Tente abrir catálogo e detalhes técnicos partindo do header e dos primeiros cards. |
| Esperado | Destinos e importância dos controles ficam evidentes em uma leitura. |
| Observado | Projetos leva aos destaques, Portfólio ao catálogo, e há ícone de flip mais CTA de caso. |
| Causa e grau de certeza | A hierarquia atual acumula atalhos distintos e depender apenas do ícone atrasa a descoberta. |
| Impacto técnico | Aumenta cliques e tempo de descoberta. |
| Impacto comercial | Cliente pode parar antes dos detalhes de serviço. |
| Impacto para recrutamento | Recrutador pode ficar na Home. |
| Arquivos envolvidos | src/App.tsx · src/project-showcase.tsx |
| Correção proposta | Medir tarefa de descobrir caso, tornar os destinos e a função do flip explícitos. |
| Complexidade e risco | Média · Médio |
| Estado | Oportunidade observada |

[Evidência principal](evidences/screenshots/projetos-390x844-dark-viewport.png) · [Complemento](04-UI-UX.md)

## AUD-REC-001

**Evidências podem ligar ferramentas a contribuições verificáveis** · P4 · Recrutamento

| Campo | Registro |
|---|---|
| Página e componente | Competências e estudos de caso |
| Ambiente | Build local, casos PT/EN, revisão editorial |
| Frequência | Observação em habilidades e projetos |
| Reprodução | Abra Hard Skills e procure, por tecnologia, uma decisão ou contribuição concreta no projeto. |
| Esperado | A técnica aponta contribuição, contexto e evidência. |
| Observado | Há exemplos e classificações honestas, mas alguns rótulos aplicados têm vínculo genérico ao caso. |
| Causa e grau de certeza | Os itens de habilidade e o catálogo de evidências são declarados em blocos separados. |
| Impacto técnico | Pouca ligação verificável entre habilidade e decisão de implementação. |
| Impacto comercial | Limita a prova do valor técnico para serviço específico. |
| Impacto para recrutamento | Recrutador precisa abrir vários estados para avaliar autoria. |
| Arquivos envolvidos | src/skills-content.ts · src/portfolio-projects.ts |
| Correção proposta | Vincular contribuições reais a código, decisões e casos autorizados. |
| Complexidade e risco | Média · Baixo |
| Estado | Oportunidade editorial |

[Evidência principal](17-AVALIACAO-RECRUTADOR.md) · [Complemento](../../../src/skills-content.ts)

## AUD-UI-001

**Componentes visuais repetem decisões de superfície** · P4 · Design system

| Campo | Registro |
|---|---|
| Página e componente | Tokens e variações por rota |
| Ambiente | Build local, inspeção visual e detector |
| Frequência | Observado nas famílias Contato, Serviços, Projetos e Habilidades |
| Reprodução | Compare estados de botão, card, borda e filtro nas quatro famílias. |
| Esperado | As variações funcionais partem de tokens consistentes. |
| Observado | Existe identidade comum e há declarações por rota para cores, reflexos e raios semelhantes. |
| Causa e grau de certeza | Tokens centrais coexistem com regras específicas e domínio cromático dos casos. |
| Impacto técnico | Custo de manutenção de contraste e tema cresce. |
| Impacto comercial | A experiência pode perder consistência nas próximas expansões. |
| Impacto para recrutamento | Qualidade do sistema fica mais difícil de evidenciar no código. |
| Arquivos envolvidos | src/design-tokens.css · src/contact-page.css · src/skills-page.css · src/project-showcase.css |
| Correção proposta | Consolidar tokens sem apagar identidade de projeto ou estados aprovados. |
| Complexidade e risco | Média · Médio |
| Estado | Oportunidade de manutenção |

[Evidência principal](04-UI-UX.md) · [Complemento](data/impeccable.json)
