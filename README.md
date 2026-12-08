# InTask Web

Aplicação web do InTask, um gerenciador de tarefas. A tela principal mostra as tarefas do usuário em duas visões, escolhidas no seletor e lembradas pelo navegador:

- **Lista**: tarefas em linha, com filtro por situação (Todas, Pendentes, Concluídas).
- **Quadro**: colunas Pendentes e Concluídas; arrastar um cartão para a outra coluna muda o status da tarefa (`PUT /api/tasks/{id}`). No celular, segure o cartão por um instante antes de arrastar.

Adicionar e editar abrem um formulário em modal, e excluir pede confirmação. Fala apenas com o API Gateway, via HTTP/REST com JSON. O histórico de eventos fica no backend (History Service) e é demonstrado fora desta UI.

## Rodar localmente

### Tudo no Docker (recomendado para demo)

Com o backend em um diretório irmão `../in-task`:

```sh
cd ../in-task
docker compose --profile full up --build -d
```

A UI fica em `http://localhost:5173`. O nginx do front faz proxy de `/api` para o API Gateway, então o browser não precisa chamar a porta 5080 diretamente.

### Só o frontend com Vite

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

Concluir e reabrir usam o mesmo `PUT`, mudando apenas `status`.

## Scripts

- `npm run dev`: servidor de desenvolvimento
- `npm run build`: checagem de tipos e build de produção em `dist/`
- `npm run lint`: lint com oxlint
