# Política de Segurança — Secretaria Virtual FAMED/UFPA

## 🔐 Escopo e Princípios de Privacidade

A **Secretaria Virtual da FAMED/UFPA** foi projetada com foco em privacidade (*Privacy by Design*) e conformidade com a **Lei Geral de Proteção de Dados Pessoais (LGPD — Lei nº 13.709/2018)**:

- **Sem dados acadêmicos privados:** O sistema não possui autenticação, não se integra ao SIGAA e não armazena nem consulta notas, históricos, CPFs ou matrículas individuais.
- **Sem armazenamento de histórico de chat no servidor:** As mensagens enviadas em `POST /chat` permanecem apenas na memória da aba do navegador do usuário.
- **Feedback anônimo:** O registro opcional em `POST /feedback` armazena somente avaliação (`sim`/`nao`), pergunta, resposta e data/hora UTC, sem coleta de nome, matrícula ou endereço IP.
- **Google Calendar somente leitura:** A integração institucional utiliza Service Account restrita ao escopo `calendar.readonly`.

---

## 🚨 Como Reportar uma Vulnerabilidade

Se você identificar qualquer falha de segurança, exposição indevida de arquivos, problema no certificado SSL ou vulnerabilidade na API (`sv.famed.ufpa.br`), **não abra uma Issue pública** com detalhes exploráveis.

Entre em contato diretamente com os responsáveis pelo projeto:

- **Coordenação / Orientação do Projeto:** Prof. Dr. Cezar Augusto Muniz Caldas — `cezarcaldas@ufpa.br`
- **Secretaria da Faculdade de Medicina (FAMED/UFPA):** `coord-medicina@ufpa.br`

Ao reportar, informe por gentileza:
1. Descrição clara do problema encontrado e onde ocorre (URL/endpoint ou componente).
2. Passos para reproduzir o comportamento.
3. Impacto estimado ou evidência (prints/logs sem dados sensíveis).

---

## 🛡️ Boas Práticas para Mantenedores

- **Nunca versione** arquivos `.env`, credenciais JSON (`backend/credentials/`) ou chaves privadas SSL (`ssl/*.pem`, `*.key`).
- Mantenha a chave privada SSL com permissão restrita (`chmod 600`) no servidor de produção e renove o certificado antes da data de expiração.
- Mantenha o container `sv-backend` isolado atrás do proxy reverso Nginx (`sv-nginx`), expondo externamente apenas HTTP/HTTPS (redirecionado para porta `443`).
