# InTask Web

Aplicação web do InTask, um gerenciador de tarefas. A tela principal mostra as tarefas do usuário em duas visões, escolhidas no seletor e lembradas pelo navegador:

- **Lista**: tarefas em linha, com filtro por situação (Todas, Pendentes, Concluídas).
- **Quadro**: colunas Pendentes e Concluídas; arrastar um cartão para a outra coluna muda o status da tarefa (`PUT /api/tasks/{id}`). No celular, segure o cartão por um instante antes de arrastar.

Adicionar e editar abrem um formulário em modal, e excluir pede confirmação. Fala apenas com o API Gateway, via HTTP/REST com JSON.

## Rodar localmente

Requer Node 20+ e o backend ([in-task](https://github.com/joaomarcelgomes/in-task)) rodando com `docker compose up --build -d`.

```sh
cp .env.example .env.local   # ajuste VITE_API_URL se o Gateway não estiver em http://localhost:5080
npm install
npm run dev
```

Acesse `http://localhost:5173`. O Gateway libera CORS para essa origem por padrão.

## Contrato com o Gateway

| Método | Rota | Body | Resposta |
| --- | --- | --- | --- |
| `GET` | `/api/tasks?status=pending\|completed` | — | `200` `{ "items": Task[] }` |
| `POST` | `/api/tasks` | `{ "title", "description" }` | `201` Task (hoje `202` sem body) |
| `PUT` | `/api/tasks/{id}` | `{ "title", "description", "status" }` | `200` Task |
| `DELETE` | `/api/tasks/{id}` | — | `204` |

`Task`: `{ id, title, description, status: "pending" | "completed", createdAt, updatedAt }`.

Concluir e reabrir usam o mesmo `PUT`, mudando apenas `status`. Enquanto o Task Service não expõe `ListTasks`, `UpdateTask` e `DeleteTask`, o Gateway responde `501` nessas rotas e a tela de tarefas mostra o estado de erro com "Tentar novamente".

## Scripts

- `npm run dev`: servidor de desenvolvimento
- `npm run build`: checagem de tipos e build de produção em `dist/`
- `npm run lint`: lint com oxlint
