// Array de películas
let peliculas = [];
let idCounter = 1;

// Elementos del DOM
const peliculaForm = document.getElementById('peliculaForm');
const listaPeliculas = document.getElementById('listaPeliculas');
const buscador = document.getElementById('buscador');
const filtroGenero = document.getElementById('filtroGenero');
const filtroCalificacion = document.getElementById('filtroCalificacion');
const limpiarFiltros = document.getElementById('limpiarFiltros');
const contadorPeliculas = document.getElementById('contadorPeliculas');
const eliminarTodas = document.getElementById('eliminarTodas');
const modal = document.getElementById('modalEditar');
const formEditar = document.getElementById('formEditar');
const closeBtn = document.querySelector('.close');
const cancelarEditar = document.getElementById('cancelarEditar');

// ==================== LOCALSTORAGE ====================

// Guardar películas en LocalStorage
function guardarEnLocalStorage() {
    localStorage.setItem('peliculas', JSON.stringify(peliculas));
    localStorage.setItem('idCounter', idCounter.toString());
}

// Cargar películas desde LocalStorage
function cargarDelLocalStorage() {
    const peliculasGuardadas = localStorage.getItem('peliculas');
    const counterGuardado = localStorage.getItem('idCounter');

    if (peliculasGuardadas) {
        peliculas = JSON.parse(peliculasGuardadas);
    }

    if (counterGuardado) {
        idCounter = parseInt(counterGuardado);
    }

    renderizarPeliculas();
}

// ==================== CRUD OPERATIONS ====================

// CREATE - Agregar nueva película
function agregarPelicula(evento) {
    evento.preventDefault();

    const nuevaPelicula = {
        id: idCounter++,
        titulo: document.getElementById('titulo').value.trim(),
        director: document.getElementById('director').value.trim(),
        anio: parseInt(document.getElementById('anio').value),
        genero: document.getElementById('genero').value,
        calificacion: parseFloat(document.getElementById('calificacion').value),
        sinopsis: document.getElementById('sinopsis').value.trim(),
        fechaAgregada: new Date().toLocaleDateString('es-ES')
    };

    peliculas.unshift(nuevaPelicula); // Agregar al inicio
    guardarEnLocalStorage();
    peliculaForm.reset();
    renderizarPeliculas();

    mostrarNotificacion('¡Película agregada exitosamente!', 'success');
}

// READ - Renderizar películas
function renderizarPeliculas() {
    const peliculasFiltradas = obtenerPeliculasFiltradas();

    if (peliculasFiltradas.length === 0) {
        listaPeliculas.innerHTML = `
            <div class="empty-state">
                <h3>📭 Sin películas</h3>
                <p>No hay películas que coincidan con los filtros.</p>
            </div>
        `;
        actualizarContador(0);
        return;
    }

    listaPeliculas.innerHTML = peliculasFiltradas.map(pelicula => `
        <div class="movie-card">
            <div class="movie-header">
                <div class="movie-title">${escaparHTML(pelicula.titulo)}</div>
                <div class="movie-meta">
                    <span>${pelicula.anio}</span>
                    <span class="movie-rating">⭐ ${pelicula.calificacion}/10</span>
                </div>
            </div>
            <div class="movie-body">
                <span class="movie-genre">🎞️ ${pelicula.genero}</span>
                
                <div class="movie-info">
                    <div class="movie-info-label">Director</div>
                    <div class="movie-info-value">${escaparHTML(pelicula.director)}</div>
                </div>

                ${pelicula.sinopsis ? `
                    <div class="movie-sinopsis">${escaparHTML(pelicula.sinopsis)}</div>
                ` : ''}

                <div class="movie-info">
                    <div class="movie-info-label">Agregada: ${pelicula.fechaAgregada}</div>
                </div>

                <div class="movie-actions">
                    <button class="btn btn-edit" onclick="abrirModalEditar(${pelicula.id})">✏️ Editar</button>
                    <button class="btn btn-delete" onclick="eliminarPelicula(${pelicula.id})">🗑️ Eliminar</button>
                </div>
            </div>
        </div>
    `).join('');

    actualizarContador(peliculasFiltradas.length);
}

// UPDATE - Editar película
function abrirModalEditar(id) {
    const pelicula = peliculas.find(p => p.id === id);

    if (pelicula) {
        document.getElementById('editarId').value = pelicula.id;
        document.getElementById('editarTitulo').value = pelicula.titulo;
        document.getElementById('editarDirector').value = pelicula.director;
        document.getElementById('editarAnio').value = pelicula.anio;
        document.getElementById('editarGenero').value = pelicula.genero;
        document.getElementById('editarCalificacion').value = pelicula.calificacion;
        document.getElementById('editarSinopsis').value = pelicula.sinopsis;

        modal.style.display = 'block';
    }
}

function guardarCambiosPelicula(evento) {
    evento.preventDefault();

    const id = parseInt(document.getElementById('editarId').value);
    const pelicula = peliculas.find(p => p.id === id);

    if (pelicula) {
        pelicula.titulo = document.getElementById('editarTitulo').value.trim();
        pelicula.director = document.getElementById('editarDirector').value.trim();
        pelicula.anio = parseInt(document.getElementById('editarAnio').value);
        pelicula.genero = document.getElementById('editarGenero').value;
        pelicula.calificacion = parseFloat(document.getElementById('editarCalificacion').value);
        pelicula.sinopsis = document.getElementById('editarSinopsis').value.trim();

        guardarEnLocalStorage();
        renderizarPeliculas();
        cerrarModal();
        mostrarNotificacion('¡Película actualizada correctamente!', 'success');
    }
}

// DELETE - Eliminar película
function eliminarPelicula(id) {
    if (confirm('¿Estás seguro de que deseas eliminar esta película?')) {
        peliculas = peliculas.filter(p => p.id !== id);
        guardarEnLocalStorage();
        renderizarPeliculas();
        mostrarNotificacion('Película eliminada', 'info');
    }
}

// Eliminar todas las películas
function eliminarTodasLasPeliculas() {
    if (peliculas.length === 0) {
        mostrarNotificacion('No hay películas para eliminar', 'warning');
        return;
    }

    if (confirm('⚠️ ¿Estás seguro de que deseas eliminar TODAS las películas? Esta acción no se puede deshacer.')) {
        peliculas = [];
        guardarEnLocalStorage();
        renderizarPeliculas();
        mostrarNotificacion('Todas las películas han sido eliminadas', 'warning');
    }
}

// ==================== SEARCH & FILTERS ====================

// Obtener películas filtradas
function obtenerPeliculasFiltradas() {
    let resultado = [...peliculas];

    // Filtro por búsqueda
    const textoBusqueda = buscador.value.toLowerCase().trim();
    if (textoBusqueda) {
        resultado = resultado.filter(p =>
            p.titulo.toLowerCase().includes(textoBusqueda) ||
            p.director.toLowerCase().includes(textoBusqueda)
        );
    }

    // Filtro por género
    const generoSeleccionado = filtroGenero.value;
    if (generoSeleccionado) {
        resultado = resultado.filter(p => p.genero === generoSeleccionado);
    }

    // Filtro por calificación mínima
    const calificacionMinima = filtroCalificacion.value;
    if (calificacionMinima) {
        resultado = resultado.filter(p => p.calificacion >= parseFloat(calificacionMinima));
    }

    return resultado;
}

// Buscar películas en tiempo real
function buscarPeliculas() {
    renderizarPeliculas();
}

// Filtrar por género
function filtrarPorGenero() {
    renderizarPeliculas();
}

// Filtrar por calificación
function filtrarPorCalificacion() {
    renderizarPeliculas();
}

// Limpiar filtros
function limpiarTodosFiltros() {
    buscador.value = '';
    filtroGenero.value = '';
    filtroCalificacion.value = '';
    renderizarPeliculas();
    mostrarNotificacion('Filtros limpios', 'info');
}

// ==================== MODAL ====================

function cerrarModal() {
    modal.style.display = 'none';
    formEditar.reset();
}

// ==================== UTILIDADES ====================

// Actualizar contador de películas
function actualizarContador(cantidad) {
    contadorPeliculas.textContent = `Total de películas: ${cantidad}`;
}

// Escapar HTML para evitar inyección de código
function escaparHTML(texto) {
    const div = document.createElement('div');
    div.textContent = texto;
    return div.innerHTML;
}

// Mostrar notificaciones
function mostrarNotificacion(mensaje, tipo = 'info') {
    // Crear elemento de notificación
    const notificacion = document.createElement('div');
    notificacion.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        background-color: ${
            tipo === 'success' ? '#28a745' :
            tipo === 'error' ? '#dc3545' :
            tipo === 'warning' ? '#ffc107' :
            '#17a2b8'
        };
        color: ${tipo === 'warning' ? '#000' : '#fff'};
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 9999;
        animation: slideUp 0.3s ease;
        font-weight: 600;
    `;
    notificacion.textContent = mensaje;

    document.body.appendChild(notificacion);

    setTimeout(() => {
        notificacion.style.animation = 'slideDown 0.3s ease';
        setTimeout(() => notificacion.remove(), 300);
    }, 3000);
}

// ==================== EVENT LISTENERS ====================

// Agregar película
peliculaForm.addEventListener('submit', agregarPelicula);

// Búsqueda en tiempo real
buscador.addEventListener('input', buscarPeliculas);

// Filtros
filtroGenero.addEventListener('change', filtrarPorGenero);
filtroCalificacion.addEventListener('change', filtrarPorCalificacion);

// Limpiar filtros
limpiarFiltros.addEventListener('click', limpiarTodosFiltros);

// Eliminar todas
eliminarTodas.addEventListener('click', eliminarTodasLasPeliculas);

// Modal - Editar
formEditar.addEventListener('submit', guardarCambiosPelicula);
closeBtn.addEventListener('click', cerrarModal);
cancelarEditar.addEventListener('click', cerrarModal);

// Cerrar modal al hacer clic fuera de él
window.addEventListener('click', (event) => {
    if (event.target === modal) {
        cerrarModal();
    }
});

// ==================== INICIALIZACIÓN ====================

// Cargar películas al abrir la página
document.addEventListener('DOMContentLoaded', () => {
    cargarDelLocalStorage();

    // Agregar algunas películas de ejemplo si está vacío
    if (peliculas.length === 0) {
        peliculas = [
            {
                id: idCounter++,
                titulo: 'Inception',
                director: 'Christopher Nolan',
                anio: 2010,
                genero: 'Ciencia Ficción',
                calificacion: 8.8,
                sinopsis: 'Un ladrón que roba secretos corporativos a través del uso de la tecnología de sueños compartidos.',
                fechaAgregada: new Date().toLocaleDateString('es-ES')
            },
            {
                id: idCounter++,
                titulo: 'The Shawshank Redemption',
                director: 'Frank Darabont',
                anio: 1994,
                genero: 'Drama',
                calificacion: 9.3,
                sinopsis: 'Dos hombres encarcelados se unen durante varios años, encontrando una redención común a través de actos de decencia común.',
                fechaAgregada: new Date().toLocaleDateString('es-ES')
            },
            {
                id: idCounter++,
                titulo: 'The Dark Knight',
                director: 'Christopher Nolan',
                anio: 2008,
                genero: 'Acción',
                calificacion: 9.0,
                sinopsis: 'Cuando la amenaza criminal conocida como el Joker asola la ciudad de Gotham.',
                fechaAgregada: new Date().toLocaleDateString('es-ES')
            },
            {
                id: idCounter++,
                titulo: 'Forrest Gump',
                director: 'Robert Zemeckis',
                anio: 1994,
                genero: 'Drama',
                calificacion: 8.8,
                sinopsis: 'Las décadas de vida de un hombre de Alabama con un bajo coeficiente intelectual.',
                fechaAgregada: new Date().toLocaleDateString('es-ES')
            },
            {
                id: idCounter++,
                titulo: 'Pulp Fiction',
                director: 'Quentin Tarantino',
                anio: 1994,
                genero: 'Drama',
                calificacion: 8.9,
                sinopsis: 'Varias historias entrelazadas de criminales de Los Ángeles, boxeadores, gángsteres.',
                fechaAgregada: new Date().toLocaleDateString('es-ES')
            }
        ];

        guardarEnLocalStorage();
        renderizarPeliculas();
    }
});
