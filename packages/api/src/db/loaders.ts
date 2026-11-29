import DataLoader from "dataloader";

import type { PgAPi } from "./pg-api";
import type { UserRow } from "../schema/types/user";
import type { ApproachRow } from "../schema/types/approach";
import type { TaskRow } from "../schema/types/task";

export type Loaders = {
  users: DataLoader<string, UserRow | null>;
  approachesByTask: DataLoader<string, ApproachRow[]>;
  tasks: DataLoader<number, TaskRow | null>;
}

export const createLoaders = (pg: PgAPi, userId: number | null = null): Loaders => ({
  users: new DataLoader(pg.usersInfo),
  approachesByTask: new DataLoader(pg.approachesByTaskIds),
  tasks: new DataLoader((taskIds) => pg.taskInfo(taskIds, userId)),
});
