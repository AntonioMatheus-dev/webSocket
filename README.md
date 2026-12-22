# WebSockets Chat

Chat simples em tempo real usando React, WebSocket, Express e PostgreSQL.

## Requisitos

- Node.js
- Yarn Classic (1.x)
- PostgreSQL

## Configuração

Na raiz do projeto, instale as dependências:

```bash
yarn install
```

Crie `packages/server/.env` com a URL do seu PostgreSQL:

```env
DATABASE_URL=postgresql://USUARIO:SENHA@localhost:5432/NOME_DO_BANCO
```

Crie a tabela de mensagens no banco:

```sql
CREATE TABLE messages (
  id UUID PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  content VARCHAR(2000) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL
);
```

## Executar

Abra dois terminais na raiz do projeto. No primeiro, inicie o servidor:

```bash
yarn dev:server
```

No segundo, inicie o cliente:

```bash
yarn dev:client
```

Abra [http://localhost:5173](http://localhost:5173) no navegador.

O cliente usa a porta `4000` para a API e a porta `8081` para WebSocket. A porta `8080` fica livre para serviços como o Adminer.
