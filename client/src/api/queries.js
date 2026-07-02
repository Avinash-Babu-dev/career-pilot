import { api } from "./client";

export const keys = {
  profile: ["profile"],
  history: ["profile-history"],
  internships: ["internships"],
  matches: ["matches"],
  applications: ["applications"],
  notifications: ["notifications"],
  analytics: ["analytics"],
  versions: ["resume-versions"],
  skillGap: (id) => ["skill-gap", id]
};

export const authApi = {
  login: (data) => api.post("/auth/login", data).then((res) => res.data),
  register: (data) => api.post("/auth/register", data).then((res) => res.data),
  me: () => api.get("/auth/me").then((res) => res.data)
};

export const profileApi = {
  get: () => api.get("/profile").then((res) => res.data),
  history: () => api.get("/profile/history").then((res) => res.data),
  uploadResume: (file) => {
    const form = new FormData();
    form.append("resume", file);
    return api.post("/profile/upload-resume", form).then((res) => res.data);
  },
  updatePreferences: (data) => api.patch("/profile/preferences", data).then((res) => res.data),
  deleteHistory: (id) => api.delete(`/profile/history/${id}`).then((res) => res.data)
};

export const internshipApi = {
  list: () => api.get("/internships").then((res) => res.data),
  sync: () => api.post("/internships/sync").then((res) => res.data)
};

export const matchApi = {
  list: () => api.get("/matches").then((res) => res.data),
  generate: () => api.post("/matches/generate").then((res) => res.data)
};

export const skillGapApi = {
  get: (id) => api.get(`/skill-gaps/${id}`).then((res) => res.data)
};

export const materialApi = {
  list: () => api.get("/application-materials").then((res) => res.data),
  generate: (internshipId) => api.post("/application-materials/generate", { internshipId }).then((res) => res.data),
  approve: (resumeVersionId) => api.post("/application-materials/approve", { resumeVersionId }).then((res) => res.data),
  downloadPdf: (id) => api.get(`/application-materials/${id}/pdf`, { responseType: "blob" }).then((res) => res.data),
  async openPdf(id) {
    const blob = await this.downloadPdf(id);
    window.open(URL.createObjectURL(blob), "_blank", "noopener,noreferrer");
  }
};

export const applicationApi = {
  list: () => api.get("/applications").then((res) => res.data),
  create: (data) => api.post("/applications", data).then((res) => res.data),
  update: (id, data) => api.patch(`/applications/${id}`, data).then((res) => res.data),
  remove: (id) => api.delete(`/applications/${id}`).then((res) => res.data)
};

export const notificationApi = {
  list: () => api.get("/notifications").then((res) => res.data),
  read: (id) => api.patch(`/notifications/${id}/read`).then((res) => res.data)
};

export const analyticsApi = {
  get: () => api.get("/analytics").then((res) => res.data)
};
