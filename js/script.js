// =========================================
// SCRIPT.JS - COMPLETO CON CARRITO MODAL FUNCIONAL
// =========================================

// Variable global del carrito - asegurar que existe
window.todosLosProductosGlobal = window.todosLosProductosGlobal || [];

// Sincronizar carrito con la variable global
function sincronizarCarritoGlobal() {
  if (typeof carrito !== 'undefined') {
    window.carritoGlobal = carrito;
  } else if (typeof window.carrito !== 'undefined') {
    window.carritoGlobal = window.carrito;
  }
}

const carritoGuardado = localStorage.getItem('carrito');
if (carritoGuardado) {
  const carritoParseado = JSON.parse(carritoGuardado);
  // Verificar si hay productos que ya no existen o datos corruptos
  if (typeof carritoParseado !== 'object' || carritoParseado === null) {
    localStorage.removeItem('carrito');
    carrito = {};
  } else {
    carrito = carritoParseado;
  }
} else {
  carrito = {};
}
document.addEventListener('DOMContentLoaded', () => {
  const jsonUrl = '/data/tus-productos.json';
  const productosCompletosUrl = '/data/productos.json';
  let productosGlobales = [];
  let todosLosProductos = [];
  let carrito = {};
  let cantidadesSeleccionadas = {};
  let cantidadesBuscador = {};

  // =========================================
  // FUNCIONES DEL CARRITO CON LOCALSTORAGE
  // =========================================
  
  function cargarCarrito() {
    const carritoGuardado = localStorage.getItem('carrito');
    if (carritoGuardado) {
      carrito = JSON.parse(carritoGuardado);
      actualizarBadgeCarrito();
      actualizarCarritoModal(); // Actualizar modal después de cargar
    }
  }

function guardarCarrito() {
  localStorage.setItem('carrito', JSON.stringify(carrito));
  
  // Calcular total directamente
  let contadorTotal = 0;
  for (let key in carrito) {
    contadorTotal += carrito[key];
  }
  
  console.log('Guardando carrito. Total:', contadorTotal);
  
  // Actualizar badge móvil
  const badgeMobile = document.getElementById('cart-badge-mobile');
  if (badgeMobile) {
    badgeMobile.innerText = contadorTotal;
    console.log('Badge móvil actualizado:', badgeMobile.innerText);
  } else {
    console.log('No se encontró #cart-badge-mobile');
  }
  
  // Actualizar badge desktop
  const badgeNav = document.getElementById('cart-badge-nav');
  if (badgeNav) {
    badgeNav.innerText = contadorTotal;
    console.log('Badge desktop actualizado:', badgeNav.innerText);
  } else {
    console.log('No se encontró #cart-badge-nav');
  }
  
  // Actualizar badge del modal
  const carritoCount = document.getElementById('carrito-count');
  if (carritoCount) {
    carritoCount.innerText = contadorTotal;
  }
  
  // Actualizar badge flotante si existe
  const floatingCount = document.getElementById('floating-count');
  if (floatingCount) {
    floatingCount.innerText = contadorTotal;
  }
  
  // Actualizar modal si está abierto
  if (typeof actualizarCarritoModal === 'function') {
    actualizarCarritoModal();
  }
}

function actualizarBadgeCarrito() {
  let contadorTotal = 0;
  for (let key in carrito) {
    contadorTotal += carrito[key];
  }
  
  console.log('Actualizando badge. Total:', contadorTotal);
  
  // Actualizar badge móvil
  const badgeMobile = document.getElementById('cart-badge-mobile');
  if (badgeMobile) {
    badgeMobile.innerText = contadorTotal;
  }
  
  // Actualizar badge desktop
  const badgeNav = document.getElementById('cart-badge-nav');
  if (badgeNav) {
    badgeNav.innerText = contadorTotal;
  }
  
  // Actualizar badge del modal
  const carritoCount = document.getElementById('carrito-count');
  if (carritoCount) {
    carritoCount.innerText = contadorTotal;
  }
  
  // Actualizar badge flotante
  const floatingCount = document.getElementById('floating-count');
  if (floatingCount) {
    floatingCount.innerText = contadorTotal;
  }
}

  function actualizarCantidadDisplay(id) {
    const cantidad = cantidadesSeleccionadas[id] || 0;
    const displays = document.querySelectorAll(`.cantidad-numero[data-id="${id}"]`);
    displays.forEach(display => {
      display.textContent = cantidad;
    });
    const displaysHorizontal = document.querySelectorAll(`.cantidad-numero-horizontal[data-id="${id}"]`);
    displaysHorizontal.forEach(display => {
      display.textContent = cantidad;
    });
  }

  function actualizarTodosLosDisplays() {
    for (let id in cantidadesSeleccionadas) {
      actualizarCantidadDisplay(id);
    }
  }

  // =========================================
  // FUNCIONES DEL CARRITO MODAL
  // =========================================

  function abrirCarritoModal() {
    actualizarCarritoModal();
    const modalElement = document.getElementById('carritoModal');
    if (modalElement) {
      const modal = new bootstrap.Modal(modalElement);
      modal.show();
    }
  }

  function actualizarCarritoModal() {
    const carritoVacio = document.getElementById('carrito-vacio');
    const carritoLleno = document.getElementById('carrito-lleno');
    const carritoItems = document.getElementById('carrito-items');
    const carritoCount = document.getElementById('carrito-count');
    const floatingCount = document.getElementById('floating-count');
    const cartFloating = document.getElementById('cart-floating');
    
    // Calcular total de productos
    let totalProductos = 0;
    for (let key in carrito) {
      totalProductos += carrito[key];
    }
    
    // Actualizar contadores
    if (carritoCount) carritoCount.textContent = totalProductos;
    if (floatingCount) floatingCount.textContent = totalProductos;
    
    // Mostrar/ocultar botón flotante
    if (cartFloating) {
      cartFloating.style.display = totalProductos > 0 ? 'flex' : 'none';
    }
    
    if (totalProductos === 0) {
      if (carritoVacio) carritoVacio.style.display = 'block';
      if (carritoLleno) carritoLleno.style.display = 'none';
      return;
    }
    
    if (carritoVacio) carritoVacio.style.display = 'none';
    if (carritoLleno) carritoLleno.style.display = 'block';
    
    // Generar HTML de los items
    let subtotal = 0;
    let itemsHTML = '';
    
    for (let id in carrito) {
      const cantidad = carrito[id];
      // Buscar producto
      const producto = (todosLosProductos || []).find(p => p.id == id) || 
                       (productosGlobales || []).find(p => p.id == id);
      
      if (producto) {
        const totalProducto = producto.precio * cantidad;
        subtotal += totalProducto;
        
        itemsHTML += `
          <div class="carrito-item" data-id="${id}">
            <div class="carrito-item-imagen">
              <img src="${producto.imagen || ''}" alt="${producto.nombre}" onerror="this.src='https://placehold.co/70x70?text=📦'">
            </div>
            <div class="carrito-item-info">
              <div class="carrito-item-nombre">${producto.nombre}</div>
              <div class="carrito-item-precio">S/ ${producto.precio.toFixed(2)} c/u</div>
            </div>
            <div class="carrito-item-cantidad">
              <button class="carrito-restar" data-id="${id}">-</button>
              <span>${cantidad}</span>
              <button class="carrito-sumar" data-id="${id}">+</button>
            </div>
            <div class="carrito-item-subtotal">S/ ${totalProducto.toFixed(2)}</div>
            <button class="btn-eliminar-item" data-id="${id}">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        `;
      }
    }
    
    if (carritoItems) carritoItems.innerHTML = itemsHTML;
    
    
  // Actualizar resumen (sin envío)
const total = subtotal;

const subtotalEl = document.getElementById('subtotal');
const totalEl = document.getElementById('total');

if (subtotalEl) subtotalEl.textContent = `S/ ${subtotal.toFixed(2)}`;
if (totalEl) totalEl.textContent = `S/ ${total.toFixed(2)}`;
    
    // Eventos del carrito modal
    document.querySelectorAll('.carrito-sumar').forEach(btn => {
      btn.removeEventListener('click', handleCarritoSumar);
      btn.addEventListener('click', handleCarritoSumar);
    });
    
    document.querySelectorAll('.carrito-restar').forEach(btn => {
      btn.removeEventListener('click', handleCarritoRestar);
      btn.addEventListener('click', handleCarritoRestar);
    });
    
    document.querySelectorAll('.btn-eliminar-item').forEach(btn => {
      btn.removeEventListener('click', handleCarritoEliminar);
      btn.addEventListener('click', handleCarritoEliminar);
    });
  }

  function handleCarritoSumar(e) {
    e.stopPropagation();
    const id = e.target.getAttribute('data-id');
    carrito[id] = (carrito[id] || 0) + 1;
    guardarCarrito();
    actualizarCarritoModal();
    actualizarTodosLosDisplays();
  }

  function handleCarritoRestar(e) {
    e.stopPropagation();
    const id = e.target.getAttribute('data-id');
    if (carrito[id] && carrito[id] > 1) {
      carrito[id]--;
    } else {
      delete carrito[id];
    }
    guardarCarrito();
    actualizarCarritoModal();
    actualizarTodosLosDisplays();
  }

  function handleCarritoEliminar(e) {
    e.stopPropagation();
    const id = e.target.getAttribute('data-id');
    delete carrito[id];
    guardarCarrito();
    actualizarCarritoModal();
    actualizarTodosLosDisplays();
  }

  function inicializarCarritoUI() {
    // Botón flotante
    const cartFloating = document.getElementById('cart-floating');
    if (cartFloating) {
      cartFloating.addEventListener('click', abrirCarritoModal);
    }
    
    // Enlaces del navbar al carrito (para móvil y desktop)
    document.querySelectorAll('a[href="#carrito"]').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        abrirCarritoModal();
      });
    });
    
    // Botón pagar
    const btnPagar = document.getElementById('btn-pagar');
    if (btnPagar) {
      btnPagar.addEventListener('click', () => {
        if (Object.keys(carrito).length === 0) {
          mostrarNotificacion('No hay productos en el carrito', 'error');
          return;
        }
        mostrarNotificacion('Redirigiendo al pago...', 'success');
      });
    }
  }

  // =========================================
  // CARGAR PRODUCTOS
  // =========================================
  
  fetch(jsonUrl)
    .then(respuesta => respuesta.json())
    .then(datos => {
      productosGlobales = datos;
      console.log("JSON local cargado con éxito:", productosGlobales);
      renderizarProductosInicio(productosGlobales);
      renderizarProductosModal(productosGlobales);
      inicializarCarruselArrastrable();
      inicializarFlechas();
      actualizarTodosLosDisplays();
    })
    .catch(error => {
      console.error("Error al cargar el JSON local:", error);
      const productosPrueba = [
        { id: 1, nombre: "Producto de prueba", precio: 10.50, imagen: "", promo: "" }
      ];
      renderizarProductosInicio(productosPrueba);
      renderizarProductosModal(productosPrueba);
    });

 
function cargarTodosLosProductos() {
  fetch(productosCompletosUrl)
    .then(respuesta => respuesta.json())
    .then(datos => {
      // Combinar los productos del catálogo completo con los destacados (productosGlobales)
      // usando un Map para evitar duplicados si tienen el mismo ID
      const mapaProductos = new Map();
      
      // Agregar primero los destacados
      if (Array.isArray(productosGlobales)) {
        productosGlobales.forEach(p => mapaProductos.set(p.id, p));
      }
      
      // Agregar los del catálogo completo
      if (Array.isArray(datos)) {
        datos.forEach(p => mapaProductos.set(p.id, p));
      }
      
      todosLosProductos = Array.from(mapaProductos.values());
      window.todosLosProductosGlobal = todosLosProductos;
      console.log(`Buscador cargado con ${todosLosProductos.length} productos unificados (generales y destacados)`);
    })
    .catch(error => {
      console.error("Error cargando productos para búsqueda:", error);
      todosLosProductos = productosGlobales;
      window.todosLosProductosGlobal = productosGlobales;
    });
}
  cargarTodosLosProductos();

  // =========================================
  // BUSCADOR AVANZADO
  // =========================================

  function mostrarNotificacion(mensaje, tipo) {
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

  function resaltarTexto(texto, busqueda) {
    if (!busqueda) return texto;
    const regex = new RegExp(`(${busqueda.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    return texto.replace(regex, '<mark style="background: #ffeb3b; padding: 0 2px;">$1</mark>');
  }

  function ocultarResultadosBusqueda() {
    const searchResults = document.getElementById('search-results');
    if (searchResults) {
      searchResults.style.display = 'none';
    }
  }

  function mostrarResultadosBusqueda(resultados, busqueda) {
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
      const cantidadSeleccionada = cantidadesBuscador[prod.id] || 0;
      
      return `
        <div class="search-result-item" data-id="${prod.id}" data-nombre="${prod.nombre}" data-precio="${prod.precio}" data-imagen="${prod.imagen}" data-categoria="${prod.categoria}">
          <div class="search-result-imagen" data-link="categoria">
            <img src="${prod.imagen}" alt="${prod.nombre}" onerror="this.src='https://placehold.co/60x60?text=📦'">
          </div>
          <div class="search-result-info">
            <div class="search-result-nombre" data-link="categoria">${resaltarTexto(prod.nombre, busqueda)}</div>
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
    
    document.querySelectorAll('.search-btn-sumar').forEach(btn => {
      btn.removeEventListener('click', handleSumarBuscador);
      btn.addEventListener('click', handleSumarBuscador);
    });
    
    document.querySelectorAll('.search-btn-restar').forEach(btn => {
      btn.removeEventListener('click', handleRestarBuscador);
      btn.addEventListener('click', handleRestarBuscador);
    });
    
    document.querySelectorAll('.search-btn-agregar').forEach(btn => {
      btn.removeEventListener('click', handleAgregarDesdeBusqueda);
      btn.addEventListener('click', handleAgregarDesdeBusqueda);
    });
    
    document.querySelectorAll('[data-link="categoria"]').forEach(element => {
      element.removeEventListener('click', handleNavegarCategoria);
      element.addEventListener('click', handleNavegarCategoria);
    });
  }

  function handleSumarBuscador(e) {
    e.stopPropagation();
    e.preventDefault();
    const id = e.target.getAttribute('data-id');
    cantidadesBuscador[id] = (cantidadesBuscador[id] || 0) + 1;
    const display = document.querySelector(`.search-cantidad-numero[data-id="${id}"]`);
    if (display) display.textContent = cantidadesBuscador[id];
    const inputBusqueda = document.getElementById('input-busqueda');
    if (inputBusqueda) inputBusqueda.focus();
  }

  function handleRestarBuscador(e) {
    e.stopPropagation();
    e.preventDefault();
    const id = e.target.getAttribute('data-id');
    if (cantidadesBuscador[id] && cantidadesBuscador[id] > 0) {
      cantidadesBuscador[id]--;
      const display = document.querySelector(`.search-cantidad-numero[data-id="${id}"]`);
      if (display) display.textContent = cantidadesBuscador[id];
    }
    const inputBusqueda = document.getElementById('input-busqueda');
    if (inputBusqueda) inputBusqueda.focus();
  }

  function handleAgregarDesdeBusqueda(e) {
    e.stopPropagation();
    e.preventDefault();
    const btn = e.target.closest('.search-btn-agregar');
    const item = btn.closest('.search-result-item');
    const id = item.getAttribute('data-id');
    const nombre = item.getAttribute('data-nombre');
    
    let cantidadAAgregar = cantidadesBuscador[id] || 0;
    if (cantidadAAgregar === 0) cantidadAAgregar = 1;
    
    carrito[id] = (carrito[id] || 0) + cantidadAAgregar;
    cantidadesBuscador[id] = 0;
    
    const display = document.querySelector(`.search-cantidad-numero[data-id="${id}"]`);
    if (display) display.textContent = '0';
    
    guardarCarrito();
    mostrarNotificacion(`${cantidadAAgregar} x ${nombre} agregado al carrito`, 'success');
    
    const textoOriginal = btn.innerHTML;
    btn.innerHTML = '✓ Añadido';
    btn.style.backgroundColor = '#2e7d32';
    setTimeout(() => {
      btn.innerHTML = textoOriginal;
      btn.style.backgroundColor = '#ff5500';
    }, 1000);
    
    const inputBusqueda = document.getElementById('input-busqueda');
    if (inputBusqueda) {
      inputBusqueda.focus();
      const texto = inputBusqueda.value.trim();
      if (texto.length >= 2) {
        const resultados = filtrarProductosBusqueda(texto);
        mostrarResultadosBusqueda(resultados, texto);
      }
    }
  }

  function handleNavegarCategoria(e) {
    e.stopPropagation();
    const item = e.target.closest('.search-result-item');
    if (!item) return;
    const id = item.getAttribute('data-id');
    const producto = todosLosProductos.find(p => p.id == id);
    if (producto && producto.categoria) {
      window.location.href = `categoria.html?cat=${producto.categoria}&producto=${id}`;
    }
  }

  function filtrarProductosBusqueda(texto) {
    if (!texto || texto.length < 2) {
      ocultarResultadosBusqueda();
      return [];
    }
    const textoLower = texto.toLowerCase();
    const resultados = todosLosProductos.filter(prod => 
      prod.nombre.toLowerCase().includes(textoLower) ||
      (prod.marca && prod.marca.toLowerCase().includes(textoLower)) ||
      (prod.categoria && prod.categoria.toLowerCase().includes(textoLower))
    );
    return resultados.slice(0, 10);
  }

  function inicializarBuscador() {
    const inputBusqueda = document.getElementById('input-busqueda');
    const searchWrapper = document.querySelector('.search-wrapper');
    if (!inputBusqueda) return;
    
    let timeoutId;
    
    inputBusqueda.addEventListener('input', (e) => {
      clearTimeout(timeoutId);
      const texto = e.target.value.trim();
      if (texto.length < 2) {
        ocultarResultadosBusqueda();
        return;
      }
      timeoutId = setTimeout(() => {
        const resultados = filtrarProductosBusqueda(texto);
        mostrarResultadosBusqueda(resultados, texto);
      }, 300);
    });
    
    document.addEventListener('click', (e) => {
      if (searchWrapper && !searchWrapper.contains(e.target)) {
        ocultarResultadosBusqueda();
      }
    });
    
    inputBusqueda.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        ocultarResultadosBusqueda();
        inputBusqueda.blur();
      }
    });
    
    if (searchWrapper) {
      searchWrapper.addEventListener('click', (e) => {
        e.stopPropagation();
      });
    }
  }

  // =========================================
  // RENDERIZAR PRODUCTOS
  // =========================================

  function renderizarProductosInicio(productos) {
    const contenedor = document.getElementById("contenedor-productos");
    if (!contenedor) {
      console.error("No se encontró el elemento #contenedor-productos");
      return;
    }

    if (!productos || productos.length === 0) {
      contenedor.innerHTML = `<p class="text-muted w-100 text-center py-3">No se encontraron productos disponibles.</p>`;
      return;
    }

    const productosLimitados = productos.slice(0, 12);
    const htmlProductos = productosLimitados.map(prod => generarHTMLTarjeta(prod)).join('');
    contenedor.innerHTML = htmlProductos + htmlProductos;
    
    iniciarEventosCantidad();
    console.log(`Renderizados ${productosLimitados.length} productos en carrusel`);
  }

  function renderizarProductosModal(productos) {
    const contenedorModal = document.getElementById("contenedor-modal-productos");
    if (!contenedorModal) {
      console.error("No se encontró #contenedor-modal-productos");
      return;
    }

    if (!productos || productos.length === 0) {
      contenedorModal.innerHTML = `<p class="text-muted text-center py-3">No hay productos disponibles</p>`;
      return;
    }

    contenedorModal.innerHTML = '';
    
    productos.forEach(prod => {
      const item = document.createElement('div');
      item.className = 'modal-producto-item';
      item.innerHTML = generarHTMLTarjetaHorizontal(prod);
      contenedorModal.appendChild(item);
    });
    
    iniciarEventosCantidad();
    console.log(`Modal cargado con ${productos.length} productos`);
  }

  // =========================================
  // GENERAR HTML DE TARJETAS
  // =========================================

  function generarHTMLTarjeta(prod) {
    const tienePromo = prod.promo && prod.promo.trim() !== "";
    const tieneImagen = prod.imagen && prod.imagen.trim() !== "";
    const cantidadSeleccionada = cantidadesSeleccionadas[prod.id] || 0;
    
    const contenidoImagen = tieneImagen 
      ? `<img src="${prod.imagen}" alt="${prod.nombre}" onerror="this.src='https://placehold.co/180x120?text=📦&font=montserrat'">`
      : `<i class="fa-solid fa-box-open"></i>`;
    
    return `
      <div class="product-card" data-producto-id="${prod.id}">
        <div class="product-image-wrapper">
          ${contenidoImagen}
        </div>
        <div>
          ${tienePromo ? `<span class="promo-badge">${prod.promo}</span>` : '<div class="promo-placeholder"></div>'}
          <h3 class="product-title">${prod.nombre}</h3>
          <p class="product-price">${parseFloat(prod.precio).toFixed(2)}</p>
        </div>
        <div class="cantidad-control">
          <button class="btn-cantidad btn-restar" data-id="${prod.id}">-</button>
          <span class="cantidad-numero" data-id="${prod.id}">${cantidadSeleccionada}</span>
          <button class="btn-cantidad btn-sumar" data-id="${prod.id}">+</button>
        </div>
        <button class="btn-agregar btn-add-cart" data-id="${prod.id}">
          <i class="fa-solid fa-cart-plus me-1"></i> Agregar
        </button>
      </div>
    `;
  }

  function generarHTMLTarjetaHorizontal(prod) {
    const tienePromo = prod.promo && prod.promo.trim() !== "";
    const tieneImagen = prod.imagen && prod.imagen.trim() !== "";
    const cantidadSeleccionada = cantidadesSeleccionadas[prod.id] || 0;
    
    const contenidoImagen = tieneImagen 
      ? `<img src="${prod.imagen}" alt="${prod.nombre}" onerror="this.src='https://placehold.co/70x70?text=📦'">`
      : `<i class="fa-solid fa-box-open fa-2x"></i>`;
    
    return `
      <div class="product-card-horizontal" data-producto-id="${prod.id}">
        <div class="product-image-wrapper-horizontal">
          ${contenidoImagen}
        </div>
        <div class="product-info-horizontal">
          ${tienePromo ? `<span class="promo-badge-horizontal">${prod.promo}</span>` : ''}
          <h3 class="product-title-horizontal">${prod.nombre}</h3>
          <p class="product-price-horizontal">S/ ${parseFloat(prod.precio).toFixed(2)}</p>
        </div>
        <div class="cantidad-control-horizontal">
          <button class="btn-cantidad-horizontal btn-restar" data-id="${prod.id}">-</button>
          <span class="cantidad-numero-horizontal" data-id="${prod.id}">${cantidadSeleccionada}</span>
          <button class="btn-cantidad-horizontal btn-sumar" data-id="${prod.id}">+</button>
        </div>
        <button class="btn-agregar-horizontal btn-add-cart" data-id="${prod.id}">
          <i class="fa-solid fa-cart-plus me-1"></i> Agregar
        </button>
      </div>
    `;
  }

  // =========================================
  // EVENTOS DE CANTIDAD
  // =========================================

  function iniciarEventosCantidad() {
    document.querySelectorAll('.btn-sumar').forEach(btn => {
      btn.removeEventListener('click', handleSumar);
      btn.addEventListener('click', handleSumar);
    });
    
    document.querySelectorAll('.btn-restar').forEach(btn => {
      btn.removeEventListener('click', handleRestar);
      btn.addEventListener('click', handleRestar);
    });
    
    document.querySelectorAll('.btn-sumar-horizontal').forEach(btn => {
      btn.removeEventListener('click', handleSumar);
      btn.addEventListener('click', handleSumar);
    });
    
    document.querySelectorAll('.btn-restar-horizontal').forEach(btn => {
      btn.removeEventListener('click', handleRestar);
      btn.addEventListener('click', handleRestar);
    });
  }

  function handleSumar(e) {
    e.stopPropagation();
    const id = e.target.getAttribute('data-id');
    cantidadesSeleccionadas[id] = (cantidadesSeleccionadas[id] || 0) + 1;
    actualizarCantidadDisplay(id);
  }

  function handleRestar(e) {
    e.stopPropagation();
    const id = e.target.getAttribute('data-id');
    if (cantidadesSeleccionadas[id] && cantidadesSeleccionadas[id] > 0) {
      cantidadesSeleccionadas[id]--;
      actualizarCantidadDisplay(id);
    }
  }

  // =========================================
  // AGREGAR AL CARRITO
  // =========================================

  document.addEventListener("click", (e) => {
    if (e.target.classList.contains("btn-add-cart") || e.target.closest(".btn-add-cart")) {
      const boton = e.target.closest(".btn-add-cart");
      const id = boton.getAttribute('data-id');
      
      let cantidadAAgregar = cantidadesSeleccionadas[id] || 0;
      if (cantidadAAgregar === 0) cantidadAAgregar = 1;
      
      carrito[id] = (carrito[id] || 0) + cantidadAAgregar;
      cantidadesSeleccionadas[id] = 0;
      actualizarCantidadDisplay(id);
      guardarCarrito();

      const textoOriginal = boton.innerHTML;
      boton.innerHTML = "¡Añadido! ✓";
      boton.style.backgroundColor = "#2e7d32";
      
      setTimeout(() => {
        boton.innerHTML = textoOriginal;
        boton.style.backgroundColor = "#212529";
      }, 1000);
    }
  });

  // =========================================
  // CARRUSEL CON ARRASTRE
  // =========================================

  function inicializarCarruselArrastrable() {
    const wrapper = document.getElementById('marquee-wrapper');
    if (!wrapper) return;
    
    let isDragging = false;
    let startX;
    let scrollLeft;
    
    wrapper.addEventListener('mousedown', (e) => {
      isDragging = true;
      startX = e.pageX - wrapper.offsetLeft;
      scrollLeft = wrapper.scrollLeft;
      wrapper.style.cursor = 'grabbing';
    });
    
    wrapper.addEventListener('mouseleave', () => {
      isDragging = false;
      wrapper.style.cursor = 'grab';
    });
    
    wrapper.addEventListener('mouseup', () => {
      isDragging = false;
      wrapper.style.cursor = 'grab';
    });
    
    wrapper.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      e.preventDefault();
      const x = e.pageX - wrapper.offsetLeft;
      const walk = (x - startX) * 1.5;
      wrapper.scrollLeft = scrollLeft - walk;
    });
    
    wrapper.style.cursor = 'grab';
  }

  // =========================================
  // FLECHAS DE NAVEGACIÓN
  // =========================================

  function inicializarFlechas() {
    const wrapper = document.getElementById('marquee-wrapper');
    const flechaIzquierda = document.getElementById('flecha-izquierda');
    const flechaDerecha = document.getElementById('flecha-derecha');
    
    if (!wrapper || !flechaIzquierda || !flechaDerecha) return;
    
    const scrollAmount = 480;
    
    flechaDerecha.addEventListener('click', () => {
      wrapper.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    });
    
    flechaIzquierda.addEventListener('click', () => {
      wrapper.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    });
    
    const toggleFlechas = () => {
      const maxScroll = wrapper.scrollWidth - wrapper.clientWidth;
      flechaIzquierda.style.opacity = wrapper.scrollLeft <= 0 ? '0.5' : '1';
      flechaDerecha.style.opacity = wrapper.scrollLeft >= maxScroll - 10 ? '0.5' : '1';
    };
    
    wrapper.addEventListener('scroll', toggleFlechas);
    toggleFlechas();
  }

  // =========================================
  // CARRUSEL DE MARCAS
  // =========================================

  const marcas = [
    { id: 1, nombre: "Coca Cola", imagen: "img/marcas/coca-cola.png", tamanio: "mediano", descripcion: "Incluye Fanta, Sprite" },
    { id: 2, nombre: "Inca Kola", imagen: "img/marcas/inca-kola.png", tamanio: "mediano", descripcion: "" },
    { id: 3, nombre: "Pepsi", imagen: "img/marcas/pepsi.png", tamanio: "mediano", descripcion: "" },
    { id: 4, nombre: "Nestlé", imagen: "img/marcas/nestle.png", tamanio: "mediano", descripcion: "Incluye D'onofrio, Sublime" },
    { id: 5, nombre: "Gloria", imagen: "img/marcas/gloria.png", tamanio: "mediano", descripcion: "" },
    { id: 6, nombre: "Bimbo", imagen: "img/marcas/bimbo.png", tamanio: "mediano", descripcion: "" },
    { id: 7, nombre: "Lays", imagen: "img/marcas/lays.png", tamanio: "mediano", descripcion: "Incluye Lays, Doritos" },
    { id: 8, nombre: "Arcor", imagen: "img/marcas/arcor.png", tamanio: "mediano", descripcion: "" },
    { id: 9, nombre: "Trident", imagen: "img/marcas/trident.png", tamanio: "pequeno", descripcion: "" }
  ];

  function renderizarCarruselMarcas() {
    const contenedor = document.getElementById("contenedor-marcas");
    if (!contenedor) return;

    const htmlMarcas = marcas.map(marca => {
      let claseTamanio = "";
      if (marca.tamanio === "mediano") claseTamanio = "mediano";
      if (marca.tamanio === "grande") claseTamanio = "grande";
      
      return `
        <div class="marca-imagen" data-marca="${marca.nombre}" data-id="${marca.id}">
          <img src="${marca.imagen}" alt="${marca.nombre}" class="${claseTamanio}" loading="lazy"
            onerror="this.src='https://placehold.co/120x60?text=${marca.nombre}&font=montserrat'">
        </div>
      `;
    }).join('');
    
    contenedor.innerHTML = htmlMarcas + htmlMarcas + htmlMarcas;
  }

  renderizarCarruselMarcas();
  
  // =========================================
  // INICIALIZAR TODO
  // =========================================
  cargarCarrito();
  inicializarBuscador();
  inicializarCarritoUI(); // ← IMPORTANTE: Inicializar el carrito modal
});

// =========================================
// CATEGORÍAS
// =========================================

function inicializarCategorias() {
  const categorias = document.querySelectorAll('.categoria-card');
  
  categorias.forEach(categoria => {
    categoria.addEventListener('click', (e) => {
      if (categoria.tagName === 'A') return;
      
      const nombreCategoria = categoria.querySelector('.categoria-nombre').innerText;
      console.log(`Categoría seleccionada: ${nombreCategoria}`);
      
      categoria.style.transform = 'scale(0.98)';
      setTimeout(() => {
        categoria.style.transform = '';
      }, 200);
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  inicializarCategorias();
});

// =========================================
// ANIMACIONES SCROLL
// =========================================

function iniciarAnimacionesScroll() {
  const elementos = document.querySelectorAll('.titulo-animado, .descripcion-animada, .imagen-animada, .caracteristica');
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.animationPlayState = 'running';
        entry.target.style.opacity = '1';
      }
    });
  }, { threshold: 0.1 });
  
  elementos.forEach(elemento => {
    elemento.style.opacity = '0';
    elemento.style.animationPlayState = 'paused';
    observer.observe(elemento);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  iniciarAnimacionesScroll();
});

// =========================================
// CARRUSEL DE IMÁGENES (SOBRE NOSOTROS)
// =========================================

function inicializarCarruselImagenes() {
  const slides = document.querySelectorAll('.imagen-slide');
  const dots = document.querySelectorAll('.dot');
  let currentSlide = 0;
  let interval;
  
  if (slides.length === 0) return;
  
  function cambiarSlide(index) {
    slides.forEach(slide => slide.classList.remove('active'));
    dots.forEach(dot => dot.classList.remove('active'));
    
    slides[index].classList.add('active');
    dots[index].classList.add('active');
    currentSlide = index;
  }
  
  function siguienteSlide() {
    let next = currentSlide + 1;
    if (next >= slides.length) {
      next = 0;
    }
    cambiarSlide(next);
  }
  
  function iniciarAutoPlay() {
    if (interval) clearInterval(interval);
    interval = setInterval(siguienteSlide, 3000);
  }
  
  function detenerAutoPlay() {
    if (interval) clearInterval(interval);
  }
  
  dots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
      detenerAutoPlay();
      cambiarSlide(index);
      iniciarAutoPlay();
    });
  });
  
  const carruselContainer = document.querySelector('.carrusel-imagenes');
  if (carruselContainer) {
    carruselContainer.addEventListener('mouseenter', detenerAutoPlay);
    carruselContainer.addEventListener('mouseleave', iniciarAutoPlay);
  }
  
  iniciarAutoPlay();
  console.log('Carrusel de imágenes inicializado');
}

document.addEventListener('DOMContentLoaded', () => {
  inicializarCarruselImagenes();
});

// Función para animar el badge del carrito
function animarBadgeCarrito() {
  const badges = document.querySelectorAll('.cart-badge, .badge');
  badges.forEach(badge => {
    badge.classList.add('pulse');
    setTimeout(() => {
      badge.classList.remove('pulse');
    }, 500);
  });
}

// Modificar la función guardarCarrito para incluir la animación
function guardarCarrito() {
  localStorage.setItem('carrito', JSON.stringify(carrito));
  actualizarBadgeCarrito();
  actualizarCarritoModal();
  animarBadgeCarrito(); // ← Agregar esta línea para la animación
}

// También animar cuando se abre el carrito
function abrirCarritoModal() {
  actualizarCarritoModal();
  animarBadgeCarrito(); // ← Animación al abrir
  const modalElement = document.getElementById('carritoModal');
  if (modalElement) {
    const modal = new bootstrap.Modal(modalElement);
    modal.show();
  }
}


// =========================================
// CHECKOUT - FORMULARIO DE PAGO (CORREGIDO)
// =========================================

// Variable global para mantener el carrito y productos en checkout
let carritoCheckout = {};
let productosCheckout = [];

// Función para cargar productos desde las fuentes disponibles
function cargarProductosCheckout() {
  return new Promise((resolve) => {
    // Si ya tenemos el catálogo completo unificado global, usarlo
    if (typeof window.todosLosProductosGlobal !== 'undefined' && window.todosLosProductosGlobal && window.todosLosProductosGlobal.length > 0) {
      productosCheckout = window.todosLosProductosGlobal;
      console.log('Productos checkout cargados desde todosLosProductosGlobal:', productosCheckout.length);
      resolve(productosCheckout);
      return;
    }
    
    // Fallback: cargar AMBOS JSONs para tener el catálogo completo
    console.log('📦 Cargando catálogo completo para checkout (fallback)...');
    Promise.all([
      fetch('/data/productos.json').then(r => r.ok ? r.json() : []),
      fetch('/data/tus-productos.json').then(r => r.ok ? r.json() : [])
    ]).then(([productosGenerales, productosDestacados]) => {
      productosCheckout = [...productosGenerales, ...productosDestacados];
      // También guardar en la variable global para futuras consultas
      window.todosLosProductosGlobal = productosCheckout;
      console.log('Productos checkout cargados (fallback):', productosCheckout.length);
      resolve(productosCheckout);
    }).catch(error => {
      console.error('Error cargando productos para checkout:', error);
      productosCheckout = [];
      resolve(productosCheckout);
    });
  });
}

// Función para sincronizar el carrito antes de usar
function sincronizarCarritoCheckout() {
  // Intentar obtener carrito de diferentes fuentes
  if (typeof carrito !== 'undefined' && carrito && Object.keys(carrito).length > 0) {
    carritoCheckout = JSON.parse(JSON.stringify(carrito));
    console.log('Carrito sincronizado desde variable "carrito":', carritoCheckout);
  } else if (typeof window.carrito !== 'undefined' && window.carrito && Object.keys(window.carrito).length > 0) {
    carritoCheckout = JSON.parse(JSON.stringify(window.carrito));
    console.log('Carrito sincronizado desde window.carrito:', carritoCheckout);
  } else {
    // Intentar recuperar del localStorage
    const carritoStorage = localStorage.getItem('carrito');
    if (carritoStorage) {
      carritoCheckout = JSON.parse(carritoStorage);
      console.log('Carrito sincronizado desde localStorage:', carritoCheckout);
    }
  }
  return carritoCheckout;
}

// Función para obtener un producto por ID
function obtenerProductoPorId(id) {
  // Buscar en productosCheckout (que ahora tiene el catálogo unificado)
  let producto = productosCheckout.find(p => p.id == id);
  
  // Si no, buscar en la variable global window
  if (!producto && typeof window.todosLosProductosGlobal !== 'undefined' && window.todosLosProductosGlobal) {
    producto = window.todosLosProductosGlobal.find(p => p.id == id);
  }
  if (!producto && typeof todosLosProductos !== 'undefined' && todosLosProductos) {
    producto = todosLosProductos.find(p => p.id == id);
  }
  if (!producto && typeof productosGlobales !== 'undefined' && productosGlobales) {
    producto = productosGlobales.find(p => p.id == id);
  }
  
  return producto;
}

async function abrirCheckoutModal() {
  // Cargar productos primero
  await cargarProductosCheckout();
  
  // Sincronizar carrito antes de todo
  sincronizarCarritoCheckout();
  
  // Verificar que haya productos en el carrito
  if (Object.keys(carritoCheckout).length === 0) {
    if (typeof mostrarNotificacion === 'function') {
      mostrarNotificacion('No hay productos en el carrito', 'error');
    } else {
      alert('No hay productos en el carrito');
    }
    return;
  }
  
  // Verificar que exista el modal
  const modalElement = document.getElementById('checkoutModal');
  if (!modalElement) {
    console.error('No se encontró el modal #checkoutModal');
    if (typeof mostrarNotificacion === 'function') {
      mostrarNotificacion('Error al abrir el formulario', 'error');
    }
    return;
  }
  
  // CERRAR EL MODAL DEL CARRITO PRIMERO
  const carritoModalEl = document.getElementById('carritoModal');
  if (carritoModalEl) {
    const carritoModal = bootstrap.Modal.getInstance(carritoModalEl);
    if (carritoModal) {
      carritoModal.hide();
    }
  }
  
  // Actualizar resumen del pedido
  await actualizarResumenPedido();
  
  // Limpiar formulario
  const nombreInput = document.getElementById('checkout-nombre');
  const celularInput = document.getElementById('checkout-celular');
  const pagoSelect = document.getElementById('checkout-pago');
  const comentarioTextarea = document.getElementById('checkout-comentario');
  
  if (nombreInput) nombreInput.value = '';
  if (celularInput) celularInput.value = '';
  if (pagoSelect) pagoSelect.value = '';
  if (comentarioTextarea) comentarioTextarea.value = '';
  
  // Deshabilitar botón de enviar inicialmente
  const btnEnviar = document.getElementById('btn-enviar-pedido');
  if (btnEnviar) btnEnviar.disabled = true;
  
  // Abrir modal de checkout
  try {
    const modal = new bootstrap.Modal(modalElement);
    modal.show();
  } catch (error) {
    console.error('Error al abrir el modal:', error);
  }
}

// Función para regresar al carrito
function regresarAlCarrito() {
  // Cerrar modal de checkout
  const checkoutModalEl = document.getElementById('checkoutModal');
  if (checkoutModalEl) {
    const checkoutModal = bootstrap.Modal.getInstance(checkoutModalEl);
    if (checkoutModal) checkoutModal.hide();
  }
  
  // Abrir modal del carrito nuevamente
  const carritoModalEl = document.getElementById('carritoModal');
  if (carritoModalEl) {
    const carritoModal = new bootstrap.Modal(carritoModalEl);
    carritoModal.show();
  }
}

async function actualizarResumenPedido() {
  const resumenContainer = document.getElementById('resumen-items');
  const totalSpan = document.getElementById('resumen-total-valor');
  
  if (!resumenContainer) return;
  
  // Asegurar que tenemos los productos cargados
  if (productosCheckout.length === 0) {
    await cargarProductosCheckout();
  }
  
  // Sincronizar carrito nuevamente
  sincronizarCarritoCheckout();
  
  let subtotal = 0;
  let itemsHTML = '';
  
  console.log('Actualizando resumen con carrito:', carritoCheckout);
  console.log('Productos disponibles:', productosCheckout.length);
  
  if (Object.keys(carritoCheckout).length === 0) {
    resumenContainer.innerHTML = '<div class="resumen-vacio">No hay productos en el carrito</div>';
    if (totalSpan) totalSpan.textContent = 'S/ 0.00';
    return;
  }
  
  for (let id in carritoCheckout) {
    const cantidad = carritoCheckout[id];
    const producto = obtenerProductoPorId(id);
    
    if (producto) {
      const totalProducto = producto.precio * cantidad;
      subtotal += totalProducto;
      
      itemsHTML += `
        <div class="resumen-item">
          <div class="resumen-item-info">
            <div class="resumen-item-nombre">${producto.nombre}</div>
            <div class="resumen-item-detalle">Cant: ${cantidad} | S/ ${producto.precio.toFixed(2)} c/u</div>
          </div>
          <div class="resumen-item-precio">S/ ${totalProducto.toFixed(2)}</div>
        </div>
      `;
    } else {
      console.warn(`Producto con ID ${id} no encontrado en productosCheckout`);
      itemsHTML += `
        <div class="resumen-item">
          <div class="resumen-item-info">
            <div class="resumen-item-nombre">Cargando producto...</div>
            <div class="resumen-item-detalle">ID: ${id} | Cant: ${cantidad}</div>
          </div>
          <div class="resumen-item-precio">-</div>
        </div>
      `;
    }
  }
  
  resumenContainer.innerHTML = itemsHTML;
  if (totalSpan) totalSpan.textContent = `S/ ${subtotal.toFixed(2)}`;
}

async function generarMensajeWhatsApp() {
  // Asegurar productos cargados
  if (productosCheckout.length === 0) {
    await cargarProductosCheckout();
  }
  
  // Sincronizar carrito antes de generar mensaje
  sincronizarCarritoCheckout();
  
  // Obtener datos del formulario
  const nombre = document.getElementById('checkout-nombre')?.value.trim() || '';
  const celular = document.getElementById('checkout-celular')?.value.trim() || '';
  const metodoPago = document.getElementById('checkout-pago')?.value || '';
  const comentario = document.getElementById('checkout-comentario')?.value.trim() || '';
  
  // Calcular total
  let subtotal = 0;
  let itemsDetalle = '';
  
  console.log('Generando mensaje con carrito:', carritoCheckout);
  
  for (let id in carritoCheckout) {
    const cantidad = carritoCheckout[id];
    const producto = obtenerProductoPorId(id);
    
    if (producto) {
      const totalProducto = producto.precio * cantidad;
      subtotal += totalProducto;
      
      itemsDetalle += `• *${producto.nombre}*%0A`;
      itemsDetalle += `  Cant: ${cantidad} | S/ ${producto.precio.toFixed(2)} c/u | Subt: S/ ${totalProducto.toFixed(2)}%0A`;
    } else {
      console.error(`Producto con ID ${id} NO encontrado`);
      itemsDetalle += `• *Producto ID: ${id}*%0A`;
      itemsDetalle += `  Cant: ${cantidad}%0A`;
    }
  }
  
  // Si no hay items, mostrar mensaje de error
  if (!itemsDetalle) {
    itemsDetalle = `⚠️ *Error: No se encontraron productos*%0A`;
    itemsDetalle += `Por favor, contacta con atención al cliente.%0A`;
  }
  
  // Construir mensaje
  let mensaje = `🛒 *NUEVO PEDIDO - DETODITO* 🛒%0A%0A`;
  mensaje += `👤 *Cliente:* ${nombre || 'No especificado'}%0A`;
  mensaje += `📞 *Celular:* ${celular || 'No especificado'}%0A`;
  mensaje += `📦 *Recojo en tienda*%0A`;
  mensaje += `💳 *Método de pago:* ${metodoPago || 'No especificado'}%0A`;
  mensaje += `%0A`;
  mensaje += `📦 *DETALLE DEL PEDIDO:*%0A`;
  mensaje += `──────────────────────%0A`;
  mensaje += itemsDetalle;
  mensaje += `──────────────────────%0A`;
  mensaje += `💰 *TOTAL A PAGAR:* S/ ${subtotal.toFixed(2)}%0A`;
  mensaje += `%0A`;
  
  if (comentario) {
    mensaje += `📝 *Comentario:* ${comentario}%0A`;
    mensaje += `%0A`;
  }
  
  mensaje += `🙏 *Gracias por tu compra!*%0A`;
  mensaje += `🏪 *Detodito –  Tu tienda de confianza*%0A`;
  mensaje += `📍 *Dirección:* Mercado Ciudad de Dios*%0A`;
  mensaje += `🔗 *Visítanos:* https://detodito-ten.vercel.app/index.html`;
  
  console.log('Mensaje generado correctamente. Total: S/', subtotal);
  console.log('Items en mensaje:', itemsDetalle);
  return mensaje;
}

function inicializarCheckout() {
  // Validar formulario en tiempo real
  const nombreInput = document.getElementById('checkout-nombre');
  const celularInput = document.getElementById('checkout-celular');
  const pagoSelect = document.getElementById('checkout-pago');
  const btnEnviar = document.getElementById('btn-enviar-pedido');
  
  function validarFormulario() {
    const nombreValido = nombreInput?.value.trim().length >= 3;
    const celularValido = celularInput?.value.trim().length >= 9;
    const pagoValido = pagoSelect?.value !== '';
    
    if (btnEnviar) {
      btnEnviar.disabled = !(nombreValido && celularValido && pagoValido);
    }
  }
  
  if (nombreInput) nombreInput.addEventListener('input', validarFormulario);
  if (celularInput) celularInput.addEventListener('input', validarFormulario);
  if (pagoSelect) pagoSelect.addEventListener('change', validarFormulario);
  
  // Botón regresar al carrito
  const btnRegresar = document.getElementById('btn-regresar-carrito');
  if (btnRegresar) {
    btnRegresar.addEventListener('click', regresarAlCarrito);
  }
  
  // Manejar envío del formulario
  const form = document.getElementById('checkout-form');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const nombre = document.getElementById('checkout-nombre')?.value.trim();
      const celular = document.getElementById('checkout-celular')?.value.trim();
      const metodoPago = document.getElementById('checkout-pago')?.value;
      
      if (!nombre || nombre.length < 3) {
        if (typeof mostrarNotificacion === 'function') {
          mostrarNotificacion('Ingrese un nombre válido', 'error');
        }
        return;
      }
      if (!celular || celular.length < 9) {
        if (typeof mostrarNotificacion === 'function') {
          mostrarNotificacion('Ingrese un celular válido (9 dígitos)', 'error');
        }
        return;
      }
      if (!metodoPago) {
        if (typeof mostrarNotificacion === 'function') {
          mostrarNotificacion('Seleccione un método de pago', 'error');
        }
        return;
      }
      
      // Sincronizar carrito antes de enviar
      sincronizarCarritoCheckout();
      
      if (Object.keys(carritoCheckout).length === 0) {
        if (typeof mostrarNotificacion === 'function') {
          mostrarNotificacion('No hay productos en el carrito', 'error');
        }
        return;
      }
      
      const mensaje = await generarMensajeWhatsApp();
      const numeroWhatsApp = '51995777809';
      const url = `https://wa.me/${numeroWhatsApp}?text=${mensaje}`;
      
      window.open(url, '_blank');
      
      // Cerrar modal de checkout
      const checkoutModalEl = document.getElementById('checkoutModal');
      if (checkoutModalEl) {
        const checkoutModal = bootstrap.Modal.getInstance(checkoutModalEl);
        if (checkoutModal) checkoutModal.hide();
      }
      
      if (typeof mostrarNotificacion === 'function') {
        mostrarNotificacion('Pedido enviado correctamente. Serás redirigido a WhatsApp.', 'success');
      }
    });
  }
}

// Modificar el botón de "Continuar" en el carrito
function modificarBotonPagar() {
  const btnPagar = document.getElementById('btn-pagar');
  if (btnPagar) {
    btnPagar.addEventListener('click', (e) => {
      e.preventDefault();
      abrirCheckoutModal();
    });
    console.log('Botón de continuar inicializado correctamente');
  } else {
    console.error('No se encontró el botón #btn-pagar');
  }
}

// Inicializar checkout al cargar la página
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    cargarProductosCheckout();
    inicializarCheckout();
    modificarBotonPagar();
  });
} else {
  cargarProductosCheckout();
  inicializarCheckout();
  modificarBotonPagar();
}