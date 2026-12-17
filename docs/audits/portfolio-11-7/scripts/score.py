import json
from pathlib import Path
from statistics import mean


data = Path(__file__).resolve().parents[1] / "data"
groups = {
    "Produto": (0.35, [
        ("Identidade visual", 8.5, 8.8, "Identidade e arte consistentes nas capturas", "Contraste em gradientes apenas amostrado", "alta"),
        ("UI Design", 8.0, 8.4, "Hierarquia clara e controles distinguíveis", "Abertura de Serviços densa e conflito no cabeçalho com escala ampliada", "alta"),
        ("UX Design", 7.5, 8.3, "Menu, catálogo e orçamento navegam com intenção preservada", "Envio desabilitado avisado tarde e catálogo ainda pede submenu", "alta"),
        ("Consistência visual", 7.5, 8.1, "Tokens e componentes de foco compartilhados", "Variantes de superfícies continuam dispersas", "média"),
        ("Home", 8.5, 8.8, "Cargo, disponibilidade, currículo e ações claras na primeira tela", "Informação de contato no mobile depende do menu ou ícones", "alta"),
        ("Minha trajetória", 7.5, 8.1, "Dez capítulos, 20 transições em sequência e modo leitura", "Carga cinematográfica e custo inicial sensível ao ambiente", "alta"),
        ("Projetos", 8.0, 8.3, "Busca normalizada, cases e diálogos com foco revisado", "Rolagem lateral no aumento da escala e descoberta em duas camadas", "alta"),
        ("Habilidades", 8.0, 8.1, "Níveis, competências e evidência por projeto", "Rolagem lateral sob ampliação, evidências incompletas de autoria", "alta"),
        ("Serviços", 8.0, 8.4, "Guia, comparação, preços e contexto em dois idiomas", "Densidade visual e alguns passos extras na descoberta de ofertas", "alta"),
        ("Contato", 8.5, 8.5, "Três intenções, privacidade, WhatsApp no Hero e recuperação", "Formulário desabilitado com aviso tardio e atalho abaixo da dobra em paisagem", "alta"),
        ("Animações", 7.5, 8.0, "Navegação preservada, movimento reduzido e ciclos consistentes", "Composição sensível e título tardio na demo", "média"),
    ]),
    "Técnica": (0.40, [
        ("Performance", 6.5, 6.7, "Dez orçamentos, imagens otimizadas e chunks seletivos", "Metas de laboratório críticas sem comprovação e Bella Massa tardia", "média"),
        ("Acessibilidade", 7.0, 7.7, "Foco, nome das prévias e 54 estados axe sem violação automática", "Reflow com texto ampliado e tecnologias assistivas físicas pendentes", "alta"),
        ("Arquitetura", 8.0, 8.6, "Prerender, catálogos, demos isoladas e fronteiras documentadas", "Coordenação entre efeitos e registro editorial continua exigindo cautela", "alta"),
        ("Qualidade do código", 7.5, 8.3, "Suítes ampliadas, arquivos de conteúdo tipados e falha de chunk tratada", "Registro parcial do importador produz erro genérico e há CSS repetido", "alta"),
        ("Segurança local", 7.5, 8.3, "Artefato auditado, CSP local e perfil sem envio", "Sandbox de demos pede revisão por origem e controles reais de conta não exercitados", "média"),
        ("SEO local", 8.0, 8.8, "50 URLs com canonicals, hreflang e XML reproduzível", "Implantação e cards sociais ainda dependem de aceitação externa", "alta"),
        ("Internacionalização", 7.5, 8.7, "Menus, erros, navegação e orçamentos recíprocos", "Currículo ainda em português e algumas dobras variam por idioma", "alta"),
    ]),
    "Dispositivos/aparência": (0.15, [
        ("Desktop", 8.5, 8.8, "11 viewports incluindo ultrawide, temas coerentes", "Densidade maior em Serviços e reflow com texto ampliado", "alta"),
        ("Mobile", 7.0, 8.3, "Toques WebKit locais, menu e nenhuma colisão de centro medida", "Contato direto em paisagem pede rolagem e aparelhos não exercitados", "alta"),
        ("Tablet", 7.5, 8.3, "Reflow padrão na faixa histórica e alvos livres", "Ampliação de texto reintroduz rolagem e orientação física ainda não validada", "alta"),
        ("Tema claro", 8.0, 8.4, "Capturas e contraste amostral coerentes", "Amostras de gradiente não cobrem todas as superfícies", "média"),
        ("Tema escuro", 8.5, 8.7, "Hierarquia, cor e persistência em todas as superfícies amostradas", "Combinações especiais de vidro precisam de revisão adicional", "média"),
    ]),
    "Audiências": (0.10, [
        ("Comercial", 8.0, 8.5, "Preços coerentes, contexto por serviço e escopo claro", "Formulário desabilitado informa tarde e WhatsApp em paisagem fica baixo", "alta"),
        ("Recrutamento", 8.0, 8.5, "Proposta, portfólio verificado, código e PDF encontrados", "Autoria granular, currículo e LinkedIn ainda dependem do proprietário", "média"),
    ]),
}
result = {
    group: {"weight": weight, "beforeMean": mean(row[1] for row in rows), "afterMean": mean(row[2] for row in rows),
            "criteria": [{"name": name, "before": before, "after": after, "strength": strength,
                          "deduction": deduction, "confidence": confidence}
                         for name, before, after, strength, deduction, confidence in rows]}
    for group, (weight, rows) in groups.items()
}
result["weighted"] = {phase: round(sum(item["weight"] * item[key] for item in result.values()), 2)
                      for phase, key in (("before","beforeMean"),("after","afterMean"))}
(data / "scores.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
