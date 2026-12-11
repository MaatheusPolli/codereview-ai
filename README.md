# 🔍 CodeReview AI — Revisão local de código

O **CodeReview AI** é um MVP experimental de revisão de código no navegador. Ele usa a Prompt API do Chrome para executar o modelo localmente, combina os achados com regras locais e apresenta sugestões, histórico e exportação.

> [!IMPORTANT]  
> Este é um **MVP experimental**. A revisão por IA depende da disponibilidade da Prompt API e do modelo no Chrome do dispositivo.

## 🚀 Funcionalidades Principais

- **Revisão Especialista (Senior Review):** O sistema opera permanentemente no modo Expert, focando em bugs críticos, falhas de segurança (Injection, XSS), Memory Leaks, Escalabilidade e falhas lógicas.
- **Recuperação Inteligente de JSON:** Lógica avançada para lidar com as respostas do Gemini Nano, garantindo a exibição correta mesmo em modelos mais leves.
- **Comparação Visual Antes/Depois:** Blocos visuais que mostram o código original e a sugestão de refatoração para facilitar a análise.
- **Processamento local:** O aplicativo não envia o código revisado para um servidor. Os recursos visuais são servidos do próprio projeto em `vendor/`.
- **Preferências de severidade:** Configuração local por categoria na aba Settings.
- **Linguagens:** JavaScript/TypeScript, Pascal/Delphi, SQL, XML, Python, Go e Rust.

## 🛠️ Objetivos de Estudo (v0.1.0)

- **Estudo de Prompt Engineering:** Otimização de instruções para modelos locais menores.
- **Resiliência de Parsing:** Criação de parsers tolerantes a falhas para saídas de IA não determinísticas.
- **Web AI Integration:** Demonstração prática da integração com a Prompt API (`LanguageModel`) e a Language Detector API.

## 🧩 Como funciona

1. **Detecção de linguagem:** extensão do arquivo e heurísticas de conteúdo identificam a linguagem.
2. **Contexto especialista:** `contextService` carrega o guia da linguagem em `context/<linguagem>.md`.
3. **Revisão:** `aiService` monta o prompt, executa no Gemini Nano e recupera o JSON da resposta, mesmo que ele venha malformado.
4. **Exibição:** `views/view.js` mostra cada achado com categoria, severidade e comparação antes/depois. O histórico fica salvo localmente (`historyService`).

## 📂 Estrutura

```text
├── index.html / index.js / style.css
├── controllers/reviewController.js
├── services/        aiService, contextService, historyService, languageDetectorService, regexService
├── views/view.js
├── context/         javascript.md, pascal.md, sql.md, xml.md, python.md, go.md, rust.md
├── examples/        trechos com problemas para testar (delphi, js, sql, xml)
└── tests/           node/*.test.js (npm test, roda no CI), unit/*.test.js + index.html (navegador), eval/ (recall)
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
4.  **Testar:**
    - `npm test`: testes unitários em Node (`node:test`, sem navegador). É o que roda no CI.
    - `npm run test:browser`: teste de interface no Chrome headless com IA simulada. Exercita revisão, resultados, botões de exportação e navegação.
    - O histórico e os analytics são testados em Node com IndexedDB simulado. O Chrome headless deste ambiente não concluiu a abertura de um IndexedDB real.

## 📏 Avaliação (recall)

- Conjunto fixo em `tests/eval/dataset.json` com os trechos de `examples/` e os achados esperados (categoria + linha).
- `tests/eval/recall.js` calcula o recall geral e por categoria (tolerância de ±2 linhas).
- Para medir no modelo real, execute `npm start`, abra `http://localhost:8080/tests/eval/browser.html` no Chrome com a Prompt API disponível e clique em **Executar avaliação**. A página mostra o progresso, o recall da IA e o recall combinado com regex; também permite baixar o JSON com data, navegador e achados por arquivo. Cada caso tem limite de dois minutos para evitar espera indefinida.
- **Resultado real:** ainda não registrado neste repositório. Os testes em Node usam mocks e não medem a qualidade do Gemini Nano. Não interprete a aprovação do CI como métrica de recall do modelo.
- Limite de entrada: `MAX_INPUT_CHARS` (60.000 caracteres) em `services/aiService.js`. Acima disso a revisão é bloqueada com aviso.

## 🎬 Roteiro de demonstração

1. Execute `npm install` e `npm start`. Abra `http://localhost:8080` no Chrome com a Prompt API disponível.
2. Carregue `examples/javascript_bad.js`, confirme a linguagem selecionada e clique em **Review Code**.
3. Mostre os achados por severidade e a comparação do trecho original com a sugestão. Exporte em Markdown ou clique em **Save as PDF** e selecione “Salvar como PDF” na janela de impressão do navegador.
4. Abra **History** para mostrar o registro local e **Settings** para alterar a prioridade de uma categoria; faça uma nova revisão para observar a preferência.
5. Execute a avaliação acima e apresente o resultado JSON junto da demo. Um erro da API ou JSON inválido aparece como erro, sem salvar uma revisão enganosa no histórico.

**Limitações verificáveis:** a disponibilidade do Gemini Nano depende do Chrome e do dispositivo; a execução real da revisão e o recall precisam ser conferidos nesse ambiente. Neste ambiente de desenvolvimento, o Chrome headless expôs `LanguageModel`, mas a chamada `availability()` não respondeu em cinco segundos, então não há métrica real nem GIF de uma revisão com o modelo. Os recursos da interface não dependem de CDN; o aplicativo é servido localmente com `npm start`, inclusive sem conexão externa. A primeira obtenção do modelo pode exigir conexão.

## 🗺️ Planejamento

- Ideias de longo prazo: [roadmap.md](roadmap.md)

## Licença

Este projeto usa **licença dupla**. O texto completo está em [LICENSE](LICENSE).

- **Uso pessoal, educacional e não comercial:** livre, nos termos da licença MIT (mantenha o aviso de copyright).
- **Uso comercial:** exige licença comercial. Isso inclui usar em produto ou serviço comercial, vender acesso ou derivados, usar em atividades com fins lucrativos e implantar em empresas.

Contato para licença comercial: ma.polli@hotmail.com
