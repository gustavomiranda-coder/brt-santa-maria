# 🚌 Piu Piu - Guia Operacional BRT Santa Maria

**Piu Piu** é um Progressive Web App (PWA) *mobile-first* e *offline-first* desenvolvido para agilizar a consulta de linhas, boxes de embarque, estações do corredor BRT Sul e frequências de horários no **Terminal BRT Santa Maria (DF)**.

---

## ❗ Problema
No dia a dia do Terminal BRT Santa Maria, a alta rotatividade de passageiros, a variedade de linhas (paradoras, expressas, conexões e saídas especiais por horário) e a instabilidade de sinal de internet móvel dentro das plataformas dificultam a consulta rápida. Dependências de planilhas pesadas, anotações dispersas ou memória geram atrasos no atendimento e aumentam o risco de embarque incorreto.

## 💡 Solução
Um aplicativo web leve, instalável direto no Android e **100% funcional sem internet**, que organiza a operação do terminal em uma grade visual intuitiva (Boxes 01 a 08 + Estações). Quando conectado, o app também oferece suporte inteligente para dúvidas complexas de itinerário, rotas via Google Maps, bloco de notas operacional e atualização dinâmica dos dados direto pelo celular.

---

## 🎯 Público-Alvo
* **Equipe de Apoio e Operação do Terminal (Jovens Aprendizes, fiscais e orientadores):** Para responder dúvidas dos usuários em segundos durante o embarque.
* **Passageiros do Transporte Coletivo do DF:** Usuários recorrentes ou eventuais que precisam identificar rapidamente qual linha e qual box atendem ao seu destino.

---

## 🔄 Fluxo Principal de Uso
1. **Abertura Instantânea:** O usuário abre o ícone do app na tela inicial do celular (mesmo em Modo Avião ou sem sinal de rede).
2. **Escolha de Consulta:**
   * **Por Box ou Estação:** Toca diretamente no card desejado na grade 3x3 (Boxes 01 a 08 ou na aba dedicada de Estações do corredor).
   * **Por Busca Rápida:** Digita o número da linha, bairro, estação intermediária ou ponto de interesse (ex.: "hospital", "Rodoviária", "Park Way") na barra de pesquisa.
3. **Visualização do Resultado:** O sistema exibe o card da linha com o número, destino, box correspondente, etiqueta de frequência e botão direto para visualizar a rota no Google Maps.
4. **Anotações e Atualizações Operacionais:** Utiliza o Bloco de Notas offline (com lixeira) para recados de turno, aciona a IA para cruzamento de rotas ou edita linhas diretamente pelo celular.

---

## ⚙️ Funcionalidades Detalhadas
* **Navegação em Grade 3x3:** Acesso rápido aos **Boxes 01 a 08** (incluindo o **W3 Expresso** a partir das 15h no Box 06 junto às linhas de Taguatinga) e à aba **Estações** (contemplando a duplicidade operacional das linhas do corredor BRT: `2302` paradora nas estações Santos Dumont, Park Way, Periquito, Catetinho, Terminal Asa Sul e Eixo Sul; `2301` expressa; `2303` W3 Sul com parada na Estação Park Way; além das linhas de referência do Gama `2202` e `2205`).
* **Frequência e Horários:** Exibição clara dos intervalos e janelas de operação pré-carregados (`0.255` a cada 15 min, `2302` a cada 6 min, `2301` e `251.6` a partir das 15h e saídas especiais `2303`, `2306`, `2308`, `2309` e `2310` a partir das 16h).
* **Integração com Google Maps:** Botão "Ver no Mapa" via Deep Links universais para abrir rotas de transporte público diretamente no aplicativo de mapas, sem custo de API.
* **Bloco de Notas Offline com Lixeira:** Área de anotações rápidas salva no `localStorage` com suporte a exclusão segura (Lixeira com opções de restaurar ou apagar definitivamente).
* **Guia Rápido de Hospitais na Busca:** Ao pesquisar por "hospital", exibe um card de resumo orientando sobre o HRSM (`3213`, `3315`, `3314`) e o Plano Piloto (`2302` Hospital de Base e `2303` W3 Sul/clínicas).
* **Gestão Dinâmica (`localStorage`):** Formulário integrado para cadastrar, editar ou atualizar linhas, boxes e frequências diretamente no dispositivo.
* **100% Offline e Instalável (PWA):** Armazenamento local em cache via *Service Worker* (`sw.js`) e configuração de instalação nativa no Android via `manifest.json`.

---

## 🤖 Inteligência Artificial (Google Gemini)
O aplicativo conta com uma camada opcional de IA integrada via **Google Gemini API (`gemini-2.5-flash`)**, configurada pelo próprio usuário através de chave pessoal armazenada localmente (`localStorage`):
* **Contexto Dinâmico:** Ao receber uma pergunta, o app envia toda a base atualizada de linhas, boxes, estações e frequências salvas no dispositivo como contexto para o modelo.
* **Respostas Diretas:** A IA é instruída a responder de forma ultra-curta e objetiva, destacando o **número da linha** e o **box de embarque** para não atrasar o atendimento na plataforma.
* **Fallback Seguro:** Caso o aparelho esteja sem conexão ou sem chave configurada, o app exibe um aviso amigável e mantém a busca offline tradicional operando normalmente.

---

## 🛠️ Tecnologias & Estrutura do Projeto
* **Frontend:** HTML5 Semântico, CSS3 (*mobile-first*, paleta de alto contraste em amarelo, azul, preto e branco) e JavaScript (ES6+).
* **Persistência & Offline:** `localStorage`, `manifest.json` e Service Worker (`sw.js`).
* **IA & Mapas:** Google Gemini API (`gemini-2.5-flash`) e Google Maps Universal URLs.

    brt-santa-maria/
    ├── index.html      # Interface principal, grade 3x3, bloco de notas e modais
    ├── style.css       # Estilização responsiva, cards e badges de frequência
    ├── app.js          # Base de dados inicial, busca offline, notas, CRUD e Gemini
    ├── manifest.json   # Metadados do PWA para instalação nativa no Android
    ├── sw.js           # Service Worker para cache e funcionamento 100% offline
    └── icon-512.png    # Ícone oficial do aplicativo (512x512px)

---

## 🚀 Como Instalar e Usar

### No Celular (via GitHub Pages)
1. Acesse o link publicado via **GitHub Pages** no navegador Google Chrome (Android).
2. Aguarde o carregamento inicial para que o *Service Worker* salve os arquivos em cache.
3. No menu do navegador (três pontinhos), toque em **Instalar aplicativo** ou **Adicionar à tela inicial**.
4. *(Opcional)* Na aba de configurações do app, cole sua chave gratuita do Google AI Studio para ativar o botão de consulta com IA.

### Execução Local
A aplicação ficará disponível em:
`http://127.0.0.1:8765/`

---

## 🗺️ Roadmap (Próximas Funcionalidades)
* **Galeria de Fotos Operacional (100% Offline):**
  * **Captura e Upload Rápido:** Área dedicada para tirar fotos direto pela câmera ou importar imagens da galeria do celular (como tabelas impressas de horários, escalas, mapas e avisos do terminal).
  * **Armazenamento Offline (`IndexedDB`):** Salvamento local das imagens comprimidas diretamente no navegador, garantindo acesso instantâneo mesmo sem sinal de internet nas plataformas.
  * **Organização e Zoom:** Categorização por Box ou Estação, legenda rápida para busca e visualização em tela cheia com zoom para leitura fácil de horários pequenos.
  * **Lixeira Integrada:** Suporte para mover fotos antigas para a lixeira antes da exclusão definitiva.
 
---

## 🚧 Status
Em desenvolvimento

O projeto encontra-se em fase de construção e validação do MVP.


