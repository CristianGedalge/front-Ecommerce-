import { http } from "./http";
import type { ReporteResponse } from "../types/reporte";

export interface FiltrosReporte {
  fechaInicio?: string;
  fechaFin?: string;
  categoryId?: string;
  productoId?: string;
  customerId?: string;
  estado?: string;
}

export const getReporteFiltrado = async (
  filtros: FiltrosReporte
): Promise<ReporteResponse> => {
  const params = new URLSearchParams();

  Object.entries(filtros).forEach(([key, value]) => {
    if (value) params.append(key, value);
  });

  const { data } = await http.get<ReporteResponse>(
    "/api/v1/reportes/filtros",
    { params }
  );

  return data;
};
