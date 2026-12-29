"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.postService = exports.PostService = void 0;
const repository_1 = require("../../common/repository");
const service_1 = require("../../common/service");
const exception_1 = require("../../common/exception");
const utils_1 = require("../../common/utils");
class PostService {
    cloudService;
    friendRequestRepository;
    userRepository;
    postRepository;
    constructor() {
        this.cloudService = service_1.cloudService;
        this.friendRequestRepository = new repository_1.FriendRequestRepository();
        this.userRepository = new repository_1.UserRepository();
        this.postRepository = new repository_1.PostRepository();
    }
    async create({ allowShare, privacy, content, mentions }, user, files) {
        const folderId = (0, utils_1.createOtp)();
        let attachments = [];
        if (mentions?.length && (await this.userRepository.find({ filter: { _id: { $in: mentions } } })).length != mentions.length) {
            throw new exception_1.NotFoundException("Some of mentioned accounts do not exist!");
        }
        if (files?.length) {
            attachments = await this.cloudService.uploadAssets({ files, path: `Post/${folderId}` });
        }
        const post = await this.postRepository.createOne({
            data: {
                folderId,
                content,
                attachments,
                createdBy: user._id,
                allowShare,
                privacy,
                mentions
            }
        });
        return post;
    }
}
exports.PostService = PostService;
exports.postService = new PostService();
