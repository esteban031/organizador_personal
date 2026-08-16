import React from 'react';
import './App.css';

function App() {
  return (
    <div className="app-container">
      <header className="header">
        <h1>MI ORGANIZADOR DE TIEMPO</h1>
        <p>Gestiona tus pendientes y enfócate sin distracciones</p>
      </header>

      <main className="main-layout">
        {/* Columna Izquierda: Formulario de Nueva Tarea */}
        <section className="panel">
          <h2>Añadir Nueva Tarea</h2>
          <p style={{ color: 'var(--texto-secundario)' }}>
            Aquí pondremos los campos de formulario.
          </p>
        </section>

        {/* Columna Derecha: Temporizador y Lista de Tareas */}
        <section className="panel">
          <h2>Mis Pendientes (Por Prioridad)</h2>
          <p style={{ color: 'var(--texto-secundario)' }}>
            Aquí irá el temporizador y la lista de tareas ordenadas.
          </p>
        </section>
      </main>
    </div>
  );
}

export default App;