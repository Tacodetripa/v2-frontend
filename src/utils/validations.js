// src/utils/validations.js

// Validación de productos
export const validateProducto = (data, isEdit = false) => {
  const errors = {};

  // Código (solo requerido en creación)
  if (!isEdit) {
    if (!data.codigo || data.codigo.trim() === '') {
      errors.codigo = 'El código es obligatorio';
    } else if (data.codigo.length > 50) {
      errors.codigo = 'El código no puede exceder 50 caracteres';
    } else if (!/^[a-zA-Z0-9-_]+$/.test(data.codigo)) {
      errors.codigo = 'El código solo puede contener letras, números, guiones y guiones bajos';
    }
  }

  // Nombre
  if (!data.nombre || data.nombre.trim() === '') {
    errors.nombre = 'El nombre es obligatorio';
  } else if (data.nombre.length < 3) {
    errors.nombre = 'El nombre debe tener al menos 3 caracteres';
  } else if (data.nombre.length > 200) {
    errors.nombre = 'El nombre no puede exceder 200 caracteres';
  }

  // Unidad
  if (!data.unidad || data.unidad.trim() === '') {
    errors.unidad = 'La unidad es obligatoria';
  } else if (data.unidad.length > 20) {
    errors.unidad = 'La unidad no puede exceder 20 caracteres';
  }

  // Stock Mínimo
  if (data.stockMinimo === '' || data.stockMinimo === null || data.stockMinimo === undefined) {
    errors.stockMinimo = 'El stock mínimo es obligatorio';
  } else {
    const stockMin = parseFloat(data.stockMinimo);
    if (isNaN(stockMin)) {
      errors.stockMinimo = 'El stock mínimo debe ser un número válido';
    } else if (stockMin < 0) {
      errors.stockMinimo = 'El stock mínimo no puede ser negativo';
    } else if (stockMin > 999999999) {
      errors.stockMinimo = 'El stock mínimo es demasiado grande';
    }
  }

  // Stock Actual
  if (data.stockActual === '' || data.stockActual === null || data.stockActual === undefined) {
    errors.stockActual = 'El stock actual es obligatorio';
  } else {
    const stockAct = parseFloat(data.stockActual);
    if (isNaN(stockAct)) {
      errors.stockActual = 'El stock actual debe ser un número válido';
    } else if (stockAct < 0) {
      errors.stockActual = 'El stock actual no puede ser negativo';
    } else if (stockAct > 999999999) {
      errors.stockActual = 'El stock actual es demasiado grande';
    }
  }

  // Descripción (opcional)
  if (data.descripcion && data.descripcion.length > 500) {
    errors.descripcion = 'La descripción no puede exceder 500 caracteres';
  }

  // Categoría (opcional)
  if (data.categoria && data.categoria.length > 100) {
    errors.categoria = 'La categoría no puede exceder 100 caracteres';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// Validación de movimientos
export const validateMovimiento = (data) => {
  const errors = {};

  // Tipo
  if (!data.tipo || !['ENTRADA', 'SALIDA'].includes(data.tipo)) {
    errors.tipo = 'Debe seleccionar un tipo de movimiento válido';
  }

  // Producto
  if (!data.productoId || data.productoId === '') {
    errors.productoId = 'Debe seleccionar un producto';
  }

  // Cantidad
  if (data.cantidad === '' || data.cantidad === null || data.cantidad === undefined) {
    errors.cantidad = 'La cantidad es obligatoria';
  } else {
    const cant = parseFloat(data.cantidad);
    if (isNaN(cant)) {
      errors.cantidad = 'La cantidad debe ser un número válido';
    } else if (cant <= 0) {
      errors.cantidad = 'La cantidad debe ser mayor a 0';
    } else if (cant > 999999999) {
      errors.cantidad = 'La cantidad es demasiado grande';
    }
  }

  // Referencia (opcional)
  if (data.referencia && data.referencia.length > 200) {
    errors.referencia = 'La referencia no puede exceder 200 caracteres';
  }

  // Responsable (opcional)
  if (data.responsable && data.responsable.length > 100) {
    errors.responsable = 'El responsable no puede exceder 100 caracteres';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// Validación de proveedores
export const validateProveedor = (data) => {
  const errors = {};

  // Nombre
  if (!data.nombre || data.nombre.trim() === '') {
    errors.nombre = 'El nombre es obligatorio';
  } else if (data.nombre.length < 3) {
    errors.nombre = 'El nombre debe tener al menos 3 caracteres';
  } else if (data.nombre.length > 200) {
    errors.nombre = 'El nombre no puede exceder 200 caracteres';
  }

  // Teléfono (opcional pero con formato)
  if (data.telefono && data.telefono.trim() !== '') {
    if (data.telefono.length > 20) {
      errors.telefono = 'El teléfono no puede exceder 20 caracteres';
    } else if (!/^[\d\s\-\+\(\)]+$/.test(data.telefono)) {
      errors.telefono = 'El teléfono solo puede contener números, espacios, guiones, paréntesis y +';
    }
  }

  // Contacto (opcional)
  if (data.contacto && data.contacto.length > 100) {
    errors.contacto = 'El contacto no puede exceder 100 caracteres';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// Validación de clientes (misma que proveedores)
export const validateCliente = validateProveedor;

// Función helper para mostrar errores
export const getFirstError = (errors) => {
  const firstKey = Object.keys(errors)[0];
  return errors[firstKey];
};