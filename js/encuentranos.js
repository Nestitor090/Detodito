// =========================================
// SECCIÓN ENCUÉNTRANOS - INTERACCIONES
// =========================================

// Inicializar todas las funcionalidades de la sección
function inicializarEncuentranos() {
  inicializarBotonesLocal();
  inicializarAnimacionesScroll();
  inicializarEfectosTarjeta();
  inicializarMapaInteractivo();
}

// 1. Botón "Cómo llegar"
function inicializarBotonesLocal() {
  const btnComoLlegar = document.querySelector('.btn-como-llegar');
  
  if (btnComoLlegar) {
    btnComoLlegar.addEventListener('click', (e) => {
      // Mostrar efecto de clic
      btnComoLlegar.style.transform = 'scale(0.98)';
      setTimeout(() => {
        btnComoLlegar.style.transform = '';
      }, 200);
      
      console.log('📍 Abriendo mapa de ubicación - Local Lince');
      
      // Puedes agregar un evento de analytics aquí si lo deseas
      // gtag('event', 'click_como_llegar', { 'event_category': 'contacto' });
    });
  }
}

// 2. Animaciones al hacer scroll (efecto fade in)
function inicializarAnimacionesScroll() {
  const elementos = document.querySelectorAll('.local-card, .imagen-wrapper, .mapa-container');
  
  // Crear observer para animaciones
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '0';
        entry.target.style.transform = 'translateY(30px)';
        entry.target.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        
        setTimeout(() => {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }, 100);
        
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  
  // Observar cada elemento
  elementos.forEach(elemento => {
    observer.observe(elemento);
  });
}

// 3. Efectos interactivos en la tarjeta del local
function inicializarEfectosTarjeta() {
  const localCard = document.querySelector('.local-card');
  
  if (localCard) {
    // Efecto de brillo al pasar el mouse
    localCard.addEventListener('mousemove', (e) => {
      const rect = localCard.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const xPercent = (x / rect.width) * 100;
      const yPercent = (y / rect.height) * 100;
      
      localCard.style.background = `radial-gradient(circle at ${xPercent}% ${yPercent}%, rgba(255, 85, 0, 0.05), rgba(255, 255, 255, 0.95))`;
    });
    
    localCard.addEventListener('mouseleave', () => {
      localCard.style.background = 'rgba(255, 255, 255, 0.95)';
    });
  }
}

// 4. Interactividad del mapa
function inicializarMapaInteractivo() {
  const mapaContainer = document.querySelector('.mapa-container');
  
  if (mapaContainer) {
    mapaContainer.addEventListener('click', () => {
      console.log('🗺️ Mapa interactuado por el usuario');
      
      // Opcional: Abrir Google Maps en nueva pestaña al hacer clic
      // window.open('https://maps.app.goo.gl/YxpYp2GVi49jhYSn6', '_blank');
    });
  }
}

// 5. Función para copiar teléfono al portapapeles
function copiarTelefono(telefono) {
  navigator.clipboard.writeText(telefono).then(() => {
    // Mostrar notificación temporal
    const notificacion = document.createElement('div');
    notificacion.textContent = '📞 Teléfono copiado';
    notificacion.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: #212529;
      color: white;
      padding: 10px 20px;
      border-radius: 10px;
      font-size: 0.9rem;
      z-index: 9999;
      animation: fadeOut 2s ease forwards;
    `;
    document.body.appendChild(notificacion);
    
    setTimeout(() => {
      notificacion.remove();
    }, 2000);
  });
}

// 6. Función para abrir WhatsApp (opcional)
function abrirWhatsApp(telefono) {
  const mensaje = encodeURIComponent('Hola, vengo desde la web de Minimarket. Me interesa conocer más sobre sus productos.');
  window.open(`https://wa.me/${telefono}?text=${mensaje}`, '_blank');
}

// 7. Agregar evento a los íconos de teléfono (opcional)
function inicializarBotonesTelefono() {
  const telefonoElemento = document.querySelector('.local-detalles li:nth-child(2) span');
  
  if (telefonoElemento) {
    const telefono = telefonoElemento.textContent.replace(/\s/g, '');
    
    // Hacer clickeable el número de teléfono
    telefonoElemento.style.cursor = 'pointer';
    telefonoElemento.style.transition = 'color 0.3s ease';
    
    telefonoElemento.addEventListener('mouseenter', () => {
      telefonoElemento.style.color = '#ff5500';
    });
    
    telefonoElemento.addEventListener('mouseleave', () => {
      telefonoElemento.style.color = '#495057';
    });
    
    telefonoElemento.addEventListener('click', () => {
      copiarTelefono(telefono);
    });
  }
}

// 8. Animación de los círculos decorativos (movimiento más dinámico)
function animarCirculos() {
  const circulos = document.querySelectorAll('.circulo-decorativo');
  
  circulos.forEach((circulo, index) => {
    const velocidad = 0.02 + (index * 0.005);
    let rotacion = 0;
    let movimiento = 0;
    let direccion = 1;
    
    setInterval(() => {
      rotacion += velocidad;
      movimiento += velocidad * 10;
      
      if (movimiento > 30 || movimiento < -30) {
        direccion *= -1;
      }
      
      circulo.style.transform = `rotate(${rotacion}deg) translateY(${Math.sin(movimiento) * 10}px)`;
    }, 50);
  });
}

// 9. Efecto de carga para las imágenes
function inicializarCargaImagenes() {
  const imagenes = document.querySelectorAll('.encuentranos-imagen img');
  
  imagenes.forEach(img => {
    if (img.complete) {
      img.style.opacity = '1';
    } else {
      img.style.opacity = '0';
      img.style.transition = 'opacity 0.5s ease';
      
      img.addEventListener('load', () => {
        img.style.opacity = '1';
      });
    }
  });
}

// 10. Scroll suave al hacer clic en el botón (si hay anclas)
function inicializarScrollSuave() {
  const enlacesInternos = document.querySelectorAll('a[href^="#"]');
  
  enlacesInternos.forEach(enlace => {
    enlace.addEventListener('click', function(e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });
}

// Ejecutar todo cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
  inicializarEncuentranos();
  inicializarBotonesTelefono();
  inicializarCargaImagenes();
  inicializarScrollSuave();
  // animarCirculos(); // Opcional: descomentar para animación más fluida
});

// Animación del mapa al cargar (efecto fade in)
window.addEventListener('load', () => {
  const mapa = document.querySelector('.mapa-container');
  if (mapa) {
    mapa.style.opacity = '0';
    mapa.style.transform = 'translateY(20px)';
    setTimeout(() => {
      mapa.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
      mapa.style.opacity = '1';
      mapa.style.transform = 'translateY(0)';
    }, 300);
  }
});

// Efecto de parallax suave en los círculos decorativos
window.addEventListener('scroll', () => {
  const circulos = document.querySelectorAll('.circulo-decorativo');
  const scrollY = window.scrollY;
  
  circulos.forEach((circulo, index) => {
    const velocidad = 0.1 + (index * 0.05);
    circulo.style.transform = `translateY(${scrollY * velocidad}px)`;
  });
});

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