import DataLoader from "dataloader";

import type { PgAPi } from "./pg-api";
import type { UserRow } from "../schema/types/user";

export type Loaders = {
  users: DataLoader<string, UserRow | null>;
}

export const createLoaders = (pg: PgAPi): Loaders => ({
  users: new DataLoader(pg.usersInfo),
});
