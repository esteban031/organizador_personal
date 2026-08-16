import React, { useState } from 'react';
import './App.css';

function App() {
  // 1. Estados para capturar lo que el usuario escribe en cada input
  const [titulo, setTitulo] = useState('');
  const [fechaEntrega, setFechaEntrega] = useState('');
  const [tiempoEstimado, setTiempoEstimado] = useState('');

  // 2. Estado para almacenar el listado completo de tareas
  const [tareas, setTareas] = useState([]);

  // 3. Función que se ejecuta al presionar "CREAR TAREA"
  const manejarEnvio = (e) => {
    e.preventDefault(); // Evita que la página se recargue

    // Validamos que los campos no estén vacíos
    if (!titulo || !fechaEntrega || !tiempoEstimado) {
      alert('Por favor completa todos los campos');
      return;
    }

    // Creamos el objeto de la nueva tarea
    const nuevaTarea = {
      id: Date.now(), // Identificador único basado en la hora actual
      titulo: titulo,
      fechaEntrega: fechaEntrega,
      tiempoEstimado: Number(tiempoEstimado),
      completada: false
    };

    // Agregamos la nueva tarea a la lista existente y ordenamos por fecha de entrega
    const listaActualizada = [...tareas, nuevaTarea].sort(
      (a, b) => new Date(a.fechaEntrega) - new Date(b.fechaEntrega)
    );

    setTareas(listaActualizada);

    // Limpiamos los campos del formulario
    setTitulo('');
    setFechaEntrega('');
    setTiempoEstimado('');
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>MI ORGANIZADOR DE TIEMPO</h1>
        <p>Gestiona tus pendientes y enfócate sin distracciones</p>
      </header>

      <main className="main-layout">
        {/* Columna Izquierda: Formulario */}
        <section className="panel">
          <h2>Añadir Nueva Tarea</h2>
          <form onSubmit={manejarEnvio} className="formulario-tarea">
            <div className="campo">
              <label>Título de la tarea</label>
              <input
                type="text"
                placeholder="Ej. Tarea U, Organizar documento..."
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
              />
            </div>

            <div className="campo">
              <label>Fecha de Entrega</label>
              <input
                type="date"
                value={fechaEntrega}
                onChange={(e) => setFechaEntrega(e.target.value)}
              />
            </div>

            <div className="campo">
              <label>Tiempo Estimado (minutos)</label>
              <input
                type="number"
                placeholder="Ej. 25, 45..."
                min="1"
                value={tiempoEstimado}
                onChange={(e) => setTiempoEstimado(e.target.value)}
              />
            </div>

            <button type="submit" className="boton-crear">
              CREAR TAREA
            </button>
          </form>
        </section>

        {/* Columna Derecha: Vista previa de tareas */}
        <section className="panel">
          <h2>Mis Pendientes ({tareas.length})</h2>
          {tareas.length === 0 ? (
            <p style={{ color: 'var(--texto-secundario)' }}>
              No tienes tareas pendientes. ¡Añade una desde el formulario!
            </p>
          ) : (
            <ul className="lista-tareas">
              {tareas.map((tarea) => (
                <li key={tarea.id} className="tarjeta-tarea">
                  <h3>{tarea.titulo}</h3>
                  <p>Fecha de entrega: <span className="resaltado-verde">{tarea.fechaEntrega}</span></p>
                  <p>Tiempo estimado: {tarea.tiempoEstimado} min</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;