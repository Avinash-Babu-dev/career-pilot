import { repository } from "../services/repository.js";
import { httpError } from "../utils/httpError.js";
import { verifyToken } from "../utils/jwt.js";

export async function requireAuth(req, _res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    if (!token) throw httpError(401, "Authentication required");
    const payload = verifyToken(token);
    const user = await repository.getById("users", payload.userId);
    if (!user) throw httpError(401, "Invalid session");
    req.user = { _id: user._id, name: user.name, email: user.email };
    next();
  } catch (error) {
    next(error.status ? error : httpError(401, "Invalid session"));
  }
}
