import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../styles/Tasks.css";

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [dueDate, setDueDate] = useState("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [editId, setEditId] = useState(null);
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const username = localStorage.getItem("username");
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    if (!token) { navigate("/login"); return; }
    fetchTasks();
  }, [page]);

  const fetchTasks = async () => {
    const res = await axios.get(`http://localhost:8080/api/tasks?page=${page}&size=5&sortBy=id`, { headers });
    setTasks(res.data.content);
    setTotalPages(res.data.totalPages);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const task = { title, description, priority, dueDate, completed: false };
    if (editId) {
      await axios.put(`http://localhost:8080/api/tasks/${editId}`, task, { headers });
      setEditId(null);
    } else {
      await axios.post("http://localhost:8080/api/tasks", task, { headers });
    }
    setTitle(""); setDescription(""); setPriority("MEDIUM"); setDueDate("");
    fetchTasks();
  };

  const handleDelete = async (id) => {
    await axios.delete(`http://localhost:8080/api/tasks/${id}`, { headers });
    fetchTasks();
  };

  const handleEdit = (task) => {
    setEditId(task.id);
    setTitle(task.title);
    setDescription(task.description);
    setPriority(task.priority);
    setDueDate(task.dueDate || "");
  };

  const handleToggle = async (task) => {
    await axios.put(`http://localhost:8080/api/tasks/${task.id}`,
      { ...task, completed: !task.completed }, { headers });
    fetchTasks();
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const priorityColor = (p) => p === "HIGH" ? "#ef4444" : p === "MEDIUM" ? "#f59e0b" : "#22c55e";

  return (
    <div className="tasks-container">
      <div className="tasks-header">
        <h2>Todo App</h2>
        <div className="user-info">
          <span>User: {username}</span>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </div>

      <form className="task-form" onSubmit={handleSubmit}>
        <input placeholder="Task title" value={title} onChange={e => setTitle(e.target.value)} required />
        <input placeholder="Description" value={description} onChange={e => setDescription(e.target.value)} />
        <select value={priority} onChange={e => setPriority(e.target.value)}>
          <option value="LOW">Low Priority</option>
          <option value="MEDIUM">Medium Priority</option>
          <option value="HIGH">High Priority</option>
        </select>
        <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
        <button type="submit">{editId ? "Update Task" : "Add Task"}</button>
        {editId && <button type="button" onClick={() => { setEditId(null); setTitle(""); setDescription(""); }}>Cancel</button>}
      </form>

      <div className="task-list">
        {tasks.length === 0 && <p className="no-tasks">No tasks yet! Add one above.</p>}
        {tasks.map(task => (
          <div key={task.id} className={`task-card ${task.completed ? "completed" : ""}`}>
            <div className="task-top">
              <input type="checkbox" checked={task.completed} onChange={() => handleToggle(task)} />
              <span className="task-title">{task.title}</span>
              <span className="priority-badge" style={{ background: priorityColor(task.priority) }}>
                {task.priority}
              </span>
            </div>
            {task.description && <p className="task-desc">{task.description}</p>}
            {task.dueDate && <p className="task-due">Due: {task.dueDate}</p>}
            <div className="task-actions">
              <button className="edit-btn" onClick={() => handleEdit(task)}>Edit</button>
              <button className="delete-btn" onClick={() => handleDelete(task.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>

      <div className="pagination">
        <button disabled={page === 0} onClick={() => setPage(p => p - 1)}>Prev</button>
        <span>Page {page + 1} of {totalPages}</span>
        <button disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>Next</button>
      </div>
    </div>
  );
}

export default Tasks;
