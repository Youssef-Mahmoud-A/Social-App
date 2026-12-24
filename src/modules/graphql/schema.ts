import { GraphQLObjectType, GraphQLSchema } from "graphql";
import { userGQLSchema } from "../user";

const query = new GraphQLObjectType({
    name: "Root_Schema_Query",
    description: "optional",
    fields: {
        ...userGQLSchema.registerQuery()
    }
});

const mutation = new GraphQLObjectType({
    name: "Root_Schema_Mutation",
    description: "",
    fields: {
        ...userGQLSchema.registerMutation()
    }
})

export const schema = new GraphQLSchema({ query, mutation })