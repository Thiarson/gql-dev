import { GraphQLID, GraphQLInt, GraphQLNonNull, GraphQLObjectType, GraphQLString } from "graphql";

import User from "./user";
import Task from "./task";
import type { Context } from "../../context";

export type ApproachRow = {
  id: string;
  content: string;
  voteCount: number;
  createdAt: Date;
  userId: string;
  taskId: string;
}

const Approach: GraphQLObjectType<ApproachRow, Context> = new GraphQLObjectType<ApproachRow, Context>({
  name: 'Approach',
  fields: () => ({
    id: { type: new GraphQLNonNull(GraphQLID) },
    content: { type: new GraphQLNonNull(GraphQLString) },
    voteCount: { type: new GraphQLNonNull(GraphQLInt) },
    createdAt: {
      type: new GraphQLNonNull(GraphQLString),
      resolve: (source) => source.createdAt.toISOString(),
    },

    author: {
      type: new GraphQLNonNull(User),
      resolve: ({ userId }, _args, { loaders }) => {
        return loaders.users.load(userId);
      }
    },

    task: {
      type: new GraphQLNonNull(Task),
      resolve: ({ taskId }, _args, { loaders }) => {
        return loaders.tasks.load(Number(taskId));
      }
    }
  }),
});

export default Approach;
