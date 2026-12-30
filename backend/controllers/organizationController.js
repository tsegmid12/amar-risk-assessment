const Organization = require('../models/organization');
const User = require('../models/user');
const PriceOffer = require('../models/priceOffer');
const RiskAssessment = require('../models/riskAssessment');

const createORganization = async (req, res) => {
    try{
       
        const organization = await Organization.create({...req.body, createdBy: req.user.id});
        res.status(201).json(organization);
    }
    catch(err){
        res.status(500).json({ message: err.message });
    }
}

const getOrganizations = async (req, res) => {
    try{
        const organizations = ((await Organization.find({ $or: [ { createdBy: req.user.id }, { collaborators: { $in: [req.user.id] } } ] }).populate('createdBy')
        .populate('collaborators')
        .populate({ path: 'riskAssessmentId', populate: { path: 'selectedInsurance' } })    
        .populate({path: 'priceOfferId', populate: { path: 'priceOffers.insuranceId', select: 'name' } })
        .populate({ path: 'riskAssessmentId', populate: { path: 'user', select: 'email' } })
        .populate({ path: 'riskAssessmentId', populate: { path: 'editedBy', select: 'email' } })
        .populate({ path: 'priceOfferId', populate: { path: 'user', select: 'email' } })
        .populate({ path: 'priceOfferId', populate: { path: 'editedBy', select: 'email' } })
        ))
        res.status(200).json(organizations);
    }
    catch(err){
        res.status(500).json({ message: err.message });
    }
}

const getOrganizationById = async (req, res) => {
    try{
        const organization = await Organization.findById(req.params.id)
            .populate('createdBy')
            .populate('collaborators')
            .populate({
                path: 'riskAssessmentId',
                populate: { path: 'riskAssessmentFile', select: 'name originalName size', path: 'organization', select: 'name'}
            },)
            .populate({
                path: 'priceOfferId',
                populate:{ path: 'priceOffers.insuranceId' }
            });
        if(!organization){
            res.status(404).json({ message: 'Байгууллага олдсонгүй' });
        }
        else{
            res.status(200).json(organization);
        }
    }
    catch(err){
        res.status(500).json({ message: err.message });
    }
}

const deleteOrganization = async (req ,res) => {
    try{
        const id = req.params.id;
        const organization = await Organization.findByIdAndDelete(id);
        if(!organization){
            res.status(404).json({ message: 'Байгууллага олдсонгүй' });
        }
        else{
            await PriceOffer.findByIdAndDelete(organization.priceOfferId);
            await RiskAssessment.findByIdAndDelete(organization.riskAssessmentId);
            res.status(200).json({ message: 'Байгууллага амжилттай устгагдлаа' });
        }
    }
    catch(err){
        res.status(500).json({ message: err.message });
    }
}

const removeCollaborator = async (req, res) => {
    try{
        const organizationId = req.params.id;
        const { email } = req.body;
        const user = await User.findOne({ email });
        if(!user){
            return res.status(404).json({ message: 'Хэрэглэгч олдсонгүй' });
        }
        const organization = await Organization.findById(organizationId);
        if(!organization){
            return res.status(404).json({ message: 'Байгууллага олдсонгүй' });
        }
        if(!organization.collaborators.includes(user._id)){
            return res.status(400).json({ message: 'Хэрэглэгч хамтрагчаар байхгүй байна' });
        }
        await Organization.findByIdAndUpdate(organizationId, { $pull: { collaborators: user._id } }, { new: true });
        res.status(200).json({ message: 'Хамтрагч амжилттай устгагдлаа' });
    }
    catch(err){
        res.status(500).json({ message: err.message });
    }
}

const updateOrganization = async (req, res) => {
    try{
        const id = req.params.id;   
        const organization = await Organization.findByIdAndUpdate(id, req.body, { new: true });
        if(!organization){
            res.status(404).json({ message: 'Байгууллага олдсонгүй' });
        }
        else{
            res.status(200).json(organization);
        }
    }
    catch(err){
        res.status(500).json({ message: err.message });
    }
}

const addCollaborator = async (req, res) => {
    try{
        const organizationId = req.params.id;
        const { email } = req.body;
        if(!email){
            return res.status(400).json({ message: 'Имэйл хаяг шаардлагатай' });
        }

        const user = await User.findOne({ email });
        if(!user){
            return res.status(404).json({ message: 'Хэрэглэгч олдсонгүй' });
        }

        const organization = await Organization.findById(organizationId);
        if(!organization){
            return res.status(404).json({ message: 'Байгууллага олдсонгүй' });
        }

        if(organization.collaborators.includes(user._id)){
            return res.status(400).json({ message: 'Хэрэглэгч аль хэдийн хамтрагчаар нэмэгдсэн байна' });
        }

        if(organization.createdBy.toString() === user._id.toString()){
            return res.status(400).json({ message: 'Үүсгэгч нэмэгдэх боломжгүй' });
        }

        await Organization.findByIdAndUpdate(organizationId, { $push: { collaborators: user._id } }, { new: true });
        res.status(200).json({ message: 'Хамтрагч амжилттай нэмэгдлээ' });
    }
    catch(err){
        res.status(500).json({ message: err.message });
    }
}
module.exports = {createORganization, getOrganizations, getOrganizationById, deleteOrganization, updateOrganization, addCollaborator, removeCollaborator,};
