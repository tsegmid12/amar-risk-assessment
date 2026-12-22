const { Readable } = require('node:stream');
const { pipeline } = require('node:stream/promises');
const RiskImage = require('../models/riskImage');
const mongoose = require('mongoose');

const decodeOriginalFilename = (filename) => {
    if (!filename || !/[ÃÂÐÑ]/.test(filename)) {
        return filename;
    }

    try {
        return Buffer.from(filename, 'latin1').toString('utf8');
    } catch (error) {
        console.error('Error decoding uploaded filename:', error);
        return filename;
    }
};

const getBucket = () => {
    return new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
        bucketName: 'riskImages'
    });
}

async function saveImage(file) {
    const bucket = getBucket();
    const filename = Date.now() + '-' + file.originalname;
    const stream = bucket.openUploadStream(filename, { contentType: file.mimetype });
    await pipeline(Readable.from(file.buffer), stream);
    try {
        return await RiskImage.create({
            filename, originalName: file.originalname, contentType: file.mimetype,
            size: file.size, gridFsId: stream.id,
        });
    } catch (error) {
        await bucket.delete(stream.id);
        throw error;
    }
}

module.exports = { getBucket, decodeOriginalFilename, saveImage };
