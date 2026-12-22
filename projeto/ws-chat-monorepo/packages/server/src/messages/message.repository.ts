import type { Pool } from 'pg';
import type {ChatMessage } from '@chat/shared';

interface MessageRow {
  id: string;
  user_id: string;
  content: string;
  created_at: Date;
}

const mapRow = (row: MessageRow): ChatMessage => ({
  id: row.id,
  userId: row.user_id,
  content: row.content,
  createdAt: row.created_at.toISOString(),
});

export async function getMessages(db: Pool): Promise<ChatMessage[]> {
  const { rows } = await db.query<MessageRow>(
    `SELECT id, user_id, content, created_at
     FROM messages
     ORDER BY created_at ASC`
  );
  return rows.map(mapRow);
}

export async function insertMessage(
  db: Pool,
  message: ChatMessage
): Promise<ChatMessage | null> {
  const { rows } = await db.query<MessageRow>(
    `INSERT INTO messages (id, user_id, content, created_at)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (id) DO NOTHING
     RETURNING id, user_id, content, created_at`,
    [message.id, message.userId, message.content, message.createdAt]
  );
  return rows[0] ? mapRow(rows[0]) : null;
}