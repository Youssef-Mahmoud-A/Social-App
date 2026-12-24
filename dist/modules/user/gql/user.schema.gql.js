"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userGQLSchema = exports.UserGQLSchema = void 0;
const graphql_1 = require("graphql");
const user_resolver_1 = require("./user.resolver");
class UserGQLSchema {
    constructor() {
    }
    registerQuery() {
        return {
            sayHi: {
                type: graphql_1.GraphQLString,
                args: { name: { type: graphql_1.GraphQLString } },
                resolve: (parent, args) => {
                    return args.name;
                }
            },
            sayHi2: {
                type: graphql_1.GraphQLString,
                args: { name: { type: graphql_1.GraphQLString } },
                resolve: (parent, args) => {
                    return args.name;
                }
            }
        };
    }
    registerMutation() {
        return {
            welcome: {
                type: graphql_1.GraphQLString,
                args: { name: { type: graphql_1.GraphQLString } },
                resolve: user_resolver_1.userResolver.welcome
            }
        };
    }
}
exports.UserGQLSchema = UserGQLSchema;
exports.userGQLSchema = new UserGQLSchema();
