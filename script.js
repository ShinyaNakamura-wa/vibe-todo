// ========================
// DOMの要素を取得
// ========================
const todoForm = document.getElementById('todoForm');
const todoInput = document.getElementById('todoInput');
const todoList = document.getElementById('todoList');
const emptyMessage = document.getElementById('emptyMessage');

// ========================
// ローカルストレージキー
// ========================
const STORAGE_KEY = 'todo-app-data';

// ========================
// Todoデータ管理
// ========================
let todos = [];

// ========================
// 初期化処理
// ========================
function init() {
    // ローカルストレージからデータを読み込む
    loadTodosFromStorage();
    
    // 画面にTodoを描画
    renderTodos();
    
    // イベントリスナーを設定
    setupEventListeners();
}

// ========================
// イベントリスナーの設定
// ========================
function setupEventListeners() {
    todoForm.addEventListener('submit', handleAddTodo);
}

// ========================
// Todoを追加する
// ========================
function handleAddTodo(e) {
    e.preventDefault();
    
    const inputValue = todoInput.value.trim();
    
    // 入力値が空の場合は処理を中止
    if (inputValue === '') {
        return;
    }
    
    // 新しいTodoオブジェクトを作成
    const newTodo = {
        id: Date.now(), // ユニークなIDを生成
        text: inputValue,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    // Todoを配列に追加
    todos.push(newTodo);
    
    // ローカルストレージに保存
    saveTodosToStorage();
    
    // 画面を更新
    renderTodos();
    
    // 入力フィールドをクリア
    todoInput.value = '';
    todoInput.focus();
}

// ========================
// Todoを削除する
// ========================
function deleteTodo(id) {
    // IDで該当するTodoを削除
    todos = todos.filter(todo => todo.id !== id);
    
    // ローカルストレージに保存
    saveTodosToStorage();
    
    // 画面を更新
    renderTodos();
}

// ========================
// Todoの完了状態をトグル
// ========================
function toggleTodo(id) {
    // IDで該当するTodoを見つけて完了状態を切り替え
    const todo = todos.find(todo => todo.id === id);
    
    if (todo) {
        todo.completed = !todo.completed;
        
        // ローカルストレージに保存
        saveTodosToStorage();
        
        // 画面を更新
        renderTodos();
    }
}

// ========================
// 画面にTodoを描画
// ========================
function renderTodos() {
    // リストをクリア
    todoList.innerHTML = '';
    
    // Todoを描画
    todos.forEach(todo => {
        const li = createTodoElement(todo);
        todoList.appendChild(li);
    });
    
    // 空メッセージの表示/非表示を更新
    updateEmptyMessage();
}

// ========================
// TodoのDOM要素を作成
// ========================
function createTodoElement(todo) {
    const li = document.createElement('li');
    li.className = 'todo-item';
    if (todo.completed) {
        li.classList.add('completed');
    }
    
    // チェックボックス
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'todo-checkbox';
    checkbox.checked = todo.completed;
    checkbox.addEventListener('change', () => toggleTodo(todo.id));
    
    // テキストラベル
    const label = document.createElement('label');
    label.className = 'todo-text';
    label.textContent = todo.text;
    label.addEventListener('click', () => toggleTodo(todo.id));
    
    // 削除ボタン
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = '削除';
    deleteBtn.addEventListener('click', () => deleteTodo(todo.id));
    
    // 要素をリストアイテムに追加
    li.appendChild(checkbox);
    li.appendChild(label);
    li.appendChild(deleteBtn);
    
    return li;
}

// ========================
// 空メッセージの表示/非表示
// ========================
function updateEmptyMessage() {
    if (todos.length === 0) {
        emptyMessage.classList.remove('hidden');
    } else {
        emptyMessage.classList.add('hidden');
    }
}

// ========================
// ローカルストレージ操作
// ========================

// ローカルストレージにTodoを保存
function saveTodosToStorage() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch (error) {
        console.error('ローカルストレージへの保存に失敗しました:', error);
    }
}

// ローカルストレージからTodoを読み込む
function loadTodosFromStorage() {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        if (data) {
            todos = JSON.parse(data);
            // データが配列でない場合は空配列をセット
            if (!Array.isArray(todos)) {
                todos = [];
            }
        } else {
            todos = [];
        }
    } catch (error) {
        console.error('ローカルストレージからの読み込みに失敗しました:', error);
        todos = [];
    }
}

// ========================
// アプリケーション開始
// ========================
init();
