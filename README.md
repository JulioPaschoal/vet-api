# 🐾 Vet API

API REST para uma clínica veterinária: cadastro de tutores, pets e veterinários, e agendamento de consultas.

> 🚧 Projeto em desenvolvimento. Veja o [andamento](#-andamento).

## 🛠️ Tecnologias

- **Node.js** e **TypeScript**
- **Express 5**
- **Prisma** e **PostgreSQL 17** (via Docker)
- **Zod** para validação
- **ESLint**, **Prettier**, **Husky**, **lint-staged** e **Commitlint** para a qualidade do código

## 🚀 Como rodar

É preciso ter o Node.js 24, o [pnpm](https://pnpm.io) e o Docker instalados.

```bash
# 1. Clonar o projeto
git clone https://github.com/JulioPaschoal/vet-api.git
cd vet-api

# 2. Instalar as dependências
pnpm install

# 3. Criar o arquivo de variáveis de ambiente
cp .env.example .env

# 4. Subir o banco de dados
docker compose up -d

# 5. Criar as tabelas e gerar o Prisma Client
pnpm prisma migrate deploy
pnpm prisma generate

# 6. Iniciar a API
pnpm dev
```

A API fica disponível em `http://localhost:3333`. Para conferir, acesse `GET /health`, que responde `{ "status": "ok" }`.

### Variáveis de ambiente

| Variável       | Descrição                                       | Padrão        |
| -------------- | ----------------------------------------------- | ------------- |
| `DATABASE_URL` | Endereço de conexão do PostgreSQL (obrigatória) | -             |
| `PORT`         | Porta da API                                    | `3333`        |
| `NODE_ENV`     | Ambiente: `development`, `test` ou `production` | `development` |

O banco usa a porta `5433` da máquina, para não conflitar com um PostgreSQL já instalado.

## 📌 Rotas

| Recurso      | Listar              | Buscar                  | Criar                | Atualizar               | Remover                    |
| ------------ | ------------------- | ----------------------- | -------------------- | ----------------------- | -------------------------- |
| Tutores      | `GET /tutores`      | `GET /tutores/:id`      | `POST /tutores`      | `PUT /tutores/:id`      | `DELETE /tutores/:id`      |
| Pets         | `GET /pets`         | `GET /pets/:id`         | `POST /pets`         | `PUT /pets/:id`         | `DELETE /pets/:id`         |
| Veterinários | `GET /veterinarios` | `GET /veterinarios/:id` | `POST /veterinarios` | `PUT /veterinarios/:id` | `DELETE /veterinarios/:id` |
| Consultas    | `GET /consultas`    | -                       | `POST /consultas`    | -                       | -                          |

As consultas mudam de status por rotas próprias, sem body:

| Rota                            | O que faz                      |
| ------------------------------- | ------------------------------ |
| `PATCH /consultas/:id/cancelar` | Muda o status para `CANCELADA` |
| `PATCH /consultas/:id/concluir` | Muda o status para `CONCLUIDA` |

### Paginação

Todas as listas são paginadas pelos parâmetros `page` (padrão 1) e `perPage` (padrão 10, no máximo 50).

`GET /tutores?page=1&perPage=10`

```json
{
  "data": [],
  "page": 1,
  "perPage": 10,
  "total": 0
}
```

O campo `data` traz os registros da página, e `total`, a quantidade de registros encontrados.

### Filtros

Os filtros são opcionais e podem ser combinados entre si e com a paginação.

| Lista     | Filtros                            | Exemplo                                     |
| --------- | ---------------------------------- | ------------------------------------------- |
| Pets      | `tutorId`                          | `GET /pets?tutorId=<id>`                    |
| Consultas | `status`, `veterinarioId`, `petId` | `GET /consultas?status=AGENDADA&petId=<id>` |

Status aceitos: `AGENDADA`, `CANCELADA` e `CONCLUIDA`.

### Exemplos

`POST /tutores` (telefone só com números, com DDD)

```json
{
  "nome": "Maria Silva",
  "email": "maria@exemplo.com",
  "telefone": "11987654321"
}
```

`POST /pets` (`raca` e `dataNascimento` são opcionais)

```json
{
  "nome": "Rex",
  "especie": "CACHORRO",
  "raca": "Vira-lata",
  "dataNascimento": "2020-05-10",
  "tutorId": "<id do tutor>"
}
```

Espécies aceitas: `CACHORRO`, `GATO`, `AVE` e `OUTRO`.

`POST /veterinarios` (CRMV no formato `UF-número`; `especialidade` é opcional)

```json
{
  "nome": "Ana Souza",
  "crmv": "PR-12345",
  "especialidade": "Dermatologia"
}
```

`POST /consultas` (a data deve ser futura e informar o fuso horário)

```json
{
  "dataHora": "2030-01-07T14:00:00-03:00",
  "motivo": "Vacina anual",
  "petId": "<id do pet>",
  "veterinarioId": "<id do veterinário>"
}
```

## 📏 Regras de negócio

- O e-mail do tutor e o CRMV do veterinário são únicos.
- Um pet só pode ser cadastrado para um tutor existente.
- A data de nascimento do pet não pode estar no futuro.
- Uma consulta exige pet e veterinário existentes e não pode ser marcada no passado.
- Cada consulta dura 30 minutos, de segunda a sexta, das 8h às 18h (a última começa às 17h30).
- Um veterinário não pode ter duas consultas no mesmo horário.
- Cada pet pode ter no máximo 2 consultas futuras.
- Só consultas agendadas podem ser canceladas ou concluídas.
- Uma consulta só pode ser cancelada com 24 horas ou mais de antecedência.
- Uma consulta só pode ser concluída depois do horário marcado.
- Um tutor com pets não pode ser removido.
- Pets e veterinários com consultas não podem ser removidos, para preservar o histórico.

## ⚠️ Erros

| Status | Quando acontece                                                                  |
| ------ | -------------------------------------------------------------------------------- |
| `400`  | Dados, id ou JSON inválidos, ou consulta fora do horário de atendimento          |
| `404`  | Registro não encontrado                                                          |
| `409`  | Conflito: dado repetido, registro com vínculos ou regra de consulta não atendida |
| `500`  | Erro interno do servidor                                                         |

Exemplo de resposta:

```json
{
  "message": "Tutor não encontrado"
}
```

Nos erros de validação, a resposta também traz o campo `issues`, com o problema de cada campo.

## 📁 Estrutura

```
prisma/          # schema e migrations do banco
src/
├── controllers/ # validação e regras de cada recurso
├── database/    # conexão com o banco
├── env/         # validação das variáveis de ambiente
├── middlewares/ # validação de id e tratamento de erros
├── routes/      # definição das rotas
├── utils/       # classe de erro, horário de atendimento e paginação
├── app.ts       # configuração do Express
└── server.ts    # inicialização do servidor
```

## 📜 Scripts

| Comando         | O que faz                                    |
| --------------- | -------------------------------------------- |
| `pnpm dev`      | Inicia a API e reinicia a cada alteração     |
| `pnpm lint`     | Verifica o código com o ESLint               |
| `pnpm lint:fix` | Corrige automaticamente o que o ESLint puder |
| `pnpm format`   | Formata os arquivos com o Prettier           |

## ✅ Andamento

- [x] Configuração do projeto e validação do ambiente
- [x] Padronização de código e de commits
- [x] Banco de dados com Docker e Prisma
- [x] CRUD de tutores
- [x] CRUD de pets
- [x] CRUD de veterinários
- [x] Agendar e listar consultas
- [x] Horário de atendimento: segunda a sexta, das 8h às 18h
- [x] Bloqueio de conflito de horário do veterinário
- [x] Limite de 2 consultas futuras por pet
- [x] Cancelar e concluir consultas
- [x] Paginação e filtros
- [ ] Testes automatizados

## 👤 Autor

Feito por [Julio Paschoal](https://github.com/JulioPaschoal).
