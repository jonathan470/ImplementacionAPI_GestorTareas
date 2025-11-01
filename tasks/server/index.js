import express from "express";
import cors from "cors";

const app = express();

// Puerto del servidor
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors()); // Habilitar CORS para permitir peticiones desde Vue
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Hello World desde Express - API de Tareas");
});

// Base de datos en memoria
let tasks = [];
let nextId = 1;

// POST: Crear nueva tarea
app.post("/tasks", (req, res) => {
  const { title, description, status } = req.body;
  
  if (!title) {
    return res.status(400).json({ message: "Title is required" });
  }
  
  const newTask = {
    id: nextId++,
    title,
    description: description || "",
    status: status || "todo", // Estados: todo, doing, done
  };
  
  tasks.push(newTask);
  res.status(201).json(newTask);
});

// GET: Obtener todas las tareas
app.get("/tasks", (req, res) => {
  res.json(tasks);
});

// GET: Obtener una tarea por ID
app.get("/tasks/:id", (req, res) => {
  const task = tasks.find((t) => t.id == req.params.id);
  
  if (!task) {
    return res.status(404).json({ message: "Task not found" });
  }
  
  res.json(task);
});

// PUT: Actualizar una tarea completa
app.put("/tasks/:id", (req, res) => {
  const task = tasks.find((t) => t.id == req.params.id);
  
  if (!task) {
    return res.status(404).json({ message: "Task not found" });
  }
  
  const { title, description, status } = req.body;
  
  task.title = title || task.title;
  task.description = description !== undefined ? description : task.description;
  task.status = status || task.status;
  
  res.json(task);
});

// PATCH: Cambiar solo el estado de la tarea (opcional)
app.patch("/tasks/:id/status", (req, res) => {
  const task = tasks.find((t) => t.id == req.params.id);
  
  if (!task) {
    return res.status(404).json({ message: "Task not found" });
  }
  
  const { status } = req.body;
  
  // Validar que el estado sea válido
  if (!["todo", "doing", "done"].includes(status)) {
    return res.status(400).json({ message: "Invalid status. Use: todo, doing, or done" });
  }
  
  task.status = status;
  res.json(task);
});

// DELETE: Eliminar una tarea
app.delete("/tasks/:id", (req, res) => {
  const taskIndex = tasks.findIndex((t) => t.id == req.params.id);
  
  if (taskIndex === -1) {
    return res.status(404).json({ message: "Task not found" });
  }
  
  tasks = tasks.filter((t) => t.id != req.params.id);
  res.json({ message: "Task deleted successfully" });
});

// GET: Resumen de tareas por estado (endpoint adicional útil)
app.get("/tasks/summary", (req, res) => {
  const summary = {
    todo: tasks.filter((t) => t.status === "todo").length,
    doing: tasks.filter((t) => t.status === "doing").length,
    done: tasks.filter((t) => t.status === "done").length,
    total: tasks.length,
  };
  
  res.json(summary);
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor activo en http://localhost:${PORT}`);
  console.log(`📋 API de tareas lista para usar`);
});