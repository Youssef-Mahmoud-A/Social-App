"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostRepository = void 0;
const Model_1 = require("../../DB/Model");
const base_repository_1 = require("./base.repository");
class PostRepository extends base_repository_1.DatabaseRepository {
    constructor() {
        super(Model_1.PostModel);
    }
}
exports.PostRepository = PostRepository;
