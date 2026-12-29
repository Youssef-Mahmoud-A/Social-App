import z from "zod";
import { acceptFriendRequest, block, removeFriend, sendFriendRequest } from "../user.validation";

export type sendFriendRequestDto = z.infer<ReturnType<typeof sendFriendRequest>>['body']

export type acceptFriendRequestDto = z.infer<ReturnType<typeof acceptFriendRequest>>['params']

export type removeFriendDto = z.infer<ReturnType<typeof removeFriend>>['params']

export type blockDto = z.infer<ReturnType<typeof block>>['params']
