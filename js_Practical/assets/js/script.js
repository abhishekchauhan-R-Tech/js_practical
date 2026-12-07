
const form = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const taskCount = document.getElementById("taskCount");
const taskStatus = document.getElementById("taskStatus");
const storageKey = "task-manager-tasks";

let tasks = [];

try {
    const savedTasks = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (Array.isArray(savedTasks)) {
        tasks = savedTasks.filter((task) =>
            task &&
            typeof task.id === "string" &&
            typeof task.title === "string" &&
            typeof task.description === "string" &&
            typeof task.date === "string" &&
            ["low", "medium", "high"].includes(task.priority)
        );
    }
} catch (error) {
    console.error("Could not load saved tasks.", error);
    taskStatus.textContent = "Saved tasks could not be loaded.";
}

function saveTasks() {
    try {
        localStorage.setItem(storageKey, JSON.stringify(tasks));
    } catch (error) {
        console.error("Could not save tasks.", error);
        taskStatus.textContent = "Your changes could not be saved in this browser.";
    }
}

function formatDueDate(date) {
    if (!date) return "No due date";

    const [year, month, day] = date.split("-").map(Number);
    return new Date(year, month - 1, day).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric"
    });
}

function renderTasks() {
    taskList.replaceChildren();
    emptyState.hidden = tasks.length > 0;
    taskCount.textContent = tasks.length;

    tasks.forEach((task) => {
        const item = document.createElement("li");
        item.className = "task-item";

        const details = document.createElement("div");
        details.className = "task-details";

        const title = document.createElement("h3");
        title.className = "task-title";
        title.textContent = task.title;
        details.append(title);

        if (task.description) {
            const description = document.createElement("p");
            description.className = "task-description";
            description.textContent = task.description;
            details.append(description);
        }

        const metadata = document.createElement("div");
        metadata.className = "task-metadata";

        const dueDate = document.createElement("span");
        dueDate.className = "due-date";
        dueDate.textContent = `Due ${formatDueDate(task.date)}`;

        const priority = document.createElement("span");
        priority.className = `priority priority-${task.priority}`;
        priority.textContent = `${task.priority} priority`;
        metadata.append(dueDate, priority);
        details.append(metadata);

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-button";
        deleteButton.type = "button";
        deleteButton.setAttribute("aria-label", `Delete ${task.title}`);
        deleteButton.textContent = "×";
        deleteButton.addEventListener("click", () => {
            tasks = tasks.filter((savedTask) => savedTask.id !== task.id);
            saveTasks();
            renderTasks();
            taskStatus.textContent = `${task.title} deleted.`;
        });

        item.append(details, deleteButton);
        taskList.append(item);
    });
}

form.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const title = String(formData.get("title") || "").trim();

    if (!title) {
        form.elements.title.focus();
        return;
    }

    const task = {
        id: window.crypto && typeof window.crypto.randomUUID === "function"
            ? window.crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        title,
        description: String(formData.get("description") || "").trim(),
        date: String(formData.get("date") || ""),
        priority: String(formData.get("priority") || "medium")
    };

    tasks.unshift(task);
    saveTasks();
    renderTasks();
    form.reset();
    form.elements.title.focus();
    taskStatus.textContent = `${task.title} added.`;
});

renderTasks();