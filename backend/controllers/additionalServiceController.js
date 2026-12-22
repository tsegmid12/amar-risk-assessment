const AdditionalService = require('../models/additionalService');

async function createService(req, res) {
    try {
        const { name } = req.body;
        const additionalService = new AdditionalService({ name });
        await additionalService.save();
        res.json(additionalService);
    } catch (error) {
        console.error("Error creating additional service:", error);
        res.status(500).json({ success: false, message: "Error creating additional service" });
    }
}

async function listServices(req, res) {
    try {
        const services = await AdditionalService.find();
        res.json(services);
    }
    catch (error) {
        console.error("Error fetching additional services:", error);
        res.status(500).json({ success: false, message: "Error fetching additional services" });
    }
}

async function deleteService(req, res) {
    try {
        const { id } = req.params;
        await AdditionalService.findByIdAndDelete(id);
        res.json({ success: true, message: "Additional service deleted successfully" });
    } catch (error) {
        console.error("Error deleting additional service:", error);
        res.status(500).json({ success: false, message: "Error deleting additional service" });
    }
}

module.exports = { createService, listServices, deleteService };
