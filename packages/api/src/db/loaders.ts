import DataLoader from "dataloader";

import type { PgAPi } from "./pg-api";
import type { UserRow } from "../schema/types/user";
import type { ApproachRow } from "../schema/types/approach";

export type Loaders = {
  users: DataLoader<string, UserRow | null>;
  approachesByTask: DataLoader<string, ApproachRow[]>;
}

export const createLoaders = (pg: PgAPi): Loaders => ({
  users: new DataLoader(pg.usersInfo),
  approachesByTask: new DataLoader(pg.approachesByTaskIds),
});
