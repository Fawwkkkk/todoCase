const todoForm = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const todoList = document.getElementById("todoList");
const todoCount = document.getElementById("todoCount");
const todoControls = document.getElementById("todoControls");
const filterButtons = document.querySelectorAll(".filter-btn");
const clearCompletedButton = document.getElementById("clearCompleted");
const toggleAllButton = document.getElementById("toggleAll");

let currentFilter = "all";

todoForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const text = todoInput.value.trim();
    if (!text) return;

    addTodo(text);
    todoInput.value = "";
    refreshTodoState();
});

filterButtons.forEach((button) => {
    button.addEventListener("click", function () {
        filterButtons.forEach((btn) => btn.classList.remove("active"));
        button.classList.add("active");

        currentFilter = button.dataset.filter;
        applyFilter();
    });
});

clearCompletedButton.addEventListener("click", function () {
    getCompletedTodos().forEach((todo) => todo.remove());
    refreshTodoState();
});

toggleAllButton.addEventListener("click", function () {
    const todos = getTodos();
    if (!todos.length) return;

    const shouldCompleteAll = todos.some((todo) => !todo.classList.contains("completed"));

    todos.forEach((todo) => {
        setTodoCompleted(todo, shouldCompleteAll);
    });

    refreshTodoState();
});

function addTodo(text) {
    const li = document.createElement("li");
    li.className = "todo__item";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";

    const span = document.createElement("span");
    span.className = "todo__text";
    span.textContent = text;

    const deleteButton = document.createElement("button");
    deleteButton.className = "todo__delete";
    deleteButton.type = "button";
    deleteButton.textContent = "×";

    checkbox.addEventListener("change", function () {
        setTodoCompleted(li, checkbox.checked);
        refreshTodoState();
    });

    deleteButton.addEventListener("click", function () {
        li.remove();
        refreshTodoState();
    });

    span.addEventListener("dblclick", function () {
        startEditing(li, span);
    });

    li.append(checkbox, span, deleteButton);
    todoList.append(li);
}

function startEditing(todoItem, textElement) {
    if (todoItem.classList.contains("editing")) return;

    const initialText = textElement.textContent;
    const editInput = document.createElement("input");
    editInput.type = "text";
    editInput.className = "todo__edit-input";
    editInput.value = initialText;

    todoItem.classList.add("editing");
    textElement.replaceWith(editInput);
    editInput.focus();
    editInput.select();

    function finishEditing(saveChanges) {
        const nextText = editInput.value.trim();
        const replacementText = saveChanges && nextText ? nextText : initialText;

        textElement.textContent = replacementText;
        editInput.replaceWith(textElement);
        todoItem.classList.remove("editing");
        applyFilter();
    }

    editInput.addEventListener("blur", function () {
        finishEditing(true);
    });

    editInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            finishEditing(true);
        }

        if (event.key === "Escape") {
            finishEditing(false);
        }
    });
}

function getTodos() {
    return Array.from(document.querySelectorAll(".todo__item"));
}

function getCompletedTodos() {
    return document.querySelectorAll(".todo__item.completed");
}

function setTodoCompleted(todo, completed) {
    const checkbox = todo.querySelector('input[type="checkbox"]');
    checkbox.checked = completed;
    todo.classList.toggle("completed", completed);
}

function refreshTodoState() {
    updateCount();
    applyFilter();
}

function updateCount() {
    const allTodos = getTodos();
    const activeTodos = document.querySelectorAll(".todo__item:not(.completed)");
    const completedTodos = getCompletedTodos();
    const allCompleted = allTodos.length > 0 && completedTodos.length === allTodos.length;

    const count = activeTodos.length;
    todoCount.textContent = `${count} item${count !== 1 ? "s" : ""} left`;

    todoControls.style.display = allTodos.length ? "flex" : "none";
    clearCompletedButton.style.visibility = completedTodos.length ? "visible" : "hidden";
    toggleAllButton.style.visibility = allTodos.length ? "visible" : "hidden";
    toggleAllButton.classList.toggle("active", allCompleted);
}

function applyFilter() {
    const todos = getTodos();

    todos.forEach((todo) => {
        const isCompleted = todo.classList.contains("completed");

        if (currentFilter === "all") {
            todo.style.display = "flex";
        } else if (currentFilter === "active") {
            todo.style.display = isCompleted ? "none" : "flex";
        } else if (currentFilter === "completed") {
            todo.style.display = isCompleted ? "flex" : "none";
        }
    });
}

updateCount();
