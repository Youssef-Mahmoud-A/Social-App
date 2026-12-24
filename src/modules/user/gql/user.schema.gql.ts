import { GraphQLString } from "graphql";
import { userResolver } from "./user.resolver";

export class UserGQLSchema {
    constructor() {

    }

    registerQuery() {
        return {
            sayHi: {
                type: GraphQLString,
                args: { name: { type: GraphQLString } },
                resolve: (parent: unknown, args: { name: string }) => {
                    return args.name
                }
            },
            sayHi2: {
                type: GraphQLString,
                args: { name: { type: GraphQLString } },
                resolve: (parent: unknown, args: { name: string }) => {
                    return args.name
                }
            }
        }
    }

    registerMutation() {
        return {
            welcome: {
                type: GraphQLString,
                args: { name: { type: GraphQLString } },
                resolve: userResolver.welcome
            }
        }
    }
}

export const userGQLSchema = new UserGQLSchema()