module.exports = function errorHandler(error, req, res, next) {
    if (res.headersSent) return next(error);

    let status = error.status || 500;
    if (['ValidationError', 'CastError', 'MulterError'].includes(error.name)) status = 400;
    if (error.code === 11000) status = 409;
    if (status >= 500) console.error(req.method, req.path, error.name);

    res.status(status).json({
        success: false,
        message: status >= 500 ? 'Internal server error' : 'Invalid request',
    });
};
