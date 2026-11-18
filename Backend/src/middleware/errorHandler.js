function errorHandler(err, req, res, next) {
    console.error(err);
    const status = err.status || 500;
    const isClientError = status >= 400 && status < 500;
    res.status(status).json({
        success: false,
        error: isClientError
            ? (err.message || 'Request failed')
            : 'Internal server error'
    });
}

module.exports = errorHandler;
