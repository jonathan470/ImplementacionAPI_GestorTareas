<template>
  <div>
    <div class="container">
      <h1>Gestor de tareas</h1>
      <!-- input con el uso de v-model para agregar tareas -->
      <input
        v-model="newTask"
        placeholder="Escribe tu tarea"
        @keyup.enter="addTask"
      />
      <button @click="addTask">agregar</button>
      <hr />
    </div>
    <!-- Panel de tareas -->
    <div v-if="tasks.length > 0" class="task-panel">
      <!-- columna to-do -->
      <div class="columna">
        <h2>To do</h2>
        <ul>
          <li
            v-for="task in tasks.filter((t) => t.status === 'todo')"
            :key="task.id"
            class="task-card todo"
          >
            {{ task.title }}
            <button @click="moveTask(task, 'doing')" class="button-move">➝</button>
          </li>
        </ul>
      </div>
      <!-- columna doing -->
      <div class="columna">
        <h2>Doing</h2>
        <ul>
          <li
            v-for="task in tasks.filter((t) => t.status === 'doing')"
            :key="task.id"
            class="task-card doing"
          >
            {{ task.title }}
            <button @click="moveTask(task, 'done')" class="button-move">➝</button>
          </li>
        </ul>
      </div>
      <!-- columna done -->
      <div class="columna">
        <h2>Done</h2>
        <ul>
          <li
            v-for="task in tasks.filter((t) => t.status === 'done')"
            :key="task.id"
            class="task-card done"
          >
            {{ task.title }}
            <button @click="deleteTask(task.id)" class="button-delete">🗑️</button>
          </li>
        </ul>
      </div>
    </div>
    <!-- Si no hay tareas -->
    <div v-else>
      <p>No hay tareas</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";

// URL de tu API backend
const API_URL = "http://localhost:3000";

// Variables reactivas
const newTask = ref("");
const tasks = ref([]);

// Cargar tareas cuando el componente se monta
onMounted(async () => {
  await fetchTasks();
});

// GET: Obtener todas las tareas
const fetchTasks = async () => {
  try {
    const response = await fetch(`${API_URL}/tasks`);
    if (response.ok) {
      tasks.value = await response.json();
    } else {
      console.error("Error al obtener tareas");
    }
  } catch (error) {
    console.error("Error de conexión:", error);
  }
};

// POST: Agregar nueva tarea
const addTask = async () => {
  const title = newTask.value.trim();
  if (title !== "") {
    try {
      const response = await fetch(`${API_URL}/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title,
          description: "",
          status: "todo"
        }),
      });

      if (response.ok) {
        const createdTask = await response.json();
        tasks.value.push(createdTask);
        newTask.value = ""; // Limpiar campo
      } else {
        console.error("Error al crear tarea");
      }
    } catch (error) {
      console.error("Error de conexión:", error);
    }
  }
};

// PUT: Mover tarea a siguiente estado
const moveTask = async (task, newStatus) => {
  try {
    const response = await fetch(`${API_URL}/tasks/${task.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: task.title,
        description: task.description,
        status: newStatus,
      }),
    });

    if (response.ok) {
      const updatedTask = await response.json();
      // Actualizar la tarea en el array local
      const index = tasks.value.findIndex((t) => t.id === task.id);
      if (index !== -1) {
        tasks.value[index] = updatedTask;
      }
    } else {
      console.error("Error al actualizar tarea");
    }
  } catch (error) {
    console.error("Error de conexión:", error);
  }
};

// DELETE: Eliminar tarea
const deleteTask = async (taskId) => {
  try {
    const response = await fetch(`${API_URL}/tasks/${taskId}`, {
      method: "DELETE",
    });

    if (response.ok) {
      // Eliminar del array local
      tasks.value = tasks.value.filter((t) => t.id !== taskId);
    } else {
      console.error("Error al eliminar tarea");
    }
  } catch (error) {
    console.error("Error de conexión:", error);
  }
};
</script>

<style>
.container {
  max-width: 500px;
  margin: 40px auto;
  font-family: sans-serif;
}

input {
  padding: 8px;
  width: 70%;
}

button {
  margin-left: 10px;
  padding: 8px 12px;
  cursor: pointer;
}

.task-panel {
  display: flex;
  justify-content: space-between;
  gap: 20px;
  margin: 0 20px;
}

.columna {
  flex: 1;
}

ul {
  list-style: none;
  padding: 0;
}

.task-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-radius: 8px;
  color: white;
  padding: 10px;
  margin-bottom: 10px;
  font-weight: 500;
}

.todo {
  background-color: #3498db;
}

.doing {
  background-color: #2ecc71;
}

.done {
  background-color: #e74c3c;
}

.button-move,
.button-delete {
  background: none;
  border: none;
  color: white;
  font-size: 20px;
  cursor: pointer;
  transition: transform 0.2s ease;
  padding: 0;
  margin: 0;
}

.button-move:hover,
.button-delete:hover {
  transform: scale(1.2);
}
</style>