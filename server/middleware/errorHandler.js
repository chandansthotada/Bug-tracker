exports.notFound = (req, res) => {
  res.status(404).json({ message: 'Route not found' });
};

exports.errorHandler = (err, req, res, next) => {
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid id' });
  }

  const status = err.status || 500;
  return res.status(status).json({
    message: err.message || 'Server error',
  });
};
