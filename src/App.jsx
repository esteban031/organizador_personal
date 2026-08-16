import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [titulo, setTitulo] = useState('');
  const [fechaEntrega, setFechaEntrega] = useState('');
  const [tiempoEstimado, setTiempoEstimado] = useState('');

  // 1. Cargar tareas iniciales desde localStorage si existen
  const [tareas, setTareas] = useState(() => {
    const tareasGuardadas = localStorage.getItem('mis_tareas');
    return tareasGuardadas ? JSON.parse(tareasGuardadas) : [];
  });

  // Estados para el Temporizador
  const [tareaActiva, setTareaActiva] = useState(null);
  const [segundosRestantes, setSegundosRestantes] = useState(0);
  const [enEjecucion, setEnEjecucion] = useState(false);

  // 2. Guardar en localStorage cada vez que cambia el arreglo 'tareas'
  useEffect(() => {
    localStorage.setItem('mis_tareas', JSON.stringify(tareas));
  }, [tareas]);

  // Hook del temporizador
  useEffect(() => {
    let intervalo = null;

    if (enEjecucion && segundosRestantes > 0) {
      intervalo = setInterval(() => {
        setSegundosRestantes((prev) => prev - 1);
      }, 1000);
    } else if (segundosRestantes === 0 && enEjecucion) {
      setEnEjecucion(false);
      alert(`¡Tiempo completado para la tarea: "${tareaActiva?.titulo}"!`);
    }

    return () => clearInterval(intervalo);
  }, [enEjecucion, segundosRestantes, tareaActiva]);

  const iniciarEnfoque = (tarea) => {
    setTareaActiva(tarea);
    setSegundosRestantes(tarea.tiempoEstimado * 60);
    setEnEjecucion(true);
  };

  const formatearTiempo = (segundos) => {
    const mins = Math.floor(segundos / 60);
    const segs = segundos % 60;
    return `${mins.toString().padStart(2, '0')}:${segs.toString().padStart(2, '0')}`;
  };

  const manejarEnvio = (e) => {
    e.preventDefault();

    if (!titulo || !fechaEntrega || !tiempoEstimado) {
      alert('Por favor completa todos los campos');
      return;
    }

    const nuevaTarea = {
      id: Date.now(),
      titulo: titulo,
      fechaEntrega: fechaEntrega,
      tiempoEstimado: Number(tiempoEstimado),
      completada: false
    };

    const listaActualizada = [...tareas, nuevaTarea].sort(
      (a, b) => new Date(a.fechaEntrega) - new Date(b.fechaEntrega)
    );

    setTareas(listaActualizada);
    setTitulo('');
    setFechaEntrega('');
    setTiempoEstimado('');
  };

  // 3. Función para eliminar una tarea de la lista
  const eliminarTarea = (id) => {
    const tareasFiltradas = tareas.filter((tarea) => tarea.id !== id);
    setTareas(tareasFiltradas);

    // Si borramos la tarea que estaba activa en el temporizador, lo detenemos
    if (tareaActiva && tareaActiva.id === id) {
      setTareaActiva(null);
      setEnEjecucion(false);
    }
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

        {/* Columna Derecha: Temporizador y Lista de Tareas */}
        <section className="panel">
          <h2>Mis Pendientes ({tareas.length})</h2>

          {/* Temporizador */}
          {tareaActiva && (
            <div className="bloque-temporizador">
              <span className="etiqueta-enfoque">ENFOQUE EN CURSO</span>
              <h3>{tareaActiva.titulo}</h3>
              <div className="reloj-digital">{formatearTiempo(segundosRestantes)}</div>

              <div className="controles-temporizador">
                <button
                  className="boton-control"
                  onClick={() => setEnEjecucion(!enEjecucion)}
                >
                  {enEjecucion ? 'PAUSAR' : 'REANUDAR'}
                </button>
                <button
                  className="boton-control boton-detener"
                  onClick={() => {
                    setEnEjecucion(false);
                    setTareaActiva(null);
                  }}
                >
                  DETENER
                </button>
              </div>
            </div>
          )}

          {/* Lista de Tareas */}
          {tareas.length === 0 ? (
            <p style={{ color: 'var(--texto-secundario)' }}>
              No tienes tareas pendientes. ¡Añade una desde el formulario!
            </p>
          ) : (
            <ul className="lista-tareas">
              {tareas.map((tarea) => (
                <li key={tarea.id} className="tarjeta-tarea">
                  <div className="info-tarea">
                    <h3>{tarea.titulo}</h3>
                    <p>
                      Fecha de entrega:{' '}
                      <span className="resaltado-verde">{tarea.fechaEntrega}</span>
                    </p>
                    <p>Tiempo estimado: {tarea.tiempoEstimado} min</p>
                  </div>

                  <div className="acciones-tarea">
                    <button
                      className="boton-empezar"
                      onClick={() => iniciarEnfoque(tarea)}
                    >
                      EMPEZAR ▶
                    </button>
                    <button
                      className="boton-eliminar"
                      onClick={() => eliminarTarea(tarea.id)}
                      title="Eliminar tarea"
                    >
                      ✕
                    </button>
                  </div>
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