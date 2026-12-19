# Secretaria Virtual — Faculdade de Medicina (FAMED / UFPA)

> **Assistente Virtual Inteligente para Atendimento Acadêmico com Busca Híbrida (BM25 + Vetorial), Query Rewriting Conversacional, Integração em Tempo Real com o Google Calendar e Deploy em Produção via Docker + HTTPS.**

🌐 **Acesso em produção:** [https://sv.famed.ufpa.br](https://sv.famed.ufpa.br) · **Integrado ao portal oficial:** [https://faculdademedicina.ufpa.br](https://faculdademedicina.ufpa.br)

---

## 📌 Sumário

- [Visão Geral](#-visão-geral)
- [Principais Funcionalidades](#-principais-funcionalidades)
- [Arquitetura da Solução](#-arquitetura-da-solução)
- [Base de Conhecimento Curada](#-base-de-conhecimento-curada)
- [Stack Tecnológica](#-stack-tecnológica)
- [Estrutura do Repositório](#-estrutura-do-repositório)
- [Guia de Instalação Local (Desenvolvimento)](#-guia-de-instalação-local-desenvolvimento)
- [Deploy em Produção com Docker e HTTPS](#-deploy-em-produção-com-docker-e-https)
- [Integração no Portal Oficial (Joomla / ?embed=1)](#-integração-no-portal-oficial-joomla--embed1)
- [Manutenção e Operação Contínua](#-manutenção-e-operação-contínua)
- [Variáveis de Ambiente (.env)](#-variáveis-de-ambiente-env)
- [Endpoints da API](#-endpoints-da-api)
- [Privacidade e Conformidade com a LGPD](#-privacidade-e-conformidade-com-a-lgpd)
- [Créditos e Licença](#-créditos-e-licença)

---

## 📖 Visão Geral

A **Secretaria Virtual da FAMED/UFPA** é um assistente conversacional inteligente desenvolvido para orientar discentes, docentes e técnico-administrativos da Faculdade de Medicina da Universidade Federal do Pará. O sistema oferece acesso rápido, gratuito e disponível 24 horas a normas regimentais, fluxos processuais no SAGITTA/SIGAA, prazos do calendário acadêmico e agendamentos institucionais de salas.

A aplicação opera com arquitetura **RAG (*Retrieval-Augmented Generation*)** estritamente ancorada em documentos oficiais curados e na agenda institucional em tempo real, prevenindo alucinações e exibindo sempre as fontes consultadas e links diretos clicáveis.

---

## ✨ Principais Funcionalidades

### 1. Busca Híbrida (BM25 + ChromaDB com RRF)
- Combina **busca semântica vetorial (ChromaDB)** com **busca léxica exata (BM25 em português)** por meio de *Reciprocal Rank Fusion* (`hybrid_retrieve` em `backend/app/rag/vectorstore.py`), com filtragem de ruído por distância semântica (`RETRIEVER_K=4`).
- Garante precisão tanto em perguntas em linguagem natural quanto em siglas curtas e códigos acadêmicos (`TEA`, `TDAH`, `SAPE`, `PEAPS`, `TCC`, `TAE`, `2027.1`–`2027.4`).
- Base indexada com **267 chunks** extraídos de **22 documentos curados em Markdown**, incluindo:
  - **Calendário Acadêmico 2027 oficial da UFPA** (Resolução nº 6.115/2026 – CONSEPE, períodos `2027.1`, `2027.2`, `2027.3` e `2027.4`, feriados nacionais, estadual e municipais por campus, colação de grau e prazos acadêmicos).
  - PPC Medicina 2025 vs. PPC 2010, Estrutura Curricular e Diretrizes Curriculares Nacionais.
  - Regulamento do Ensino de Graduação e Regimentos (UFPA e FAMED).
  - Guia de Serviços Acadêmicos e FAQ oficial da Secretaria da FAMED (2ª chamada em 72h úteis, avaliação substitutiva, aproveitamento de estudos, TCE, estágio de férias, revisão de conceito e assinatura de documentos para o CEP).
  - Normas e Manual de Formatação de TCC / LAEPE, Atividades Complementares e Flexibilizadas, Tutoria, NDE e NAP.
  - Serviços de apoio: **SAPE**, **PEAPS** (apoio psicossocial) e **CADES/DAcess** (acessibilidade e adaptações razoáveis para PcD, TEA e TDAH).

### 2. Conversational RAG com Query Rewriting Sob Demanda
- **Reescrita de Pergunta Independente (*Standalone Question*):** Quando a nova mensagem depende do histórico recente (anáforas como *"dele"*, *"disso"* ou continuações como *"e se passar do prazo?"*, *"e amanhã?"*), o `ChatOllama` reescreve a dúvida em uma pergunta completa antes da busca (`backend/app/rag/context.py`).
- **Economia de Latência em CPU:** Perguntas autossuficientes com domínio explícito pulam a etapa extra de reescrita (`needs_llm_rewrite`), evitando chamadas duplas ao LLM e mantendo o prompt final livre de respostas antigas.
- **Query Augmentation Temporal:** Detecta termos como *"atual"*, *"hoje"* ou *"esse período"* e injeta automaticamente o código do período letivo vigente em `backend/app/rag/chain.py`.
- **Atalho instantâneo:** Cumprimentos e agradecimentos respondem imediatamente por regex sem acionar o LLM.

### 3. Integração em Tempo Real com Google Calendar
- Conexão via **Google Calendar API v3 (Service Account)** em modo somente leitura (`calendar.readonly`) monitorando as agendas institucionais e salas da FAMED (`backend/app/integrations/google_calendar.py`).
- Classificador de intenção em `backend/app/rag/intent.py` com suporte a datas numéricas (`25/11/2026`), datas por extenso (`24 de novembro`), expressões relativas (`hoje`, `amanhã`, `do dia`), salas e nomes de docentes, além de cache em memória de 5 minutos (fuso horário `America/Belem`, UTC-3).

### 4. Grounding Rigoroso e Fallback Institucional
- Execução via `ChatOllama` (`SystemMessage` + `HumanMessage`, `temperature=0.0`, `num_ctx=4096`) com regras estritas para não inventar nem misturar normas distintas.
- Caso a informação não conste na base oficial, retorna mensagem padronizada orientando o contato pelo **SAGITTA** (`sagitta.ufpa.br`), telefone `(91) 3201-7067`, e-mail `coord-medicina@ufpa.br` ou atendimento presencial.

### 5. Interface Web (React + Vite) e Modo Incorporado (`?embed=1`)
- Desenvolvida em **React 18 + Vite 5** com identidade visual da FAMED/UFPA e layout responsivo para desktop e smartphones (`100dvh`).
- **Links Clicáveis em Nova Aba:** URLs e domínios institucionais (como `sigaa.ufpa.br` e `sagitta.ufpa.br`) são convertidos automaticamente em links abrindo em nova aba (`target="_blank" rel="noopener noreferrer"`).
- **Modo `?embed=1`:** Remove o fundo da página e adapta o widget para rodar de forma transparente dentro de `<iframe>` no portal oficial da FAMED (`scripts/famed-portal-widget.html`), com fechamento sincronizado via `postMessage`.
- **Avaliação de Respostas:** Botões *"Essa resposta ajudou? Sim / Não"* persistidos anonimamente em `backend/data/feedback.jsonl`, e filtragem automática de mensagens de erro/fallback no histórico enviado pelo cliente.

---

## 🏛 Arquitetura da Solução

```mermaid
flowchart TD
    Portal["Portal FAMED (Joomla)\nfaculdademedicina.ufpa.br"] -->|iframe ?embed=1| Nginx
    User(["Usuário / Discente"]) <-->|HTTPS :443| Nginx["Nginx Reverse Proxy + SPA\nsv-nginx"]

    Nginx -->|Arquivos estáticos| Frontend["Frontend React + Vite\nChatWidget.jsx"]
    Nginx -->|/api/* -> :8000| API["Backend FastAPI (Uvicorn)\nsv-backend"]

    subgraph Backend_Pipeline ["Pipeline Conversational RAG"]
        API --> RouterChat["POST /chat"]
        API --> RouterFeedback["POST /feedback"]

        RouterFeedback --> FeedbackStorage[("backend/data/feedback.jsonl")]

        RouterChat --> Rewriter["Query Rewriting (se necessário)\nrag/context.py"]
        Rewriter --> Intent{"Intenção de Agenda?\nrag/intent.py"}

        Intent -->|Sim| GoogleCal["Google Calendar API v3\nintegrations/google_calendar.py"]
        Intent -->|Sempre| Hybrid["Busca Híbrida (RRF)\nBM25 + ChromaDB"]

        Hybrid --> ChromaDB[("ChromaDB (267 chunks)\nMiniLM-L12-v2")]
        GoogleCal --> PromptBuilder["SystemMessage + Contexto Limpo\nrag/chain.py"]
        Hybrid --> PromptBuilder

        PromptBuilder --> LLM["ChatOllama (gemma3:4b)\nsv-ollama"]
        LLM --> RouterChat
    end
```

---

## 📚 Base de Conhecimento Curada

A base em `backend/data/` utiliza arquivos Markdown estruturados por seções (`##`, `###`) e prefixados com `[Fonte: ...]`:

| Arquivo | Conteúdo Principal |
| :--- | :--- |
| `calendario_2027_curado.md` | Calendário Acadêmico UFPA 2027 (Resolução nº 6.115/2026 – CONSEPE: períodos `2027.1`–`2027.4`, matrículas, trancamento, colação de grau e feriados). |
| `documentos_curados/guia_servicos_famed.md` | Manual consolidado de serviços acadêmicos: 2ª chamada, substitutiva, estágio de férias, TCE, abono/justificativa de faltas, revisão de conceito e CEP. |
| `documentos_curados/faq_secretaria_famed.md` | Perguntas frequentes consolidadas de atendimentos reais da Secretaria e do SAPE. |
| `documentos_curados/links.md` | Catálogo de links oficiais (SAGITTA, SIGAA, manuais, resoluções e formulários). |
| `documentos_curados/avaliacao_substitutiva.md` | Regras da avaliação substitutiva e requisitos de frequência. |
| `documentos_curados/aproveitamento_estudos.md` | Critérios (80% de equivalência/carga horária, limite de 50%) e fluxo de dispensa. |
| `documentos_curados/tcc_normas.md` & `manual_tcc_formatacao.md` | Normas de TCC, prazos, orientação, LAEPE e formatação ABNT. |
| `documentos_curados/atividades_complementares.md` & `atividades_flexibilizadas.md` | Carga horária complementar, tabelas PPC 2010/2025 e atividades flexibilizadas. |
| `documentos_curados/servico_apoio_pedagogico_sape.md` | SAPE, acolhimento, PEAPS (saúde mental), CADES/DAcess (TEA/TDAH/PcD), TAE e prescrição. |
| `documentos_curados/ppc_medicina_2025.md`, `estrutura_curricular.md` & `diretrizes_curriculares_medicina.md` | Matriz curricular, blocos e diretrizes do curso de Medicina. |
| `documentos_curados/regimento_faculdade_medicina.md`, `regimento_geral_ufpa.md` & `regulamento_graduacao_ufpa.md` | Normas institucionais e regimentais da UFPA e da FAMED. |
| `documentos_curados/famed_institucional.md`, `horario_intermediario.md`, `tutoria.md`, `nucleo_docente_estruturante.md`, `nucleo_apoio_pedagogico.md` | Contatos, localização, horário intermediário, tutoria, NDE e NAP. |

---

## 🛠 Stack Tecnológica

* **Backend:** Python 3.13, FastAPI, Uvicorn, Pydantic Settings, PyTorch (CPU-only), LangChain (`langchain-ollama`, `langchain-chroma`, `langchain-huggingface`, `langchain-text-splitters`), Sentence Transformers (`paraphrase-multilingual-MiniLM-L12-v2`), ChromaDB, BM25 (implementação própria em português com RRF), PyMuPDF, Google API Python Client.
* **LLM:** Ollama com `gemma3:4b`.
* **Frontend:** React 18, Vite 5, `react-markdown`, CSS3 responsivo puro.
* **Infraestrutura e Produção:** Docker, Docker Compose, Nginx (proxy reverso + SSL TLS 1.2/1.3 com certificado RNP ICPEdu + `CSP frame-ancestors`), VM Linux Debian 13 (DMZ/UFPA), integração em Joomla 3.6.5 (`mod_htmlcustom`).

---

## 📂 Estrutura do Repositório

```text
Secretaria-Virtual-FAMED/
├── backend/
│   ├── app/
│   │   ├── main.py                      # Entry point FastAPI e CORS
│   │   ├── config.py                    # Settings via Pydantic (.env)
│   │   ├── integrations/
│   │   │   └── google_calendar.py       # Cliente Google Calendar API v3 + filtros
│   │   ├── rag/
│   │   │   ├── chain.py                 # Pipeline ChatOllama, prompts e períodos 2027
│   │   │   ├── context.py               # Query Rewriting e filtragem de histórico
│   │   │   ├── intent.py                # Detecção de intenção de agenda/salas
│   │   │   ├── loader.py                # Split semântico dos Markdowns curados
│   │   │   ├── embeddings.py            # Embeddings multilingual MiniLM-L12-v2
│   │   │   └── vectorstore.py           # ChromaDB + BM25 + RRF (hybrid_retrieve)
│   │   └── routers/
│   │       ├── chat.py                  # POST /chat (execução síncrona em threadpool)
│   │       └── feedback.py              # POST /feedback
│   ├── data/
│   │   ├── documentos_curados/          # Base curada em Markdown (21 arquivos)
│   │   ├── calendario_2027_curado.md    # Calendário acadêmico 2027 estruturado
│   │   └── CalendarioAcadamico_*.pdf    # PDF oficial 2027 (Resolução 6.115/2026)
│   ├── Dockerfile                       # Imagem Python 3.13 + PyTorch CPU-only
│   ├── entrypoint.sh                    # Indexa ChromaDB se ausente e inicia Uvicorn
│   ├── .dockerignore
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api.js                       # Roteamento automático (/api em prod, :8000 em dev)
│   │   ├── App.jsx / App.css            # Suporte a modo normal e ?embed=1
│   │   ├── index.css
│   │   └── components/
│   │       ├── ChatWidget.jsx / .css
│   │       ├── ChatWindow.jsx / .css    # Histórico limpo, header mobile e ?embed=1
│   │       ├── MessageBubble.jsx / .css # Autolink em nova aba, fontes e feedback
│   │       └── ChatInput.jsx / .css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── nginx/
│   ├── Dockerfile                       # Multi-stage build (Node 20 -> Nginx Alpine)
│   └── nginx.conf                       # HTTPS :443, proxy /api/ e frame-ancestors
├── scripts/
│   ├── famed-portal-widget.html         # Snippet HTML/CSS/JS para o portal da FAMED
│   ├── email_inventory.py
│   ├── email_extract_anonymize.py
│   └── build_services_faq.py
├── docker-compose.yml                   # Orquestração: sv-ollama, sv-backend e sv-nginx
├── .gitignore
└── README.md
```

---

## 🚀 Guia de Instalação Local (Desenvolvimento)

### 1. Pré-requisitos
- Python `3.10+` (desenvolvido em `3.13`)
- Node.js `18+` e `npm`
- [Ollama](https://ollama.com/) rodando localmente (ou endpoint remoto configurado no `.env`)

### 2. Preparar o modelo no Ollama
```bash
ollama pull gemma3:4b
```

### 3. Configurar e iniciar o Backend
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\activate      # No Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
Copy-Item .env.example .env   # Preencha com suas credenciais e URL do Ollama
python -m app.rag.vectorstore # Gera backend/chroma_db/
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 4. Iniciar o Frontend
```powershell
cd frontend
npm install
npm run dev
```
Acesse `http://localhost:5173`. Em desenvolvimento, `frontend/src/api.js` aponta automaticamente para `http://<hostname>:8000`.

---

## 🐳 Deploy em Produção com Docker e HTTPS

A aplicação roda em produção via `docker-compose.yml` com três containers (`sv-ollama`, `sv-backend` e `sv-nginx`):

1. **Clonar o projeto na VM Linux (Debian):**
   ```bash
   git clone https://github.com/Anders0nlima/Secretaria-Virtual-FAMED.git
   cd Secretaria-Virtual-FAMED
   mkdir -p ssl backend/credentials backend/chroma_db
   ```
2. **Copiar arquivos secretos (não versionados no Git):**
   - `backend/.env`
   - `backend/credentials/<service-account>.json`
   - `ssl/cert.pem` (certificado SSL completo em PEM) e `ssl/privkey.pem` (chave privada em PEM, com `chmod 600 ssl/privkey.pem`)
3. **Subir os containers e baixar o modelo `gemma3:4b`:**
   ```bash
   docker-compose up -d --build
   docker exec -it sv-ollama ollama pull gemma3:4b
   ```
   Na primeira inicialização, o `backend/entrypoint.sh` cria automaticamente o banco vetorial em `backend/chroma_db/` antes de iniciar o Uvicorn (`--workers 1`).

---

## 🌐 Integração no Portal Oficial (Joomla / `?embed=1`)

O chat pode ser acessado diretamente em `https://sv.famed.ufpa.br` ou incorporado em portais da UFPA via `?embed=1`:
1. O Nginx envia `Content-Security-Policy: frame-ancestors 'self' https://*.ufpa.br http://*.ufpa.br;` (`nginx/nginx.conf`).
2. No painel administrativo do portal da FAMED (**Joomla 3.6.5**), o widget é inserido por meio de um módulo **`HTML Custom` (`mod_htmlcustom`)**:
   - **Título:** `Secretaria Virtual FAMED`
   - **Exibir Título:** `Ocultar`
   - **Posição:** `barra-do-governo` (template `Padraogoverno01`)
   - **Atribuição de Menu:** `Em todas as páginas`
   - **Código HTML:** conteúdo completo de `scripts/famed-portal-widget.html`.

---

## 🔧 Manutenção e Operação Contínua

### Atualizar documentos ou o Calendário Acadêmico em produção
1. Edite os arquivos em `backend/data/documentos_curados/` ou substitua o calendário em `backend/data/` (lembrando de atualizar `CALENDAR_MD` em `backend/app/rag/loader.py` e `PERIODS` em `backend/app/rag/chain.py` quando mudar o ano letivo).
2. Envie para o GitHub (`git push`) e, na VM (conectado via VPN de gestão da VM):
   ```bash
   cd ~/Secretaria-Virtual-FAMED
   git pull
   # Limpe o ChromaDB antigo para forçar reindexação automática no startup
   sudo rm -rf backend/chroma_db/*
   docker-compose up -d --build backend nginx
   ```

### Renovar o Certificado SSL (validade atual até 23/06/2027)
1. Solicitar novo certificado no SAGITTA (`CTIC > Hospedagem de Sites e Serviços > Emissão de certificado SSL`) para `sv.famed.ufpa.br` antes do vencimento (e enviar ao chamado de Firewall caso solicitado pelo CTIC).
2. Substituir `ssl/cert.pem` e `ssl/privkey.pem` na VM (`chmod 600 ssl/privkey.pem`) e reiniciar o Nginx:
   ```bash
   docker-compose restart nginx
   ```

### Consultar feedbacks coletados
Os feedbacks anônimos ficam gravados em `backend/data/feedback.jsonl` na VM (persistidos via volume bind-mount do Docker).

### Controle de acesso por VPNs (UFPA)
- **VPN de Gestão da VM:** acesso SSH à VM de IA/backend para manutenção de containers, logs e base vetorial.
- **VPN para Sites:** acesso ao painel administrativo do Joomla (`faculdademedicina.ufpa.br/administrator/`).

---

## ⚙ Variáveis de Ambiente (.env)

| Variável | Padrão | Descrição |
| :--- | :--- | :--- |
| `OLLAMA_MODEL` | `gemma3:4b` | Modelo executado no Ollama. |
| `OLLAMA_BASE_URL` | `http://localhost:11434` | URL do Ollama (no Docker Compose é sobrescrita automaticamente para `http://ollama:11434`). |
| `EMBEDDINGS_MODEL` | `sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2` | Modelo de embeddings multilíngue. |
| `PDF_PATH` | `data/CalendarioAcadamico_da_UFPA _2027.pdf` | Caminho relativo do PDF oficial de referência. |
| `CHROMA_PATH` | `chroma_db` | Diretório de persistência do ChromaDB. |
| `CHROMA_COLLECTION` | `calendario_2027` | Nome da coleção vetorial no ChromaDB. |
| `RETRIEVER_K` | `4` | Quantidade máxima de chunks retornados pela busca híbrida. |
| `GOOGLE_CREDENTIALS_PATH` | `credentials/...json` | Caminho da Service Account do Google Cloud. |
| `GOOGLE_CALENDAR_ID` | `primary` | IDs das agendas do Google Calendar separados por vírgula. |
| `GOOGLE_CALENDAR_DAYS_AHEAD` | `14` | Janela futura de dias consultados na agenda. |

---

## 📡 Endpoints da API

- `POST /chat` *(em produção via Nginx: `/api/chat`)* — Recebe `{ message, history }`, executa Query Rewriting (quando necessário), busca híbrida + Google Calendar e retorna `{ answer, sources }`.
- `POST /feedback` *(em produção via Nginx: `/api/feedback`)* — Registra `{ helpful, question, answer, comment }` com timestamp UTC em `backend/data/feedback.jsonl`.
- `GET /health` e `GET /` — Verificação de disponibilidade da API.

---

## 🔒 Privacidade e Conformidade com a LGPD

Em conformidade com a **Lei Geral de Proteção de Dados (Lei nº 13.709/2018)**:
- O chat não exige login/cadastro e não coleta nome, CPF, matrícula ou endereço IP dos usuários.
- As mensagens da conversa permanecem apenas na memória temporária da aba do navegador do usuário.
- A base de conhecimento contém exclusivamente documentos institucionais públicos e registros previamente anonimizados.
- A integração com o Google Calendar utiliza permissão estrita de leitura (`calendar.readonly`).

---

## 👥 Créditos e Licença

Desenvolvido no âmbito de projeto de Iniciação Científica (**PIBIC/UFPA**) para apoio discente e modernização institucional da **Faculdade de Medicina (FAMED)** do **Instituto de Ciências Médicas (ICM)** da **Universidade Federal do Pará (UFPA)**, sob orientação do **Prof. Dr. Cezar Augusto Muniz Caldas**.
