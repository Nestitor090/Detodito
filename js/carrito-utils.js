// carrito-utils.js - Compartido entre todas las páginas
window.carritoUtils = window.carritoUtils || {};

// Función unificada para obtener el catálogo completo
window.carritoUtils.getCatalogoCompleto = function() {
  return window.todosLosProductosGlobal || [];
};

// Función unificada para actualizar el modal
window.carritoUtils.actualizarModalCarrito = function(carrito) {
  // Aquí puedes poner la lógica común
  const catalogo = window.carritoUtils.getCatalogoCompleto();
  // ... resto de la lógica
};