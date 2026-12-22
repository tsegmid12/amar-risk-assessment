const router = require('express').Router();
const controller = require('../controllers/riskAssessmentController');
const verifyToken = require('../middleware/verifyToken');

router.post('/risk-assessments', verifyToken, controller.createAssessment);
router.get('/risk-assessments', verifyToken, controller.listAssessments);
router.get('/riskAssessments/:id', verifyToken, controller.getAssessment);
router.put('/riskAssessments/:id', verifyToken, controller.updateAssessment);
router.delete('/riskAssessments/:id', verifyToken, controller.deleteAssessment);
router.get('/all-risk-assessments', verifyToken, controller.listAllAssessments);

module.exports = router;
