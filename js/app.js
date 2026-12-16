'use strict';
// Echo conectado a OpenRouter mediante una función segura de Vercel.
const chat = document.querySelector('#chat');
const bienvenida = document.querySelector('#bienvenida');
const formulario = document.querySelector('#formulario');
const preguntaInput = document.querySelector('#pregunta');
const enviar = document.querySelector('#enviar');
const microfono = document.querySelector('#microfono');
const estadoVoz = document.querySelector('#estado-voz');
const botonLimpiar = document.querySelector('#limpiar');
const coach = document.querySelector('#contacto-coach');

// El personaje es independiente del modelo de IA y del historial.
let companeroActual = 'wally';
const panelPersonajes = document.querySelector('#personajes');
const botonesCompanero = [...document.querySelectorAll('[data-companero]')];
const botonOcultarPersonajes = document.querySelector('#ocultar-personajes');
const textoDescripcion = document.querySelector('#descripcion-companero');
const estadoPersonajes = document.querySelector('#estado-personajes');
const descripciones = {
  wally: 'Wally te acompaña con curiosidad y mucha energía.',
  eva: 'Eva te ayuda con explicaciones claras y tranquilas.',
  ambos: 'Wally y Eva trabajan juntos para acompañarte.'
};

function elegirCompanero(nombre) {
  if (!Object.hasOwn(descripciones, nombre)) return;
  companeroActual = nombre;
  panelPersonajes.dataset.modo = nombre;
  botonesCompanero.forEach(boton => {
    const activo = boton.dataset.companero === nombre;
    boton.classList.toggle('activo', activo);
    boton.setAttribute('aria-pressed', String(activo));
  });
  textoDescripcion.textContent = descripciones[nombre];
  estadoPersonajes.textContent = nombre === 'ambos'
    ? 'Elegiste a Wally y Eva. La conversación continúa.'
    : `Elegiste a ${nombre === 'wally' ? 'Wally' : 'Eva'}. La conversación continúa.`;
}

botonesCompanero.forEach(boton => {
  boton.addEventListener('click', () => elegirCompanero(boton.dataset.companero));
});

// La opción de ocultar es reversible también en pantallas táctiles.
botonOcultarPersonajes.addEventListener('click', () => {
  const oculto = panelPersonajes.classList.toggle('ocultos');
  botonOcultarPersonajes.setAttribute('aria-expanded', String(!oculto));
  botonOcultarPersonajes.setAttribute('aria-label', oculto ? 'Mostrar personajes' : 'Ocultar personajes');
  botonOcultarPersonajes.title = oculto ? 'Mostrar personajes' : 'Ocultar personajes';
  botonOcultarPersonajes.querySelector('.icono-ocultar').textContent = oculto ? '✦' : '✕';
  botonOcultarPersonajes.querySelector('.texto-ocultar').textContent = oculto ? 'Mostrar' : 'Ocultar';
  estadoPersonajes.textContent = oculto ? 'Personajes ocultos. Puedes volver a mostrarlos.' : 'Personajes visibles.';
});

// Hover = CSS; click/tap = saludo temporal, accesible también con teclado.
const temporizadoresSaludo = new WeakMap();
for (const personaje of document.querySelectorAll('.mascota')) {
  personaje.addEventListener('click', () => {
    clearTimeout(temporizadoresSaludo.get(personaje));
    personaje.classList.remove('saludando');
    void personaje.offsetWidth; // Reinicia la animación del saludo en clics consecutivos.
    personaje.classList.add('saludando');
    const nombre = personaje.id === 'mascota-wally' ? 'Wally' : 'Eva';
    estadoPersonajes.textContent = `¡Hola! Soy ${nombre}.`;
    temporizadoresSaludo.set(personaje, setTimeout(() => {
      personaje.classList.remove('saludando');
    }, 2400));
  });
}

let procesando = false;
let reconocimiento = null;
let escuchando = false;
let sesion = 0;

// Cada pestaña conserva su propio historial en memoria; no se almacena en un servidor.
let historial = [];
const seleccionModelo = document.querySelector('#modelo');

async function cargarModelos() {
  try {
    const respuesta = await fetch('/api/chat');
    if (!respuesta.ok) throw new Error('No disponible');
    const config = await respuesta.json();
    seleccionModelo.replaceChildren();
    config.modelos.forEach(modelo => {
      const opcion = document.createElement('option');
      opcion.value = modelo.id;
      opcion.textContent = modelo.nombre;
      seleccionModelo.append(opcion);
    });
    seleccionModelo.selectedIndex = 0;
    if (!config.configurado) estadoVoz.textContent = 'Falta configurar la clave de OpenRouter en el servidor.';
  } catch {
    estadoVoz.textContent = 'No se encontró /api/chat. Abre Echo con «vercel dev», no con Live Server.';
    seleccionModelo.disabled = true;
  }
}
cargarModelos();

// Cambiar el modelo NO borra los mensajes ni el historial.
// El siguiente turno utiliza el modelo elegido y el contexto compartido.
seleccionModelo.addEventListener('change', () => {
  const nombre = seleccionModelo.options[seleccionModelo.selectedIndex]?.textContent || 'Modelo';
  estadoVoz.textContent = `Modelo seleccionado: ${nombre}. La conversación continúa.`;
  preguntaInput.focus();
});

function mostrarMensaje(texto, tipo, fuente = null) {
  if (bienvenida.isConnected) bienvenida.remove();
  const bloque = document.createElement('div');
  bloque.className = `mensaje ${tipo}`;
  bloque.textContent = String(texto).trim().replace(/\n[\t ]*\n(?:[\t ]*\n)+/g, '\n\n'); // Elimina líneas vacías excesivas y evita inyectar HTML.
  if (fuente) {
    const parrafo = document.createElement('p');
    parrafo.className = 'fuente';
    parrafo.append('Fuente: ');
    if (fuente.url) {
      const enlace = document.createElement('a');
      enlace.href = fuente.url;
      enlace.target = '_blank';
      enlace.rel = 'noopener noreferrer';
      enlace.textContent = fuente.nombre;
      parrafo.append(enlace);
    } else {
      const nombre = document.createElement('span');
      nombre.textContent = `${fuente.nombre} (enlace pendiente)`;
      parrafo.append(nombre);
    }
    bloque.append(parrafo);
  }
  chat.append(bloque);
  chat.scrollTop = chat.scrollHeight;
  return bloque;
}

async function enviarPregunta(texto) {
  const pregunta = texto.trim();
  if (!pregunta || procesando) return;
  if (escuchando && reconocimiento) reconocimiento.stop();
  procesando = true;
  enviar.disabled = true;
  seleccionModelo.disabled = true;
  preguntaInput.value = '';
  mostrarMensaje(pregunta, 'usuario');
  const cargando = mostrarMensaje('Echo está pensando…', 'asistente cargando');
  const turno = sesion;
  try {
    const respuestaHttp = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pregunta, modelo: seleccionModelo.value, historial, personaje: companeroActual })
    });
    const datos = await respuestaHttp.json();
    if (!respuestaHttp.ok) throw new Error(datos.error || 'No se pudo obtener la respuesta.');
    if (turno !== sesion) return;
    cargando.remove();
    mostrarMensaje(datos.respuesta, 'asistente');
    historial.push({ role: 'user', content: pregunta }, { role: 'assistant', content: datos.respuesta });
    historial = historial.slice(-8);
  } catch (error) {
    if (turno !== sesion) return;
    cargando.remove();
    mostrarMensaje(error.message || 'No fue posible conectar con la IA.', 'asistente error');
  } finally {
    if (turno === sesion) {
      procesando = false;
      enviar.disabled = false;
      seleccionModelo.disabled = false;
      preguntaInput.focus();
    }
  }
}

formulario.addEventListener('submit', e => {
  e.preventDefault();
  enviarPregunta(preguntaInput.value);
});

botonLimpiar.addEventListener('click', () => {
  sesion++;
  historial = [];
  if (reconocimiento && escuchando) reconocimiento.abort();
  procesando = false;
  enviar.disabled = false;
  seleccionModelo.disabled = false;
  preguntaInput.value = '';
  estadoVoz.textContent = '';
  chat.replaceChildren(bienvenida);
  preguntaInput.focus();
});

// La Web Speech API puede no estar presente en todos los navegadores.
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (!SpeechRecognition) {
  microfono.classList.add('no-disponible');
  microfono.title = 'Tu navegador no admite reconocimiento de voz';
  microfono.addEventListener('click', () => {
    estadoVoz.textContent = 'El dictado no está disponible en este navegador. Prueba Chrome o Edge actualizado.';
  });
} else {
  reconocimiento = new SpeechRecognition();
  reconocimiento.lang = 'es-CO';
  reconocimiento.continuous = false;
  reconocimiento.interimResults = true;
  reconocimiento.maxAlternatives = 1;
  let textoAntesDeDictar = '';
  let transcripcionFinal = '';

  reconocimiento.onstart = () => {
    escuchando = true;
    microfono.classList.add('escuchando');
    microfono.setAttribute('aria-pressed', 'true');
    microfono.setAttribute('aria-label', 'Detener dictado por voz');
    estadoVoz.textContent = '● Escuchando… Habla ahora';
  };
  reconocimiento.onresult = event => {
    let provisional = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const fragmento = event.results[i][0].transcript;
      if (event.results[i].isFinal) transcripcionFinal += fragmento + ' ';
      else provisional += fragmento;
    }
    preguntaInput.value = `${textoAntesDeDictar} ${transcripcionFinal} ${provisional}`.trim().slice(0, 300);
    estadoVoz.textContent = provisional ? '● Transcribiendo tu voz…' : '✓ Voz reconocida';
  };
  reconocimiento.onerror = event => {
    const errores = {
      'not-allowed': 'No se concedió permiso al micrófono. Habilítalo en el navegador.',
      'audio-capture': 'No se encontró un micrófono disponible.',
      'no-speech': 'No escuché ninguna voz. Inténtalo de nuevo.',
      'network': 'No se pudo acceder al servicio de reconocimiento de voz.',
      'service-not-allowed': 'El navegador bloqueó el reconocimiento de voz.'
    };
    estadoVoz.textContent = errores[event.error] || 'No fue posible reconocer tu voz. Puedes escribir la pregunta.';
  };
  reconocimiento.onend = () => {
    escuchando = false;
    microfono.classList.remove('escuchando');
    microfono.setAttribute('aria-pressed', 'false');
    microfono.setAttribute('aria-label', 'Iniciar dictado por voz');
    if (estadoVoz.textContent.startsWith('●')) estadoVoz.textContent = preguntaInput.value.trim() ? '✓ Dictado listo. Revisa y envía tu pregunta.' : 'No se detectó una pregunta.';
  };
  microfono.addEventListener('click', () => {
    if (escuchando) { reconocimiento.stop(); return; }
    textoAntesDeDictar = preguntaInput.value.trim();
    transcripcionFinal = '';
    estadoVoz.textContent = '';
    try { reconocimiento.start(); }
    catch { estadoVoz.textContent = 'El micrófono no pudo iniciarse. Inténtalo de nuevo.'; }
  });
}
