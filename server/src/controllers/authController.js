import bcrypt from "bcryptjs";
import { repository } from "../services/repository.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { httpError } from "../utils/httpError.js";
import { signToken } from "../utils/jwt.js";

const publicUser = (user) => ({ _id: user._id, name: user.name, email: user.email });

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) throw httpError(400, "Name, email and password are required");
  const normalized = String(email).toLowerCase().trim();
  if (await repository.getOne("users", { email: normalized })) throw httpError(409, "Email already exists");
  const user = await repository.create("users", {
    name: name.trim(),
    email: normalized,
    password: await bcrypt.hash(password, 10)
  });
  const profile = await repository.create("profiles", {
    userId: user._id,
    skills: [],
    projects: [],
    experience: [],
    education: [],
    preferences: { roles: [], location: "", workMode: "", stipendRange: "" },
    resumeText: "",
    embedding: []
  });
  res.status(201).json({ user: publicUser(user), profile, token: signToken(user) });
});

export const login = asyncHandler(async (req, res) => {
  const email = String(req.body.email || "").toLowerCase().trim();
  const user = await repository.getOne("users", { email });
  if (!user || !(await bcrypt.compare(req.body.password || "", user.password))) throw httpError(401, "Invalid email or password");
  res.json({ user: publicUser(user), token: signToken(user) });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});
