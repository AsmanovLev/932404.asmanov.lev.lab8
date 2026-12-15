const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

const db = new DatabaseSync(path.join(__dirname, "projects.db"));
db.exec(fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8"));

const statements = {
  all: db.prepare("SELECT * FROM projects ORDER BY date DESC, id DESC"),
  byId: db.prepare("SELECT * FROM projects WHERE id = ?"),
  insert: db.prepare(
    "INSERT INTO projects (title, description, tech_stack, link, date) VALUES (?, ?, ?, ?, ?)"
  ),
  update: db.prepare(
    "UPDATE projects SET title = ?, description = ?, tech_stack = ?, link = ?, date = ? WHERE id = ?"
  ),
  remove: db.prepare("DELETE FROM projects WHERE id = ?"),
};

function getAll({ q, tech } = {}) {
  let rows = statements.all.all();

  if (q) {
    const needle = q.trim().toLowerCase();
    rows = rows.filter((row) => row.title.toLowerCase().includes(needle));
  }

  if (tech) {
    const tag = tech.trim().toLowerCase();
    rows = rows.filter((row) =>
      row.tech_stack
        .toLowerCase()
        .split(",")
        .map((part) => part.trim())
        .includes(tag)
    );
  }

  return rows;
}

function getById(id) {
  return statements.byId.get(id);
}

function create(project) {
  const result = statements.insert.run(
    project.title,
    project.description,
    project.tech_stack,
    project.link,
    project.date
  );
  return getById(Number(result.lastInsertRowid));
}

function update(id, project) {
  const result = statements.update.run(
    project.title,
    project.description,
    project.tech_stack,
    project.link,
    project.date,
    id
  );
  return result.changes > 0 ? getById(id) : null;
}

function remove(id) {
  return statements.remove.run(id).changes > 0;
}

function listTech() {
  const tags = new Set();
  statements.all.all().forEach((row) => {
    row.tech_stack
      .split(",")
      .map((part) => part.trim().toLowerCase())
      .filter(Boolean)
      .forEach((tag) => tags.add(tag));
  });
  return [...tags].sort();
}

module.exports = { getAll, getById, create, update, remove, listTech };
