import { randomUUID } from "crypto";
import bcrypt from "bcryptjs";
import { seedInternships } from "../data/seedInternships.js";

const collections = {
  users: [],
  profiles: [],
  internships: [],
  matches: [],
  resumeVersions: [],
  resumeHistory: [],
  applications: [],
  notifications: []
};

function clone(value) {
  return value == null ? value : JSON.parse(JSON.stringify(value));
}

function withId(data) {
  const now = new Date().toISOString();
  return { _id: randomUUID(), ...data, createdAt: now, updatedAt: now };
}

function matchesFilter(item, filter = {}) {
  return Object.entries(filter).every(([key, value]) => String(item[key]) === String(value));
}

function sortItems(items, sort = {}) {
  const entries = Object.entries(sort);
  if (!entries.length) return items;
  return [...items].sort((a, b) => {
    for (const [key, dir] of entries) {
      const av = a[key] || "";
      const bv = b[key] || "";
      if (av < bv) return dir < 0 ? 1 : -1;
      if (av > bv) return dir < 0 ? -1 : 1;
    }
    return 0;
  });
}

export const memoryStore = {
  collections,

  getAll(coll, filter = {}, sort = {}) {
    return clone(sortItems(collections[coll].filter((item) => matchesFilter(item, filter)), sort));
  },

  getById(coll, id) {
    return clone(collections[coll].find((item) => String(item._id) === String(id)) || null);
  },

  getOne(coll, filter = {}) {
    return clone(collections[coll].find((item) => matchesFilter(item, filter)) || null);
  },

  create(coll, data) {
    const doc = withId(data);
    collections[coll].push(doc);
    return clone(doc);
  },

  updateById(coll, id, data) {
    const index = collections[coll].findIndex((item) => String(item._id) === String(id));
    if (index < 0) return null;
    collections[coll][index] = { ...collections[coll][index], ...data, updatedAt: new Date().toISOString() };
    return clone(collections[coll][index]);
  },

  upsert(coll, filter, createData, updateData) {
    const found = collections[coll].findIndex((item) => matchesFilter(item, filter));
    if (found >= 0) {
      collections[coll][found] = { ...collections[coll][found], ...updateData, updatedAt: new Date().toISOString() };
      return clone(collections[coll][found]);
    }
    return this.create(coll, { ...createData, ...filter, ...updateData });
  },

  deleteById(coll, id) {
    const index = collections[coll].findIndex((item) => String(item._id) === String(id));
    if (index < 0) return null;
    const [removed] = collections[coll].splice(index, 1);
    return clone(removed);
  },

  deleteWhere(coll, filter) {
    const toRemove = [];
    collections[coll].forEach((item, index) => {
      if (matchesFilter(item, filter)) toRemove.push(index);
    });
    // Remove in reverse order to maintain correct indices
    for (let i = toRemove.length - 1; i >= 0; i--) {
      collections[coll].splice(toRemove[i], 1);
    }
    return toRemove.length;
  }
};

export async function seedMemoryData() {
  for (const internship of seedInternships) {
    memoryStore.upsert(
      "internships",
      { title: internship.title, company: internship.company },
      internship,
      internship
    );
  }

  const email = "demo@careerpilot.ai";
  let user = memoryStore.getOne("users", { email });
  if (!user) {
    user = memoryStore.create("users", {
      name: "Demo Student",
      email,
      password: await bcrypt.hash("Password@123", 10)
    });
  }

  const resumeText = `Demo Student
demo@careerpilot.ai

Skills: JavaScript, React, Node.js, MongoDB, Git, HTML, Communication, Problem Solving

Projects
Built a React dashboard for application tracking with reusable components.
Developed a Node.js REST API backed by MongoDB.

Experience
Worked as a web development intern building responsive pages.

Education
Computer Science student at CareerPilot University.`;

  memoryStore.upsert(
    "profiles",
    { userId: user._id },
    { userId: user._id },
    {
      userId: user._id,
      skills: ["javascript", "react", "node.js", "mongodb", "git", "html", "communication", "problem solving"],
      projects: ["Built a React dashboard for application tracking with reusable components."],
      experience: ["Worked as a web development intern building responsive pages."],
      education: ["Computer Science student at CareerPilot University."],
      preferences: { roles: ["frontend", "mern", "ai product"], location: "Remote", workMode: "Remote", stipendRange: "" },
      resumeText,
      embedding: []
    }
  );
}
