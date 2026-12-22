import type { Request, Response } from 'express';
import type { Pool } from 'pg';
import { getMessages } from './message.repository';

export const createGetMessagesHandler =
  (db: Pool) => async (_req: Request, res: Response) => {
    try {
      const messages = await getMessages(db);
      res.status(200).json(messages);
    } catch (error) {
      console.error('Erro ao buscar mensagens:', error);
      res.status(500).json({ error: 'Erro interno ao listar mensagens' });
    }
  };