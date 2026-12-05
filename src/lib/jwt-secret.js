const PLACEHOLDER_SECRET = "replace-with-a-long-random-secret";

module.exports = function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  return secret && secret !== PLACEHOLDER_SECRET ? secret : undefined;
};
