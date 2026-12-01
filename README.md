# 🚌 Piu Piu — Guia Operacional BRT Santa Maria

**Piu Piu** é um Progressive Web App (PWA) *mobile-first* e *offline-first* desenvolvido para consulta rápida de linhas, boxes de embarque, estações do corredor BRT Sul e frequências de horários no **Terminal BRT Santa Maria (DF)**.

Criado para agilizar o atendimento e a orientação aos passageiros na operação diária do terminal, funcionando instantaneamente mesmo sem conexão com a internet.

---

## 🎯 Funcionalidades Principais

* **Navegação Rápida em Grade 3x3:** Acesso direto aos **Boxes 01 a 08** e a uma aba dedicada exclusivamente às **Estações** do corredor BRT Sul.
* **Busca Inteligente Offline:** Pesquisa instantânea por número da linha, destino, palavras-chave, estações intermediárias (Park Way, Catetinho, Periquito, Santos Dumont, Terminal Asa Sul) ou pontos de interesse (como hospitais no HRSM e Plano Piloto).
* **Frequência e Horários:** Exibição clara dos intervalos e janelas de operação das linhas principais (ex.: `0.255` a cada 15 min, `2302` a cada 6 min, `2301` e `251.6` a partir das 15h e saídas especiais a partir das 16h).
* **Gestão Dinâmica (`localStorage`):** Interface integrada para cadastrar, editar ou atualizar linhas, boxes e frequências diretamente pelo celular conforme mudanças operacionais.
* **Assistente de IA Opcional (Google Gemini API):** Integração via chave própria do usuário para responder dúvidas complexas sobre itinerários com base na base de dados local do terminal.
* **100% Offline e Instalável (PWA):** Utiliza *Service Worker* (`sw.js`) e `manifest.json` para instalação nativa na tela inicial do Android e funcionamento completo sem sinal de rede.

---

## 🛠️ Tecnologias Utilizadas

* **HTML5 Semântico**
* **CSS3** (Layout responsivo *mobile-first*, paleta de alto contraste em amarelo, azul, preto e branco)
* **JavaScript (ES6+)** (Manipulação de DOM, filtros em tempo real e persistência via `localStorage`)
* **PWA APIs** (`manifest.json` e `Service Worker` para cache offline)
* **Google Gemini API** (`gemini-2.5-flash` para consultas assistidas por IA)

---

## 📂 Estrutura do Projeto

```text
brt-santa-maria/
├── index.html      # Estrutura principal da interface e modais de cadastro/configuração
├── style.css       # Estilização mobile-first, cards, badges de frequência e grade 3x3
├── app.js          # Base de dados inicial, motor de busca offline, CRUD e integração Gemini
├── manifest.json   # Metadados do PWA para instalação nativa no Android
├── sw.js           # Service Worker responsável pelo cache e funcionamento offline
└── icon-512.png    # Ícone oficial do aplicativo (512x512px)

