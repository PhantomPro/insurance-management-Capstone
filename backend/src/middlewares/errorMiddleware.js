export function errorHandler(err, req, res, next) {
  console.error(err);
  const status = err && err.status ? err.status : 500;
  const message = err && err.message ? err.message : 'Internal server error';
  res.status(status).json({ message });
}
