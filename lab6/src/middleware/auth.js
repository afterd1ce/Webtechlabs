const jwt = require("jsonwebtoken");

module.exports = function (req, res, next) {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Требуется токен" });
  }
  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload; // Добавляем { userId: ... } в запрос
    next();
  } catch (err) {
    return res.status(401).json({ message: "Недействительный токен" });
  }
};
