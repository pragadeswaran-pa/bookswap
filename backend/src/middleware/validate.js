const { ApiError } = require('../utils/ApiError');

function validate({ body, query, params } = {}) {
  return (req, _res, next) => {
    try {
      if (body) req.body = body.parse(req.body);
      if (query) req.query = query.parse(req.query);
      if (params) req.params = params.parse(req.params);
      next();
    } catch (err) {
      next(
        new ApiError(400, 'Validation error', {
          issues: err.issues || err.errors || err.message,
        }),
      );
    }
  };
}

module.exports = { validate };

