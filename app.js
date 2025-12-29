class TodoApp {
    constructor() {
        this.todos = this.loadFromLocalStorage();
        this.currentFilter = 'all';
        this.editingId = null;

        this.todoInput = document.getElementById('todoInput');
        this.addBtn = document.getElementById('addBtn');
        this.todoList = document.getElementById('todoList');
        this.todoCount = document.getElementById('todoCount');
        this.filterBtns = document.querySelectorAll('.filter-btn');

        this.init();
    }

    init() {
        this.addBtn.addEventListener('click', () => this.addTodo());
        this.todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });

        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.setFilter(e.target.dataset.filter));
        });

        this.render();
    }

    addTodo() {
        const text = this.todoInput.value.trim();
        if (!text) return;

        const todo = {
            id: Date.now(),
            text: text,
            completed: false
        };

        this.todos.push(todo);
        this.todoInput.value = '';
        this.saveToLocalStorage();
        this.render();
    }

    deleteTodo(id) {
        this.todos = this.todos.filter(todo => todo.id !== id);
        this.saveToLocalStorage();
        this.render();
    }

    toggleComplete(id) {
        const todo = this.todos.find(todo => todo.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveToLocalStorage();
            this.render();
        }
    }

    startEdit(id) {
        this.editingId = id;
        this.render();

        const editInput = document.querySelector(`[data-id="${id}"] .todo-edit-input`);
        if (editInput) {
            editInput.focus();
            editInput.select();
        }
    }

    saveEdit(id) {
        const editInput = document.querySelector(`[data-id="${id}"] .todo-edit-input`);
        const newText = editInput.value.trim();

        if (!newText) {
            alert('タスク名を入力してください');
            return;
        }

        const todo = this.todos.find(todo => todo.id === id);
        if (todo) {
            todo.text = newText;
            this.editingId = null;
            this.saveToLocalStorage();
            this.render();
        }
    }

    cancelEdit() {
        this.editingId = null;
        this.render();
    }

    setFilter(filter) {
        this.currentFilter = filter;

        this.filterBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });

        this.render();
    }

    getFilteredTodos() {
        switch (this.currentFilter) {
            case 'active':
                return this.todos.filter(todo => !todo.completed);
            case 'completed':
                return this.todos.filter(todo => todo.completed);
            default:
                return this.todos;
        }
    }

    render() {
        const filteredTodos = this.getFilteredTodos();

        this.todoList.innerHTML = filteredTodos.map(todo => {
            const isEditing = this.editingId === todo.id;

            return `
                <li class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
                    <input
                        type="checkbox"
                        class="todo-checkbox"
                        ${todo.completed ? 'checked' : ''}
                        onchange="app.toggleComplete(${todo.id})"
                    >
                    <span class="todo-text ${isEditing ? 'editing' : ''}">${this.escapeHtml(todo.text)}</span>
                    <input
                        type="text"
                        class="todo-edit-input ${isEditing ? 'active' : ''}"
                        value="${this.escapeHtml(todo.text)}"
                        onkeypress="if(event.key === 'Enter') app.saveEdit(${todo.id})"
                        onkeydown="if(event.key === 'Escape') app.cancelEdit()"
                    >
                    <div class="btn-group">
                        <button
                            class="edit-btn ${isEditing ? 'hidden' : ''}"
                            onclick="app.startEdit(${todo.id})"
                        >編集</button>
                        <button
                            class="delete-btn ${isEditing ? 'hidden' : ''}"
                            onclick="app.deleteTodo(${todo.id})"
                        >削除</button>
                        <button
                            class="save-btn ${isEditing ? 'active' : ''}"
                            onclick="app.saveEdit(${todo.id})"
                        >保存</button>
                        <button
                            class="cancel-btn ${isEditing ? 'active' : ''}"
                            onclick="app.cancelEdit()"
                        >キャンセル</button>
                    </div>
                </li>
            `;
        }).join('');

        this.updateCount();
    }

    updateCount() {
        const count = this.todos.length;
        this.todoCount.textContent = `${count}個のタスク`;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    saveToLocalStorage() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }

    loadFromLocalStorage() {
        const stored = localStorage.getItem('todos');
        return stored ? JSON.parse(stored) : [];
    }
}

const app = new TodoApp();
