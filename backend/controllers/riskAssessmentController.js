const RiskAssessment = require('../models/riskAssessment');
const RiskImage = require('../models/RiskImage');
const { getBucket, decodeOriginalFilename } = require('../services/fileService');

async function createAssessment(req, res) {
    const assessment = await RiskAssessment.create({ ...req.body, user: req.user.id });
    res.json(assessment);
}

async function listAssessments(req, res) {
    const id = req.user.id  

    const riskAssessments = await RiskAssessment.find({user: id}).populate('selectedInsurance').populate('organization')
    res.json(riskAssessments);
}

async function getAssessment(req, res) {
    const riskAssessment = await RiskAssessment.findById(req.params.id)
        .populate('selectedInsurance').populate('organization').populate('riskAssessmentFile', 'name originalName contentType size uploadedAt');

    if (riskAssessment && riskAssessment.riskAssessmentFile) {
        await Promise.all(riskAssessment.riskAssessmentFile.map((file) => {
            const originalName = decodeOriginalFilename(file.originalName || file.name);
            const name = decodeOriginalFilename(file.name);

            if (file.name !== name || file.originalName !== originalName) {
                file.name = name;
                file.originalName = originalName;
                return file.save();
            }

            return null;
        }));
    }

    res.json(riskAssessment);
}

async function updateAssessment(req, res) {
    const existingAssessment = await RiskAssessment.findById(req.params.id);
    if (!existingAssessment) {
        return res.status(404).json({ message: 'Risk assessment олдсонгүй' });
    }
    const riskAssessment = await RiskAssessment.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(riskAssessment);
}

async function deleteAssessment(req, res) {
    try {
        const assessment = await RiskAssessment.findById(
            req.params.id
        );

        if (!assessment) {
            return res.status(404).json({
                success: false,
                message: "Risk assessment олдсонгүй"
            });
        }

        const imageIds = [
            ...new Set(
                assessment.risks.flatMap(risk =>
                    (risk.images || []).map(id => id.toString())
                )
            )
        ];

        const images = await RiskImage.find({
            _id: { $in: imageIds }
        });

        if (images.length > 0) {
            const bucket = getBucket();

            for (const image of images) {
                if (image.gridFsId) {
                    try {
                        await bucket.delete(image.gridFsId);
                    } catch (error) {
                        console.error(
                            "GridFS delete error:",
                            error.message
                        );
                    }
                }
            }

            await RiskImage.deleteMany({
                _id: { $in: imageIds }
            });
        }

        await RiskAssessment.findByIdAndDelete(req.params.id);

        return res.json({
            success: true,
            message: "Risk assessment deleted"
        });

    } catch (error) {
        console.error("Delete assessment error:", error);

        return res.status(500).json({
            success: false,
            message: "Delete failed"
        });
    }
}

async function listAllAssessments(req, res) {
    const riskAssessments = await RiskAssessment.find().populate('user', 'email role bitrixId');
    res.json(riskAssessments);
}

module.exports = { createAssessment, listAssessments, getAssessment, updateAssessment, deleteAssessment, listAllAssessments };
