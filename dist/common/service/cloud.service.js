"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cloudService = exports.CloudService = void 0;
const client_s3_1 = require("@aws-sdk/client-s3");
const config_1 = require("../../config");
const node_crypto_1 = require("node:crypto");
const exception_1 = require("../exception");
const lib_storage_1 = require("@aws-sdk/lib-storage");
const s3_request_presigner_1 = require("@aws-sdk/s3-request-presigner");
class CloudService {
    cloudClient;
    constructor() {
        this.cloudClient = new client_s3_1.S3Client({
            region: config_1.AWS_REGION,
            credentials: {
                accessKeyId: config_1.AWS_ACESS_KEY_ID,
                secretAccessKey: config_1.AWS_SECRET_ACESS_KEY_ID
            }
        });
    }
    generateKey({ path = "public", file }) {
        console.log(file.originalname);
        return `${config_1.APPLICATION_NAME}/${path}/${(0, node_crypto_1.randomUUID)()}_${file.originalname}`;
    }
    async uploadAsset({ file, ACL = client_s3_1.ObjectCannedACL.private, Bucket = config_1.AWS_BUCKET_NAME, path = "public" }) {
        const command = new client_s3_1.PutObjectCommand({
            Bucket,
            Key: this.generateKey({ path, file }),
            ACL,
            Body: file.buffer,
            ContentType: file.mimetype
        });
        if (!command.input.Key) {
            throw new exception_1.BadRequestException("Failed to upload file!");
        }
        await this.cloudClient.send(command);
        return command.input.Key;
    }
    async createPreSignedUploadAssetLink({ Bucket = config_1.AWS_BUCKET_NAME, path = "public", ContentType, OriginalName, expiresIn = config_1.AWS_S3_EXPIRES_IN }) {
        const command = new client_s3_1.PutObjectCommand({
            Bucket,
            Key: this.generateKey({ path, file: { originalname: OriginalName } }),
            ContentType
        });
        if (!command.input.Key) {
            throw new exception_1.BadRequestException("Failed to upload file!");
        }
        const url = await (0, s3_request_presigner_1.getSignedUrl)(this.cloudClient, command, { expiresIn });
        return { url, Key: command.input.Key };
    }
    async createPreSignedFetchAssetLink({ Bucket = config_1.AWS_BUCKET_NAME, Key = 'public', expiresIn = config_1.AWS_S3_EXPIRES_IN }) {
        const command = new client_s3_1.GetObjectCommand({
            Bucket,
            Key
        });
        return await (0, s3_request_presigner_1.getSignedUrl)(this.cloudClient, command, { expiresIn });
    }
    async uploadLargeAsset({ file, ACL = client_s3_1.ObjectCannedACL.private, Bucket = config_1.AWS_BUCKET_NAME, path = "general", partSize = 5 }) {
        const upload = new lib_storage_1.Upload({
            client: this.cloudClient,
            params: {
                Bucket,
                Key: this.generateKey({ path, file }),
                ACL,
                Body: file.buffer,
                ContentType: file.mimetype
            },
            partSize: partSize * 1024 * 1024
        });
        upload.on("httpUploadProgress", (process) => {
            console.log(`File upload is ${process.loaded / process.total * 100}%`);
        });
        return await upload.done();
    }
    async uploadAssets({ files, ACL = client_s3_1.ObjectCannedACL.private, Bucket = config_1.AWS_BUCKET_NAME, path = "public" }) {
        return await Promise.all(files.map((file) => this.uploadAsset({ file, ACL, Bucket, path })));
    }
    async getAsset({ Bucket = config_1.AWS_BUCKET_NAME, Key = 'public' }) {
        const command = new client_s3_1.GetObjectCommand({
            Bucket,
            Key
        });
        return await this.cloudClient.send(command);
    }
    async deleteAsset({ Bucket = config_1.AWS_BUCKET_NAME, Key = 'public' }) {
        const command = new client_s3_1.DeleteObjectCommand({
            Bucket,
            Key
        });
        return await this.cloudClient.send(command);
    }
    async deleteAssets({ Bucket = config_1.AWS_BUCKET_NAME, Keys }) {
        const command = new client_s3_1.DeleteObjectsCommand({
            Bucket,
            Delete: {
                Objects: Keys.map(key => { return { Key: key }; })
            }
        });
        return await this.cloudClient.send(command);
    }
    async listFolderDirs({ Bucket = config_1.AWS_BUCKET_NAME, Prefix }) {
        const command = new client_s3_1.ListObjectsV2Command({
            Bucket,
            Prefix: `${config_1.APPLICATION_NAME}/${Prefix}`
        });
        return await this.cloudClient.send(command);
    }
    async deleteFolderByPrefix({ Bucket = config_1.AWS_BUCKET_NAME, Prefix }) {
        const { Contents } = await this.listFolderDirs({ Bucket, Prefix });
        const Keys = Contents?.map((ele) => ele.Key) || [];
        return await this.deleteAssets({ Keys, Bucket });
    }
}
exports.CloudService = CloudService;
exports.cloudService = new CloudService();
