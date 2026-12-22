const router = require('express').Router();
const controller = require('../controllers/fileController');
const upload = require('../middleware/imageUpload');
const riskAssessmentFileUpload = require('../middleware/riskAssessmentFileUpload');

router.post("/upload", upload.single("image"), controller.uploadImage);
router.get('/images/:id', controller.getImage);
router.delete('/images/:id', controller.deleteImage);
router.post("/risk-assessment-files", riskAssessmentFileUpload.array("files", 5), controller.uploadFiles);
router.get("/risk-assessment-files/:id", controller.getFile);
router.delete("/risk-assessment-files/:id", controller.deleteFile);

module.exports = router;
