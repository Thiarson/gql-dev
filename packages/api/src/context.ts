import type { PgAPi } from "./db/pg-api";
import type { MongoClient } from "mongodb";
import type { Loaders } from "./db/loaders";

export type Context = {
  pg: PgAPi;
  mongo: MongoClient;
  loaders: Loaders;
};
