const mongoose = require('mongoose');
const RiskImage = require('../models/riskImage');
const File = require('../models/riskAssessmentFile');
const { getBucket, decodeOriginalFilename, saveImage } = require('../services/fileService');

async function uploadImage(req, res) {
    if (!req.file) return res.status(400).json({ success: false, message: 'Зураг оруулаагүй байна' });
    res.json(await saveImage(req.file));
}

async function getImage(req, res) {
    const image = await RiskImage.findById(req.params.id);
    if (!image) return res.status(404).json({ success: false, message: 'Зураг олдсонгүй' });
    res.set('Content-Type', image.contentType);
    res.set('Cache-Control', 'private, no-store');
    getBucket().openDownloadStream(image.gridFsId)
        .on('error', (error) => {
            if (res.headersSent) res.destroy(error);
            else res.status(500).end();
        })
        .pipe(res);
}

async function deleteImage(req, res) {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: 'Буруу зураг ID' });
        }
        await RiskImage.findByIdAndDelete(id);
        res.json({ success: true, message: "Зураг амжилттай устгагдлаа" });
    } catch (error) {
        console.error("Error deleting image:", error);
        if (!res.headersSent) {
            res.status(500).json({ success: false, message: "Error deleting image" });
        }
    }
}

async function uploadFiles(req, res) {
    if (!req.files || req.files.length === 0) {
        return res.status(400).json({ message: "Файл сонгоно уу" });
    }

    if(!req.files.every(file => file.mimetype === "application/pdf")) {
        return res.status(400).json({ message: "Зөвхөн PDF файлуудыг зөвшөөрнө" });
    }

    const newFiles = await File.insertMany(req.files.map((file) => ({
        name: decodeOriginalFilename(file.originalname),
        originalName: decodeOriginalFilename(file.originalname),
        contentType: file.mimetype,
        size: file.size,
        data: file.buffer
    })));

    res.status(201).json({
        message: "Амжилттай хадгаллаа",
        fileIds: newFiles.map((file) => file._id)
    });
}

async function getFile(req, res) {
    try {
        const file = await File.findById(req.params.id);

        if (!file) {
            return res.status(404).json({ message: "Файл олдсонгүй" });
        }

        const filename = decodeOriginalFilename(
            file.originalName || file.name
        );

        const ext = filename.split(".").pop().toLowerCase();

        const mimeTypes = {
            pdf: "application/pdf",
            png: "image/png",
            jpg: "image/jpeg",
            jpeg: "image/jpeg",
            webp: "image/webp",
            gif: "image/gif",
            txt: "text/plain"
        };

        const contentType =
            mimeTypes[ext] || file.contentType || "application/octet-stream";

        res.set({
            "Content-Type": contentType,
            "Content-Disposition": `inline; filename="${encodeURIComponent(filename)}"`,
            "X-Content-Type-Options": "nosniff"
        });

        return res.end(file.data);

    } catch (error) {
        console.error("Error reading risk assessment file:", error);
        return res.status(500).json({ message: "Файл уншихад алдаа гарлаа" });
    }
}

async function deleteFile(req, res) {
    try {
        const deletedFile = await File.findByIdAndDelete(req.params.id);

        if (!deletedFile) {
            return res.status(404).json({ message: "Файл олдсонгүй" });
        }

        res.json({ success: true });
    } catch (error) {
        console.error("Error deleting risk assessment file:", error);
        res.status(400).json({ message: "Файлын дугаар буруу байна" });
    }
}

module.exports = { uploadImage, getImage, deleteImage, uploadFiles, getFile, deleteFile };
