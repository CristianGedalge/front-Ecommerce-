export interface Categoria {
  id: number;
  name: string;
}

export interface Producto {
  id: number;
  name: string;
  category: Categoria;
}

export interface Cliente {
  id: number;
  name: string;
  email: string;
}

export interface ResultadoReporte {
  order_id: number;
  fecha_venta: string;
  total: number;
  estado: string;
  cliente: string;
  producto: string;
  categoria: string;
  cantidad: number;
  subtotal: number;
}

export interface ResumenReporte {
  total_ventas: number;
  total_monto: number;
  total_productos_vendidos: number;
}

export interface ReporteResponse {
  resultados: ResultadoReporte[];
  resumen: ResumenReporte;
}
