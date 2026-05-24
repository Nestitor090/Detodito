document.addEventListener('DOMContentLoaded', function() {
  const form = document.getElementById('form-contacto');
  
  if (form) {
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      
      // Obtener valores del formulario
      const nombre = document.getElementById('nombre').value.trim();
      const email = document.getElementById('email').value.trim();
      const telefono = document.getElementById('telefono').value.trim();
      const asuntoSelect = document.getElementById('asunto');
      const asunto = asuntoSelect.options[asuntoSelect.selectedIndex]?.text || 'Consulta general';
      const mensaje = document.getElementById('mensaje').value.trim();
      
      // Validar campos obligatorios
      if (!nombre) {
        mostrarNotificacion('⚠️ Por favor, ingresa tu nombre', 'error');
        document.getElementById('nombre').focus();
        return;
      }
      
      if (!email) {
        mostrarNotificacion('⚠️ Por favor, ingresa tu correo electrónico', 'error');
        document.getElementById('email').focus();
        return;
      }
      
      if (!email.includes('@') || !email.includes('.')) {
        mostrarNotificacion('⚠️ Por favor, ingresa un correo válido', 'error');
        return;
      }
      
      if (!mensaje) {
        mostrarNotificacion('⚠️ Por favor, escribe tu mensaje', 'error');
        document.getElementById('mensaje').focus();
        return;
      }
      
      // Número de WhatsApp del encargado (sin + ni espacios, solo números)
      const numeroWhatsApp = '51995777809'; // Cambia este número por el del encargado
      
      // Crear mensaje con formato bonito
      let textoMensaje = `📋 *NUEVO MENSAJE DESDE LA WEB* 📋%0A%0A`;
      textoMensaje += `👤 *Nombre:* ${nombre}%0A`;
      textoMensaje += `📧 *Email:* ${email}%0A`;
      if (telefono) textoMensaje += `📞 *Teléfono:* ${telefono}%0A`;
      textoMensaje += `📌 *Asunto:* ${asunto}%0A`;
      textoMensaje += `💬 *Mensaje:*%0A`;
      textoMensaje += `------------------------%0A`;
      textoMensaje += `${mensaje}%0A`;
      textoMensaje += `------------------------%0A%0A`;
      textoMensaje += `_Mensaje enviado desde el formulario de contacto de Detodito_`;
      
      // Abrir WhatsApp con el mensaje
      const url = `https://wa.me/${numeroWhatsApp}?text=${textoMensaje}`;
      window.open(url, '_blank');
      
      // Mostrar notificación de éxito
      mostrarNotificacion('✅ ¡Mensaje preparado! Se abrirá WhatsApp para enviarlo.', 'success');
      
      // Opcional: Limpiar el formulario después de enviar
      // form.reset();
      
      // Opcional: Enviar también por email (si quieres tener respaldo)
      // enviarPorEmail(nombre, email, telefono, asunto, mensaje);
    });
  }
  
  function mostrarNotificacion(mensaje, tipo) {
    // Eliminar notificación anterior si existe
    const notificacionAnterior = document.querySelector('.notificacion-flotante');
    if (notificacionAnterior) notificacionAnterior.remove();
    
    const notificacion = document.createElement('div');
    notificacion.className = 'notificacion-flotante';
    notificacion.textContent = mensaje;
    notificacion.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: ${tipo === 'success' ? '#25D366' : '#dc3545'};
      color: white;
      padding: 14px 24px;
      border-radius: 12px;
      z-index: 9999;
      animation: fadeOutNotificacion 3s ease forwards;
      font-family: 'Poppins', sans-serif;
      font-size: 0.9rem;
      font-weight: 500;
      box-shadow: 0 5px 15px rgba(0,0,0,0.2);
    `;
    document.body.appendChild(notificacion);
    setTimeout(() => notificacion.remove(), 3000);
  }
});

// Agregar animación CSS para la notificación
const style = document.createElement('style');
style.textContent = `
  @keyframes fadeOutNotificacion {
    0% {
      opacity: 1;
      transform: translateY(0);
    }
    70% {
      opacity: 1;
      transform: translateY(0);
    }
    100% {
      opacity: 0;
      transform: translateY(-20px);
      visibility: hidden;
    }
  }
`;
document.head.appendChild(style);

// =========================================
// BUSCADOR AVANZADO PARA CATEGORIA.JS
// =========================================

let todosLosProductosGlobal = [];
let cantidadesBuscadorGlobal = {};

// Cargar todos los productos para el buscador
function cargarTodosLosProductosBusqueda() {
  fetch('/data/productos.json')
    .then(respuesta => respuesta.json())
    .then(datos => {
      todosLosProductosGlobal = datos;
      console.log(`Buscador en categoría cargado con ${todosLosProductosGlobal.length} productos`);
    })
    .catch(error => {
      console.error("Error cargando productos para búsqueda:", error);
      todosLosProductosGlobal = [];
    });
}

function mostrarNotificacionBusqueda(mensaje, tipo) {
  const notificacion = document.createElement('div');
  notificacion.textContent = mensaje;
  notificacion.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    background: ${tipo === 'success' ? '#2e7d32' : '#dc3545'};
    color: white;
    padding: 12px 20px;
    border-radius: 10px;
    z-index: 9999;
    font-size: 0.85rem;
    animation: fadeOutNotificacion 2s ease forwards;
  `;
  document.body.appendChild(notificacion);
  setTimeout(() => notificacion.remove(), 2000);
}

function resaltarTextoBusqueda(texto, busqueda) {
  if (!busqueda) return texto;
  const regex = new RegExp(`(${busqueda.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  return texto.replace(regex, '<mark style="background: #ffeb3b; padding: 0 2px;">$1</mark>');
}

function ocultarResultadosBusquedaCategoria() {
  const searchResults = document.getElementById('search-results');
  if (searchResults) {
    searchResults.style.display = 'none';
  }
}

function mostrarResultadosBusquedaCategoria(resultados, busqueda) {
  const searchResults = document.getElementById('search-results');
  const resultsContainer = searchResults?.querySelector('.search-results-container');
  const footer = document.getElementById('search-results-footer');
  
  if (!resultsContainer) return;
  
  if (resultados.length === 0) {
    resultsContainer.innerHTML = `
      <div class="search-no-results">
        <i class="fa-solid fa-search"></i><br>
        No encontramos "${busqueda}"
      </div>
    `;
    if (footer) footer.style.display = 'none';
    searchResults.style.display = 'block';
    return;
  }
  
  resultsContainer.innerHTML = resultados.map(prod => {
    const cantidadSeleccionada = cantidadesBuscadorGlobal[prod.id] || 0;
    
    return `
      <div class="search-result-item" data-id="${prod.id}" data-nombre="${prod.nombre}" data-precio="${prod.precio}" data-imagen="${prod.imagen}" data-categoria="${prod.categoria}">
        <div class="search-result-imagen" data-link="categoria">
          <img src="${prod.imagen}" alt="${prod.nombre}" onerror="this.src='https://placehold.co/60x60?text=📦'">
        </div>
        <div class="search-result-info">
          <div class="search-result-nombre" data-link="categoria">${resaltarTextoBusqueda(prod.nombre, busqueda)}</div>
          <div>
            <span class="search-result-precio">S/ ${prod.precio.toFixed(2)}</span>
          </div>
          <div class="search-result-categoria">${prod.categoria || 'Producto'}</div>
          <div class="search-cantidad-control">
            <button class="search-btn-cantidad search-btn-restar" data-id="${prod.id}">-</button>
            <span class="search-cantidad-numero" data-id="${prod.id}">${cantidadSeleccionada}</span>
            <button class="search-btn-cantidad search-btn-sumar" data-id="${prod.id}">+</button>
            <button class="search-btn-agregar" data-id="${prod.id}">
              <i class="fa-solid fa-cart-plus"></i> Agregar
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
  
  if (resultados.length > 0 && footer) {
    footer.style.display = 'block';
    const verTodosLink = document.getElementById('ver-todos-resultados');
    if (verTodosLink) {
      verTodosLink.href = `categoria.html?search=${encodeURIComponent(busqueda)}`;
    }
  }
  
  searchResults.style.display = 'block';
  
  // Eventos para botones de cantidad en buscador
  document.querySelectorAll('.search-btn-sumar').forEach(btn => {
    btn.removeEventListener('click', handleSumarBuscadorCategoria);
    btn.addEventListener('click', handleSumarBuscadorCategoria);
  });
  
  document.querySelectorAll('.search-btn-restar').forEach(btn => {
    btn.removeEventListener('click', handleRestarBuscadorCategoria);
    btn.addEventListener('click', handleRestarBuscadorCategoria);
  });
  
  // Eventos para botones de agregar en buscador
  document.querySelectorAll('.search-btn-agregar').forEach(btn => {
    btn.removeEventListener('click', handleAgregarDesdeBusquedaCategoria);
    btn.addEventListener('click', handleAgregarDesdeBusquedaCategoria);
  });
  
  // Eventos para navegar a categoría
  document.querySelectorAll('[data-link="categoria"]').forEach(element => {
    element.removeEventListener('click', handleNavegarCategoriaBusqueda);
    element.addEventListener('click', handleNavegarCategoriaBusqueda);
  });
}

function handleSumarBuscadorCategoria(e) {
  e.stopPropagation();
  e.preventDefault();
  const id = e.target.getAttribute('data-id');
  cantidadesBuscadorGlobal[id] = (cantidadesBuscadorGlobal[id] || 0) + 1;
  const display = document.querySelector(`.search-cantidad-numero[data-id="${id}"]`);
  if (display) display.textContent = cantidadesBuscadorGlobal[id];
  
  // Mantener el foco en el input para que el buscador no se cierre
  const inputBusqueda = document.getElementById('input-busqueda');
  if (inputBusqueda) inputBusqueda.focus();
}

function handleRestarBuscadorCategoria(e) {
  e.stopPropagation();
  e.preventDefault();
  const id = e.target.getAttribute('data-id');
  if (cantidadesBuscadorGlobal[id] && cantidadesBuscadorGlobal[id] > 0) {
    cantidadesBuscadorGlobal[id]--;
    const display = document.querySelector(`.search-cantidad-numero[data-id="${id}"]`);
    if (display) display.textContent = cantidadesBuscadorGlobal[id];
  }
  
  const inputBusqueda = document.getElementById('input-busqueda');
  if (inputBusqueda) inputBusqueda.focus();
}

function handleAgregarDesdeBusquedaCategoria(e) {
  e.stopPropagation();
  e.preventDefault();
  const btn = e.target.closest('.search-btn-agregar');
  const item = btn.closest('.search-result-item');
  const id = item.getAttribute('data-id');
  const nombre = item.getAttribute('data-nombre');
  
  let cantidadAAgregar = cantidadesBuscadorGlobal[id] || 0;
  if (cantidadAAgregar === 0) cantidadAAgregar = 1;
  
  // Usar el carrito global de categoria.js
  if (typeof carrito !== 'undefined') {
    carrito[id] = (carrito[id] || 0) + cantidadAAgregar;
    if (typeof guardarCarrito === 'function') guardarCarrito();
  }
  
  cantidadesBuscadorGlobal[id] = 0;
  
  const display = document.querySelector(`.search-cantidad-numero[data-id="${id}"]`);
  if (display) display.textContent = '0';
  
  mostrarNotificacionBusqueda(`${cantidadAAgregar} x ${nombre} agregado al carrito`, 'success');
  
  const textoOriginal = btn.innerHTML;
  btn.innerHTML = '✓ Añadido';
  btn.style.backgroundColor = '#2e7d32';
  setTimeout(() => {
    btn.innerHTML = textoOriginal;
    btn.style.backgroundColor = '#ff5500';
  }, 1000);
  
  // Mantener el buscador abierto y los resultados visibles
  const inputBusqueda = document.getElementById('input-busqueda');
  if (inputBusqueda) {
    inputBusqueda.focus();
    const texto = inputBusqueda.value.trim();
    if (texto.length >= 2) {
      const resultados = filtrarProductosBusquedaCategoria(texto);
      mostrarResultadosBusquedaCategoria(resultados, texto);
    }
  }
}

function handleNavegarCategoriaBusqueda(e) {
  e.stopPropagation();
  const item = e.target.closest('.search-result-item');
  if (!item) return;
  
  const id = item.getAttribute('data-id');
  const producto = todosLosProductosGlobal.find(p => p.id == id);
  
  if (producto && producto.categoria) {
    window.location.href = `categoria.html?cat=${producto.categoria}&producto=${id}`;
  }
}

function filtrarProductosBusquedaCategoria(texto) {
  if (!texto || texto.length < 2) {
    ocultarResultadosBusquedaCategoria();
    return [];
  }
  
  const textoLower = texto.toLowerCase();
  const resultados = todosLosProductosGlobal.filter(prod => 
    prod.nombre.toLowerCase().includes(textoLower) ||
    (prod.marca && prod.marca.toLowerCase().includes(textoLower)) ||
    (prod.categoria && prod.categoria.toLowerCase().includes(textoLower))
  );
  
  return resultados.slice(0, 10);
}

function inicializarBuscadorCategoria() {
  const inputBusqueda = document.getElementById('input-busqueda');
  const searchWrapper = document.querySelector('.search-wrapper');
  if (!inputBusqueda) return;
  
  let timeoutId;
  
  inputBusqueda.addEventListener('input', (e) => {
    clearTimeout(timeoutId);
    const texto = e.target.value.trim();
    
    if (texto.length < 2) {
      ocultarResultadosBusquedaCategoria();
      return;
    }
    
    timeoutId = setTimeout(() => {
      const resultados = filtrarProductosBusquedaCategoria(texto);
      mostrarResultadosBusquedaCategoria(resultados, texto);
    }, 300);
  });
  
  // Cerrar SOLO al hacer clic fuera del wrapper
  document.addEventListener('click', (e) => {
    if (searchWrapper && !searchWrapper.contains(e.target)) {
      ocultarResultadosBusquedaCategoria();
    }
  });
  
  inputBusqueda.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      ocultarResultadosBusquedaCategoria();
      inputBusqueda.blur();
    }
  });
  
  // Prevenir que clics dentro del buscador cierren el dropdown
  if (searchWrapper) {
    searchWrapper.addEventListener('click', (e) => {
      e.stopPropagation();
    });
  }
}

// Inicializar buscador en categoría
cargarTodosLosProductosBusqueda();
inicializarBuscadorCategoria();