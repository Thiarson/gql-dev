import { sql } from "./pg-client"

import type { TaskRow } from "../schema/types/task";
import type { UserRow } from "../schema/types/user";
import type { ApproachRow } from "../schema/types/approach";

export interface PgAPi {
  taskMainList: () => Promise<TaskRow[]>,
  taskInfo: (taskIds: readonly number[], userId: number | null) => Promise<(TaskRow | null)[]>,
  usersInfo: (userIds: readonly string[]) => Promise<(UserRow | null)[]>,
  approachesByTaskIds: (taskIds: readonly string[]) => Promise<ApproachRow[][]>,
}

const pgApi = async (): Promise<PgAPi> => {
  return {
    taskMainList: () => sql<TaskRow[]>`
      SELECT id, content, tags, approach_count AS "approachCount", created_at AS "createdAt", user_id as "userId"
      FROM tasks
      WHERE is_private = ${false}
      ORDER BY created_at DESC
      LIMIT ${100}
    `,

    taskInfo: async (taskIds, userId) => {
      const tasks = await sql<TaskRow[]>`
        SELECT id, content, tags, approach_count AS "approachCount", created_at AS "createdAt", user_id as "userId"
        FROM tasks
        WHERE id = ANY(${taskIds})
        AND (is_private = ${false} OR user_id = ${userId})
      `;

      const byId = new Map<number, TaskRow>(tasks.map((task) => [Number(task.id), task]));
      return taskIds.map((taskId) => byId.get(taskId) ?? null);
    },

    usersInfo: async (userIds) => {
      const users = await sql<UserRow[]>`
        SELECT id, username, first_name AS "firstName", last_name AS "lastName", created_at AS "createdAt"
        FROM users
        WHERE id = ANY(${userIds})
      `;

      const byId = new Map<string, UserRow>(users.map((user) => [user.id, user]));
      return userIds.map((userId) => byId.get(userId) ?? null);
    },

    approachesByTaskIds: async (taskIds) => {
      const approaches = await sql<ApproachRow[]>`
        SELECT id, content, vote_count AS "voteCount", created_at AS "createdAt", task_id AS "taskId", user_id AS "userId"
        FROM approaches
        WHERE task_id = ANY(${taskIds})
        ORDER BY vote_count DESC, created_at DESC
      `;

      const byTask = new Map<string, ApproachRow[]>();
      for (const approach of approaches) {
        const list = byTask.get(approach.taskId);
        if (list) list.push(approach);
        else byTask.set(approach.taskId, [approach]);
      }

      return taskIds.map((taskId) => byTask.get(taskId) ?? []);
    },
  }
}

export default pgApi;
