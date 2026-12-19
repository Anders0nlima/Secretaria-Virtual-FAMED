# Guia de Contribuição — Secretaria Virtual FAMED/UFPA

Obrigado pelo interesse em contribuir ou dar manutenção à **Secretaria Virtual da Faculdade de Medicina (FAMED/UFPA)**!

Este guia orienta colaboradores, pesquisadores e futuros bolsistas sobre como atualizar a base de conhecimento, propor melhorias no código e manter a qualidade das respostas da IA.

---

## 📚 Atualizando Documentos e Normas da FAMED

Grande parte da manutenção contínua consiste em manter os documentos curados atualizados (novas resoluções, links ou calendários acadêmicos):

1. Edite ou adicione arquivos Markdown (`.md`) em `backend/data/documentos_curados/` (ou atualize o arquivo de calendário em `backend/data/`).
2. Mantenha a estrutura semântica com cabeçalhos claros:
   - `# Título Principal do Documento` (usado como nome da fonte exibida ao usuário)
   - `## Seção` e `### Subseção` (cada subseção gera um chunk semântico isolado)
3. Sempre que trocar o **ano do Calendário Acadêmico**, atualize também:
   - `CALENDAR_MD` e `source_title` em `backend/app/rag/loader.py`
   - `PERIODS` e instruções de ano em `backend/app/rag/chain.py`
   - `DOMAINS["CALENDARIO"]` em `backend/app/rag/context.py`
   - `PDF_PATH` e `CHROMA_COLLECTION` em `backend/app/config.py`, `backend/.env.example` e no `.env` do servidor
   - Texto de boas-vindas em `frontend/src/components/ChatWindow.jsx`
4. Reindexe o banco vetorial localmente para testar:
   ```bash
   cd backend
   python -m app.rag.vectorstore
   ```

---

## 💻 Fluxo de Desenvolvimento no Código

1. Faça um *fork* ou crie uma branch descritiva a partir de `main`:
   ```bash
   git checkout -b feat/nome-da-melhoria
   ```
2. Garanta que o ambiente local esteja funcionando:
   - **Backend:** execute os testes/checagens em `backend/` com o `.venv` ativo.
   - **Frontend:** valide o build de produção antes de enviar alterações de interface:
     ```bash
     cd frontend
     npm run build
     ```
3. Utilize mensagens de commit claras seguindo o padrão *Conventional Commits*:
   - `feat(...)`: nova funcionalidade ou novo documento relevante
   - `fix(...)`: correção de bug no backend, retrieval, agenda ou frontend
   - `perf(...)`: otimização de latência ou memória
   - `docs(...)`: atualizações de documentação (`README.md`, guias)

---

## 🔒 Cuidados Obrigatórios Antes do Commit

Nunca adicione ou envie para o repositório:
- Arquivos `.env` com credenciais reais
- Chaves de Service Account do Google Cloud (`backend/credentials/`)
- Certificados e chaves privadas SSL (`ssl/`, `*.key`, `*.crt`, `*.pem`)
- Caixas de e-mail brutas ou dados pessoais de discentes/servidores (`*.mbox`)

Todos esses padrões já estão listados no `.gitignore` — confira com `git status` antes de cada `git add`.

---

## ✅ Checklist de Pull Request

- [ ] Alterações testadas localmente (backend e/ou `npm run build` no frontend)
- [ ] Nenhum segredo, chave privada ou dado pessoal incluído no diff
- [ ] Base vetorial (`python -m app.rag.vectorstore`) validada caso documentos tenham sido alterados
- [ ] Documentação atualizada se novas variáveis de ambiente ou endpoints forem adicionados
