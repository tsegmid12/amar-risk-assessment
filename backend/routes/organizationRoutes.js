const router = require('express').Router();
const controller = require('../controllers/organizationController');
const verifyToken = require('../middleware/verifyToken');

router.post("/api/v1/organizations", verifyToken, controller.createORganization);
router.get("/api/v1/organizations", verifyToken, controller.getOrganizations);
router.get("/api/v1/organizations/:id", controller.getOrganizationById);
router.delete("/api/v1/organizations/:id", verifyToken, controller.deleteOrganization);
router.put("/api/v1/organizations/:id", verifyToken, controller.updateOrganization);
router.put("/api/v1/organizations/:id/collaborators", verifyToken, controller.addCollaborator);
router.put("/api/v1/organizations/:id/collaborators/remove", verifyToken, controller.removeCollaborator);

module.exports = router;