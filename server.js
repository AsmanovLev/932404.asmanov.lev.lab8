const express = require("express");
const path = require("node:path");
const store = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;
const PUBLIC = path.join(__dirname, "public");
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

app.use(express.json());
app.use(express.static(PUBLIC));

app.get("/", (req, res) => res.sendFile(path.join(PUBLIC, "index.html")));
app.get("/about", (req, res) => res.sendFile(path.join(PUBLIC, "about.html")));

function normalize(body) {
  const data = body ?? {};
  return {
    title: typeof data.title === "string" ? data.title.trim() : "",
    description: typeof data.description === "string" ? data.description.trim() : "",
    tech_stack: typeof data.tech_stack === "string" ? data.tech_stack.trim() : "",
    link: typeof data.link === "string" ? data.link.trim() : "",
    date: typeof data.date === "string" ? data.date.trim() : "",
  };
}

function validate(project) {
  if (!project.title) return "title is required";
  if (!DATE_RE.test(project.date)) return "date must be YYYY-MM-DD";
  if (project.link && !/^https?:\/\//i.test(project.link)) return "link must start with http(s)://";
  return null;
}

app.get("/api/projects", (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q : "";
  const tech = typeof req.query.tech === "string" ? req.query.tech : "";
  res.json(store.getAll({ q, tech }));
});

app.get("/api/tech", (req, res) => {
  res.json(store.listTech());
});

app.get("/api/projects/:id", (req, res) => {
  const project = store.getById(Number(req.params.id));
  if (!project) return res.status(404).json({ error: "Not found" });
  res.json(project);
});

app.post("/api/projects", (req, res) => {
  const project = normalize(req.body);
  const error = validate(project);
  if (error) return res.status(400).json({ error });
  res.status(201).json(store.create(project));
});

app.put("/api/projects/:id", (req, res) => {
  const project = normalize(req.body);
  const error = validate(project);
  if (error) return res.status(400).json({ error });

  const updated = store.update(Number(req.params.id), project);
  if (!updated) return res.status(404).json({ error: "Not found" });
  res.json(updated);
});

app.delete("/api/projects/:id", (req, res) => {
  if (!store.remove(Number(req.params.id))) return res.status(404).json({ error: "Not found" });
  res.status(204).end();
});

app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});
