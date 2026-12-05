import { useState, useEffect, useCallback } from 'react'

interface TodoItem {
  id: string
  text: string
  done: boolean
}

const STORAGE_KEY = 'sundun-admin-todos'

function loadTodos(): TodoItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is TodoItem =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as TodoItem).id === 'string' &&
        typeof (item as TodoItem).text === 'string' &&
        typeof (item as TodoItem).done === 'boolean',
    )
  } catch {
    return []
  }
}

function saveTodos(todos: TodoItem[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
}

export function TodoSection() {
  const [todos, setTodos] = useState<TodoItem[]>(loadTodos)
  const [todoInput, setTodoInput] = useState('')
  const [editingTodo, setEditingTodo] = useState<string | null>(null)
  const [editingTodoText, setEditingTodoText] = useState('')

  // Persist to localStorage whenever todos change
  useEffect(() => {
    saveTodos(todos)
  }, [todos])

  const addTodo = useCallback(() => {
    const text = todoInput.trim()
    if (!text) return
    setTodos((prev) => [...prev, { id: crypto.randomUUID(), text, done: false }])
    setTodoInput('')
  }, [todoInput])

  function deleteTodo(id: string) {
    setTodos((prev) => prev.filter((t) => t.id !== id))
  }

  function toggleTodo(id: string) {
    setTodos((prev) => prev.map((t) => t.id === id ? { ...t, done: !t.done } : t))
  }

  function startEditTodo(todo: TodoItem) {
    setEditingTodo(todo.id)
    setEditingTodoText(todo.text)
  }

  function saveEditTodo(id: string) {
    const text = editingTodoText.trim()
    if (text) setTodos((prev) => prev.map((t) => t.id === id ? { ...t, text } : t))
    setEditingTodo(null)
  }

  const doneTodos = todos.filter((t) => t.done).length

  return (
    <section className="rounded-2xl border border-stone-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-stone-800">
          My Tasks
          <span className="ml-2 rounded-full bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-500">
            {doneTodos}/{todos.length}
          </span>
        </h3>
      </div>

      {/* Add input */}
      <div className="mb-4 flex gap-2">
        <input
          type="text"
          value={todoInput}
          onChange={(e) => setTodoInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') addTodo() }}
          placeholder="Add a task\u2026"
          className="flex-1 rounded-xl border border-stone-300 px-3 py-2 text-sm text-stone-800 placeholder-stone-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
        />
        <button
          type="button"
          onClick={addTodo}
          className="rounded-xl bg-amber-600 px-3 py-2 text-white hover:bg-amber-700 transition-colors"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
        </button>
      </div>

      {/* Todo items */}
      <ul className="space-y-2">
        {todos.length === 0 && (
          <li className="py-4 text-center text-sm italic text-stone-400">No tasks yet.</li>
        )}
        {todos.map((todo) => (
          <li key={todo.id} className="flex items-center gap-3 rounded-xl border border-stone-100 bg-stone-50 px-3 py-2.5">
            <button
              type="button"
              onClick={() => toggleTodo(todo.id)}
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                todo.done ? 'border-amber-500 bg-amber-500' : 'border-stone-300 bg-white hover:border-amber-400'
              }`}
            >
              {todo.done && (
                <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                </svg>
              )}
            </button>

            {editingTodo === todo.id ? (
              <input
                autoFocus
                type="text"
                value={editingTodoText}
                onChange={(e) => setEditingTodoText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') saveEditTodo(todo.id)
                  if (e.key === 'Escape') setEditingTodo(null)
                }}
                onBlur={() => saveEditTodo(todo.id)}
                className="flex-1 rounded-lg border border-amber-300 bg-white px-2 py-0.5 text-sm text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-200"
              />
            ) : (
              <span className={`flex-1 text-sm ${todo.done ? 'text-stone-400 line-through' : 'text-stone-700'}`}>
                {todo.text}
              </span>
            )}

            {editingTodo !== todo.id && (
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => startEditTodo(todo)}
                  className="rounded-lg p-1 text-stone-400 hover:bg-stone-200 hover:text-stone-600 transition-colors"
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Z" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => deleteTodo(todo.id)}
                  className="rounded-lg p-1 text-stone-400 hover:bg-red-50 hover:text-red-500 transition-colors"
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                  </svg>
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
