import React, { useState, useEffect, useRef } from 'react';
import './App.css';

function App() {
  const [titulo, setTitulo] = useState('');
  const [fechaEntrega, setFechaEntrega] = useState('');
  const [tiempoEstimado, setTiempoEstimado] = useState('');

  const [tareas, setTareas] = useState(() => {
    const tareasGuardadas = localStorage.getItem('mis_tareas');
    return tareasGuardadas ? JSON.parse(tareasGuardadas) : [];
  });

  const [tareaActiva, setTareaActiva] = useState(null);
  const [segundosRestantes, setSegundosRestantes] = useState(0);
  const [enEjecucion, setEnEjecucion] = useState(false);

  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const [pipActivo, setPipActivo] = useState(false);

  useEffect(() => {
    localStorage.setItem('mis_tareas', JSON.stringify(tareas));
  }, [tareas]);

  const reproducirAlarma = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const audioCtx = new AudioContext();

      [0, 0.3, 0.6].forEach((delay) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, audioCtx.currentTime + delay);
        gain.gain.setValueAtTime(0.1, audioCtx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + delay + 0.25);

        osc.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start(audioCtx.currentTime + delay);
        osc.stop(audioCtx.currentTime + delay + 0.25);
      });
    } catch (e) {
      console.log('Audio no permitido automáticamente', e);
    }
  };

  // Renderizado en Canvas con cuenta regresiva en minutos y alta definición (HiDPI)
  const dibujarRelojCuentaRegresiva = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Escala interna Retina / High-DPI para cero textura borrosa
    const dpr = 2;
    const size = 130;
    canvas.width = size * dpr;
    canvas.height = size * dpr;

    ctx.scale(dpr, dpr);

    const centroX = size / 2;
    const centroY = size / 2;
    const radio = 46;

    // Fondo oscuro sólido
    ctx.fillStyle = '#2b2d30';
    ctx.fillRect(0, 0, size, size);

    // Dibujar las marcas del dial
    const totalMarcas = 20;
    for (let i = 0; i < totalMarcas; i++) {
      const angulo = (i * 2 * Math.PI) / totalMarcas - Math.PI / 2;
      const x1 = centroX + Math.cos(angulo) * (radio - 6);
      const y1 = centroY + Math.sin(angulo) * (radio - 6);
      const x2 = centroX + Math.cos(angulo) * radio;
      const y2 = centroY + Math.sin(angulo) * radio;

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = '#3a3d42';
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    if (tareaActiva) {
      const totalSegundosObjetivo = tareaActiva.tiempoEstimado * 60;
      
      // Progreso consumido para mover la aguja
      const progreso = 1 - segundosRestantes / totalSegundosObjetivo;
      const anguloAguja = progreso * 2 * Math.PI - Math.PI / 2;

      // Aguja en verde suculenta
      const ax1 = centroX + Math.cos(anguloAguja) * (radio - 8);
      const ay1 = centroY + Math.sin(anguloAguja) * (radio - 8);
      const ax2 = centroX + Math.cos(anguloAguja) * (radio + 3);
      const ay2 = centroY + Math.sin(anguloAguja) * (radio + 3);

      ctx.beginPath();
      ctx.moveTo(ax1, ay1);
      ctx.lineTo(ax2, ay2);
      ctx.strokeStyle = '#70b38f';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.stroke();

      // CUENTA REGRESIVA: Muestra los minutos restantes en orden descendente (ej. 15 min, 14 min...)
      const minutosRestantes = Math.ceil(segundosRestantes / 60);
      
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 15px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${minutosRestantes} min`, centroX, centroY);
    }
  };

  useEffect(() => {
    dibujarRelojCuentaRegresiva();
  }, [segundosRestantes, tareaActiva]);

  // Hook del temporizador (cuenta regresiva de segundos)
  useEffect(() => {
    let intervalo = null;

    if (enEjecucion && segundosRestantes > 0) {
      intervalo = setInterval(() => {
        setSegundosRestantes((prev) => prev - 1);
      }, 1000);
    } else if (segundosRestantes === 0 && enEjecucion) {
      setEnEjecucion(false);
      reproducirAlarma();
      alert(`¡Tiempo completado para la tarea: "${tareaActiva?.titulo}"!`);
    }

    return () => clearInterval(intervalo);
  }, [enEjecucion, segundosRestantes, tareaActiva]);

  // Activar Picture-in-Picture con controles del sistema
  const alternarVentanaFlotante = async () => {
    try {
      if (!document.pictureInPictureElement) {
        const stream = canvasRef.current.captureStream(30);
        videoRef.current.srcObject = stream;

        if ('mediaSession' in navigator) {
          navigator.mediaSession.setActionHandler('pause', () => setEnEjecucion(false));
          navigator.mediaSession.setActionHandler('play', () => setEnEjecucion(true));
          navigator.mediaSession.setActionHandler('stop', () => {
            setEnEjecucion(false);
            setTareaActiva(null);
            setSegundosRestantes(0);
            if (document.pictureInPictureElement) document.exitPictureInPicture();
          });
        }

        await videoRef.current.play();
        await videoRef.current.requestPictureInPicture();
        setPipActivo(true);
      } else {
        await document.exitPictureInPicture();
        setPipActivo(false);
      }
    } catch (error) {
      console.error('Error al activar Picture-in-Picture:', error);
      alert('Tu navegador requiere interacción previa para activar la ventana flotante.');
    }
  };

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

  const eliminarTarea = (id) => {
    const tareasFiltradas = tareas.filter((tarea) => tarea.id !== id);
    setTareas(tareasFiltradas);

    if (tareaActiva && tareaActiva.id === id) {
      setTareaActiva(null);
      setEnEjecucion(false);
      setSegundosRestantes(0);
    }
  };

  return (
    <div className="app-container">
      {/* Canvas y Video para transmitir el temporizador superpuesto */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />
      <video ref={videoRef} autoPlay muted style={{ display: 'none' }} />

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

        {/* Columna Derecha: Temporizador y Lista */}
        <section className="panel">
          <h2>Mis Pendientes ({tareas.length})</h2>

          {/* Temporizador Principal */}
          {tareaActiva && (
            <div className="bloque-temporizador">
              <div className="encabezado-temporizador">
                <span className="etiqueta-enfoque">ENFOQUE EN CURSO</span>
                <button
                  className="boton-minimizar"
                  onClick={alternarVentanaFlotante}
                  title="Superponer en otras pestañas"
                >
                  {pipActivo ? 'Restaurar' : '🗔 Superponer en pantalla'}
                </button>
              </div>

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
                    setSegundosRestantes(0);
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