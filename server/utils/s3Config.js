const { S3Client } = require("@aws-sdk/client-s3");
require('dotenv').config();

const region = (process.env.AWS_REGION || '').trim();

const s3 = new S3Client({
    region: region || undefined,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
    forcePathStyle: false,
    followRegionRedirects: true,
});

module.exports = s3;
