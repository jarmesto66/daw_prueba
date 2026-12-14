const API_PERSONAS = 'https://randomuser.me/api/';
const API_GUARDAR = 'https://jsonplaceholder.typicode.com/users';

const formulario = document.querySelector('#filtros');
const btnBuscar = document.querySelector('#btnBuscar');
const estado = document.querySelector('#estado');
const resultados = document.querySelector('#resultados');
const agenda = document.querySelector('#agenda');
const agendaVacia = document.querySelector('#agendaVacia');

function crearElemento(etiqueta, texto) {
  const el = document.createElement(etiqueta);
  el.textContent = texto; // no interpreta HTML que venga de fuera
  return el;
}

function mostrarEstado(texto, esError = false) {
  estado.textContent = texto;
  estado.classList.toggle('error', esError);
}

function montarURL() {
  const parametros = new URLSearchParams({
    results: document.querySelector('#cantidad').value,
    nat: document.querySelector('#nacionalidad').value
  });
  const sexo = document.querySelector('#sexo').value;
  if (sexo) parametros.set('gender', sexo); // "Todos" no envía gender
  return `${API_PERSONAS}?${parametros}`;
}

async function buscar() {
  btnBuscar.disabled = true;
  resultados.replaceChildren();
  mostrarEstado('Cargando…');

  try {
    const res = await fetch(montarURL());
    // fetch no lanza error con un 404 o un 500
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    if (data.error) throw new Error(data.error);

    resultados.replaceChildren(...data.results.map(crearTarjeta));
    mostrarEstado('');
  } catch (error) {
    console.error(error);
    mostrarEstado('No se han podido cargar las personas. Revisa tu conexión y vuelve a buscar.', true);
  } finally {
    btnBuscar.disabled = false;
  }
}

function crearTarjeta(persona) {
  const { name, picture, email, location } = persona;
  const nombre = `${name.first} ${name.last}`;

  const tarjeta = document.createElement('article');
  tarjeta.className = 'tarjeta';

  const foto = document.createElement('img');
  foto.src = picture.large;
  foto.alt = `Foto de ${nombre}`;

  const boton = crearElemento('button', 'Guardar');
  boton.type = 'button';
  const aviso = crearElemento('p', '');
  aviso.className = 'error';
  aviso.setAttribute('role', 'alert');

  boton.addEventListener('click', () => guardar({ name: nombre, email }, boton, aviso));

  tarjeta.append(
    foto,
    crearElemento('h2', nombre),
    crearElemento('p', email),
    crearElemento('p', `${location.street.name} ${location.street.number}, ${location.city}`),
    crearElemento('p', location.country),
    boton,
    aviso
  );
  return tarjeta;
}

async function guardar(contacto, boton, aviso) {
  boton.disabled = true; // evita guardar dos veces
  boton.textContent = 'Guardando…';
  aviso.textContent = '';

  try {
    const res = await fetch(API_GUARDAR, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(contacto)
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    agenda.append(crearElemento('li', `${contacto.name} (${contacto.email})`));
    agendaVacia.hidden = true;
    boton.textContent = 'Guardada';
  } catch (error) {
    console.error(error);
    aviso.textContent = 'No se ha podido guardar. Inténtalo otra vez.';
    boton.textContent = 'Guardar';
    boton.disabled = false;
  }
}

formulario.addEventListener('submit', (evento) => {
  evento.preventDefault(); // sin recargar la página
  buscar();
});

buscar(); // cargar