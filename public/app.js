const projectsElement = document.getElementById("projects");
const tagsElement = document.getElementById("tags");
const searchInput = document.getElementById("search");
const viewToggle = document.getElementById("view-toggle");
const addButton = document.getElementById("add-project");
const statusText = document.getElementById("status");

const dialog = document.getElementById("project-dialog");
const form = document.getElementById("project-form");
const dialogTitle = document.getElementById("dialog-title");
const fields = {
  title: document.getElementById("title"),
  description: document.getElementById("description"),
  tech_stack: document.getElementById("tech_stack"),
  link: document.getElementById("link"),
  date: document.getElementById("date"),
};

const state = { q: "", tech: "", view: "grid", editingId: null };

async function request(url, options) {
  const response = await fetch(url, options);
  if (response.status === 204) return null;
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || `Ошибка ${response.status}`);
  return data;
}

function renderTags(tags) {
  if (!tagsElement) return;
  tagsElement.innerHTML = "";

  const all = document.createElement("button");
  all.type = "button";
  all.className = `tag-button${state.tech === "" ? " active" : ""}`;
  all.textContent = "Все";
  all.addEventListener("click", () => {
    state.tech = "";
    loadProjects();
    loadTags();
  });
  tagsElement.appendChild(all);

  tags.forEach((tag) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `tag-button${state.tech === tag ? " active" : ""}`;
    button.textContent = tag;
    button.addEventListener("click", () => {
      state.tech = state.tech === tag ? "" : tag;
      loadProjects();
      loadTags();
    });
    tagsElement.appendChild(button);
  });
}

function renderProjects(projects) {
  if (!projectsElement) return;
  projectsElement.innerHTML = "";
  projectsElement.className = `projects ${state.view}`;

  if (projects.length === 0) {
    statusText.textContent = "Проектов не найдено";
    return;
  }

  projects.forEach((project) => {
    const card = document.createElement("article");
    card.className = "project-card";

    const title = document.createElement("h3");
    title.textContent = project.title;

    const date = document.createElement("time");
    date.dateTime = project.date;
    date.textContent = project.date;

    const description = document.createElement("p");
    description.textContent = project.description;

    const stack = document.createElement("p");
    stack.className = "stack";
    project.tech_stack
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean)
      .forEach((part) => {
        const tag = document.createElement("span");
        tag.className = "badge";
        tag.textContent = part;
        stack.appendChild(tag);
      });

    const link = document.createElement("a");
    link.href = project.link || "#";
    link.textContent = project.link ? "Открыть" : "Без ссылки";
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    const actions = document.createElement("div");
    actions.className = "project-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "btn btn-secondary";
    editButton.textContent = "Изменить";
    editButton.addEventListener("click", () => openDialog(project));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "btn";
    deleteButton.textContent = "Удалить";
    deleteButton.addEventListener("click", async () => {
      if (!confirm(`Удалить проект «${project.title}»?`)) return;
      try {
        await request(`/api/projects/${project.id}`, { method: "DELETE" });
        loadProjects();
        loadTags();
      } catch (error) {
        statusText.textContent = error.message;
      }
    });

    actions.append(editButton, deleteButton);
    card.append(title, date, description, stack, link, actions);
    projectsElement.appendChild(card);
  });

  statusText.textContent = `Проектов: ${projects.length}`;
}

async function loadProjects() {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.tech) params.set("tech", state.tech);

  try {
    const projects = await request(`/api/projects?${params.toString()}`);
    renderProjects(projects);
  } catch (error) {
    statusText.textContent = error.message;
  }
}

async function loadTags() {
  try {
    renderTags(await request("/api/tech"));
  } catch (error) {
    console.log(error);
  }
}

function openDialog(project) {
  if (!dialog) return;
  state.editingId = project ? project.id : null;
  dialogTitle.textContent = project ? "Редактирование проекта" : "Новый проект";
  fields.title.value = project ? project.title : "";
  fields.description.value = project ? project.description : "";
  fields.tech_stack.value = project ? project.tech_stack : "";
  fields.link.value = project ? project.link : "";
  fields.date.value = project ? project.date : new Date().toISOString().slice(0, 10);
  dialog.showModal();
}

if (addButton) addButton.addEventListener("click", () => openDialog(null));
if (document.getElementById("cancel")) {
  document.getElementById("cancel").addEventListener("click", () => dialog.close());
}

if (form) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const payload = {
      title: fields.title.value.trim(),
      description: fields.description.value.trim(),
      tech_stack: fields.tech_stack.value.trim(),
      link: fields.link.value.trim(),
      date: fields.date.value,
    };

    try {
      if (state.editingId) {
        await request(`/api/projects/${state.editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        await request("/api/projects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }
      dialog.close();
      loadProjects();
      loadTags();
    } catch (error) {
      statusText.textContent = error.message;
    }
  });
}

if (searchInput) {
  searchInput.addEventListener("input", () => {
    state.q = searchInput.value.trim();
    loadProjects();
  });
}

if (viewToggle) {
  viewToggle.addEventListener("click", () => {
    state.view = state.view === "grid" ? "list" : "grid";
    viewToggle.textContent = state.view === "grid" ? "Вид: список" : "Вид: сетка";
    viewToggle.setAttribute("aria-pressed", String(state.view === "list"));
    loadProjects();
  });
}

loadTags();
loadProjects();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/service-worker.js").catch((error) => {
      console.log("Service worker не зарегистрирован:", error);
    });
  });
}
