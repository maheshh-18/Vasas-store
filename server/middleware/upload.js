const multer = require('multer');
const { Upload } = require('@aws-sdk/lib-storage');
const { DeleteObjectCommand } = require('@aws-sdk/client-s3');
const util = require('util');
const s3 = require('../utils/s3Config');
require('dotenv').config();

const bucket = (process.env.AWS_BUCKET_NAME || '').trim();
const region = (process.env.AWS_REGION || '').trim();

/**
 * multer-s3 v3 always sets an S3 ACL (default private). Many buckets use
 * "Bucket owner enforced" Object Ownership, which rejects any ACL and breaks uploads.
 * This storage uses the same AWS client and env vars but uploads via @aws-sdk/lib-storage
 * without an ACL, then exposes a public virtual-hosted–style object URL.
 */
function sanitizeFilename(name) {
    return String(name || 'file').replace(/[^\w.\-()+]/g, '_');
}

function folderForField(fieldname) {
    if (/mockup/i.test(fieldname)) return 'mockups';
    if (/video/i.test(fieldname)) return 'mockups';
    if (/design/i.test(fieldname)) return 'designs';
    return 'uploads';
}

/** Public object URL: https://{bucket}.s3.{region}.amazonaws.com/{key} — no hardcoded region/host */
function buildPublicObjectUrl(key) {
    if (!bucket || !region || !key) return '';
    const pathEncoded = key.split('/').map((seg) => encodeURIComponent(seg)).join('/');
    return `https://${bucket}.s3.${region}.amazonaws.com/${pathEncoded}`;
}

class S3UploadStorage {
    _handleFile(req, file, cb) {
        if (!bucket) {
            return cb(new Error('AWS_BUCKET_NAME is not set in environment'));
        }
        if (!region) {
            return cb(new Error('AWS_REGION is not set in environment'));
        }

        const folder = folderForField(file.fieldname);
        const key = `${folder}/${Date.now()}-${sanitizeFilename(file.originalname)}`;

        const parallelUpload = new Upload({
            client: s3,
            params: {
                Bucket: bucket,
                Key: key,
                Body: file.stream,
                ContentType: file.mimetype || 'application/octet-stream',
            },
        });

        let currentSize = 0;
        parallelUpload.on('httpUploadProgress', (ev) => {
            if (ev.total) currentSize = ev.total;
        });

        util.callbackify(parallelUpload.done.bind(parallelUpload))((err, result) => {
            if (err) return cb(err);
            const location = (result && result.Location) || buildPublicObjectUrl(key);
            cb(null, {
                size: currentSize,
                bucket,
                key,
                location,
                contentType: file.mimetype,
            });
        });
    }

    _removeFile(req, file, cb) {
        if (!file.bucket || !file.key) return cb(null);
        s3.send(new DeleteObjectCommand({ Bucket: file.bucket, Key: file.key }), cb);
    }
}

const upload = multer({
    storage: new S3UploadStorage(),
});

module.exports = upload;
