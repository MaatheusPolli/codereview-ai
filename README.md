# 🔍 CodeReview AI — Revisor Sênior Offline (v0.0.2)

O **CodeReview AI** é uma **Prova de Conceito (PoC)** e um projeto de estudo sobre a IA nativa do Chrome. Ele usa o modelo **Gemini Nano** (Prompt API) para realizar revisões de código de forma 100% local, garantindo privacidade absoluta e explorando o futuro das IAs "Edge".

> [!IMPORTANT]  
> Este é um **protótipo experimental**. Seu objetivo principal é demonstrar a viabilidade de análises semânticas locais no navegador e servir como base de estudo para as novas APIs de IA do Google Chrome.

## 🚀 Funcionalidades Principais

- **Revisão Especialista (Senior Review):** O sistema opera permanentemente no modo Expert, focando em bugs críticos, falhas de segurança (Injection, XSS), Memory Leaks, Escalabilidade e falhas lógicas.
- **Recuperação Inteligente de JSON:** Lógica avançada para lidar com as respostas do Gemini Nano, garantindo a exibição correta mesmo em modelos mais leves.
- **Comparação Visual Antes/Depois:** Blocos visuais que mostram o código original e a sugestão de refatoração para facilitar a análise.
- **Privacidade por Design:** Como o processamento ocorre no dispositivo, nenhuma linha de código sai da máquina do usuário.

## 🛠️ Objetivos de Estudo (v0.0.2)

- **Estudo de Prompt Engineering:** Otimização de instruções para modelos locais menores.
- **Resiliência de Parsing:** Criação de parsers tolerantes a falhas para saídas de IA não determinísticas.
- **Web AI Integration:** Demonstração prática da integração com a Prompt API (`LanguageModel`) e a Language Detector API.

## 🧩 Como funciona

1. **Detecção de linguagem:** `languageDetectorService` + `regexService` identificam JavaScript, Pascal/Delphi, SQL ou XML.
2. **Contexto especialista:** `contextService` carrega o guia da linguagem em `context/<linguagem>.md`.
3. **Revisão:** `aiService` monta o prompt, executa no Gemini Nano e recupera o JSON da resposta, mesmo que ele venha malformado.
4. **Exibição:** `views/view.js` mostra cada achado com categoria, severidade e comparação antes/depois. O histórico fica salvo localmente (`historyService`).

## 📂 Estrutura

```text
├── index.html / index.js / style.css
├── controllers/reviewController.js
├── services/        aiService, contextService, historyService, languageDetectorService, regexService
├── views/view.js
├── context/         javascript.md, pascal.md, sql.md, xml.md
├── examples/        trechos com problemas para testar (delphi, js, sql, xml)
└── tests/           unit/*.test.js + tests/index.html (runner no navegador)
```

## 📦 Instalação e Configuração

1.  **Requisitos:** Google Chrome com a IA integrada (Gemini Nano) disponível. Em versões em que a Prompt API ainda é experimental para páginas web, use o Chrome Dev/Canary e ative as flags abaixo.
2.  **Ativar IA Nativa:**
    - Vá em `chrome://flags/#optimization-guide-on-device-model` -> Defina como **Enabled (BypassPrefRequirement)**.
    - Vá em `chrome://flags/#prompt-api-for-gemini-nano` -> Defina como **Enabled**.
3.  **Executar:**
    ```bash
    npm install
    npm start        # http-server em http://localhost:8080
    ```
4.  **Testar:** abra `tests/index.html` no navegador, com o servidor rodando.

## 🗺️ Planejamento

- Ideias de longo prazo: [roadmap.md](roadmap.md)

## Licença

Este projeto usa **licença dupla**. O texto completo está em [LICENSE](LICENSE).

- **Uso pessoal, educacional e não comercial:** livre, nos termos da licença MIT (mantenha o aviso de copyright).
- **Uso comercial:** exige licença comercial. Isso inclui usar em produto ou serviço comercial, vender acesso ou derivados, usar em atividades com fins lucrativos e implantar em empresas.

Contato para licença comercial: ma.polli@hotmail.com
