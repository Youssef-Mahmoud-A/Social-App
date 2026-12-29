"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userService = exports.UserService = void 0;
const enum_1 = require("../../common/enum");
const exception_1 = require("../../common/exception");
const repository_1 = require("../../common/repository");
const service_1 = require("../../common/service");
const config_1 = require("../../config");
class UserService {
    tokenService;
    cacheService;
    cloudService;
    friendRequestRepository;
    userRepository;
    constructor() {
        this.tokenService = service_1.tokenService;
        this.cacheService = service_1.cacheService;
        this.cloudService = service_1.cloudService;
        this.friendRequestRepository = new repository_1.FriendRequestRepository();
        this.userRepository = new repository_1.UserRepository();
    }
    async profileImage({ ContentType, OriginalName }, user) {
        const oldImage = user.image;
        const { Key, url } = await this.cloudService.createPreSignedUploadAssetLink({
            OriginalName,
            ContentType,
            path: `User/${user._id.toString()}/profile`
        });
        return url;
    }
    async profileCoverImages(files, user) {
        const oldCover = user.coverImage || [];
        user.coverImage = await this.cloudService.uploadAssets({
            files,
            path: `User/${user._id.toString()}/profile/cover`
        });
        await user.save();
        if (oldCover?.length) {
            await this.cloudService.deleteAssets({ Keys: oldCover });
        }
        return user.toJSON();
    }
    async rotateToken(payload, user, issuer) {
        const accessExpiresIn = (payload.iat + config_1.ACCESS_TOKEN_EXPIRES_IN) * 1000;
        const currentTime = Date.now() + (5 * 60000);
        if (currentTime < accessExpiresIn) {
            throw new exception_1.ConflictException("Can't create new login credentials before access token expires");
        }
        const data = await this.tokenService.createLoginCredentials({ user, issuer });
        await this.tokenService.createRevokeToken({ payload });
        return data;
    }
    async logout(payload, user, { action = enum_1.logoutEnum.DEVICE }) {
        switch (action) {
            case enum_1.logoutEnum.ALL:
                user.changeCredentialsTime = new Date();
                await user.save();
                await this.cacheService.del({
                    key: await this.cacheService.keys({
                        prefix: this.tokenService.userBaseRevokeTokenKey({ userId: payload.sub })
                    })
                });
                break;
            default:
                await this.tokenService.createRevokeToken({ payload });
                break;
        }
    }
    async sendFriendRequest({ receiverId, note }, user) {
        if (user._id.equals(receiverId)) {
            throw new exception_1.ConflictException("Cannot send a friend request to yourself!!");
        }
        if (user.blocked.some((id) => id.toString() == receiverId.toLowerCase())) {
            throw new exception_1.ConflictException("Cannot send a friend request to a blocked user!!");
        }
        const receiver = await this.userRepository.findOne({
            filter: { _id: receiverId }
        });
        if (!receiver) {
            throw new exception_1.NotFoundException("User is not found!");
        }
        if (receiver.blocked.some((id) => id.toString() == user._id.toString())) {
            throw new exception_1.ConflictException("Cannot send a friend request to a user who blocked you!!");
        }
        const checkRequestDuplicate = await this.friendRequestRepository.findOne({
            filter: {
                senderId: { $in: [user._id, receiverId] },
                receiverId: { $in: [user._id, receiverId] }
            }
        });
        if (checkRequestDuplicate) {
            throw new exception_1.ConflictException("Request already exist!");
        }
        const request = await this.friendRequestRepository.create({
            data: {
                senderId: user._id,
                receiverId: receiver._id,
                note
            }
        });
        return request.toJSON();
    }
    async acceptFriendRequest({ friendRequestId }, user) {
        const request = await this.friendRequestRepository.findOneAndUpdate({
            filter: {
                _id: friendRequestId,
                status: enum_1.FriendRequestEnum.PENDING,
                receiverId: user._id
            },
            update: {
                status: enum_1.FriendRequestEnum.ACCEPTED
            }
        });
        if (!request) {
            throw new exception_1.NotFoundException("Invalid request");
        }
        await Promise.all([
            this.userRepository.updateOne({
                filter: { _id: request.senderId },
                update: {
                    $addToSet: { friends: request.receiverId }
                }
            }),
            this.userRepository.updateOne({
                filter: { _id: request.receiverId },
                update: {
                    $addToSet: { friends: request.senderId }
                }
            })
        ]);
        return request.toJSON();
    }
    async cancelFriendRequest({ friendRequestId }, user) {
        const request = await this.friendRequestRepository.findOneAndDelete({
            filter: {
                _id: friendRequestId,
                status: enum_1.FriendRequestEnum.PENDING,
                $or: [{ senderId: user._id }, { receiverId: user._id }]
            }
        });
        if (!request) {
            throw new exception_1.NotFoundException("Invalid request");
        }
        return request.toJSON();
    }
    async removeFriend({ friendId }, user) {
        const unfriend = await this.userRepository.findOneAndUpdate({
            filter: {
                _id: user._id,
                friends: friendId
            }, update: {
                $pull: { friends: friendId }
            }
        });
        if (!unfriend) {
            throw new exception_1.NotFoundException("User is not in your friend list!");
        }
        await Promise.all([
            this.userRepository.updateOne({
                filter: {
                    _id: friendId,
                    friends: user._id
                }, update: {
                    $pull: { friends: user._id }
                }
            }),
            this.friendRequestRepository.findOneAndDelete({
                filter: {
                    status: enum_1.FriendRequestEnum.ACCEPTED,
                    senderId: { $in: [user._id, friendId] },
                    receiverId: { $in: [user._id, friendId] }
                }
            })
        ]);
    }
    async block({ blockId }, user) {
        if (user._id.equals(blockId)) {
            throw new exception_1.ConflictException("Cannot block yourself!!");
        }
        const findUser = await this.userRepository.findOne({
            filter: {
                _id: blockId,
            }
        });
        if (!findUser) {
            throw new exception_1.NotFoundException("Invalid User!");
        }
        const blockUser = await this.userRepository.findOneAndUpdate({
            filter: {
                _id: user.id,
                blocked: { $nin: [blockId] }
            },
            update: {
                $addToSet: { blocked: blockId },
                $pull: { friends: blockId }
            }
        });
        if (!blockUser) {
            throw new exception_1.ConflictException("User is already blocked!!");
        }
        await Promise.all([
            this.userRepository.findOneAndUpdate({
                filter: {
                    _id: blockId
                },
                update: {
                    $pull: { friends: user._id.toString() }
                }
            }),
            this.friendRequestRepository.findOneAndDelete({
                filter: {
                    senderId: { $in: [user._id, blockId] },
                    receiverId: { $in: [user._id, blockId] }
                }
            })
        ]);
    }
}
exports.UserService = UserService;
exports.userService = new UserService();
