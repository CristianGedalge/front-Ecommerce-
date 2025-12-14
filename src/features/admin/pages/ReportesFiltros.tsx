import { useEffect, useState } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

// ──────────── Interfaces ────────────
interface Categoria {
  id: number;
  name: string;
}

interface Producto {
  id: number;
  name: string;
  category: { id: number; name: string };
}

interface Cliente {
  id: number;
  name: string;
  email: string;
}

interface Resultado {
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

export default function ReportesFiltros() {

  // ──────────── Estados ────────────
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [categoriaId, setCategoriaId] = useState("");
  const [productoId, setProductoId] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [estado, setEstado] = useState("");

  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);

  const [resultados, setResultados] = useState<Resultado[]>([]);
  const [resumen, setResumen] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // ──────────── Cargar datos base ────────────
  useEffect(() => {
    axios.get("https://backen-shopealo-production.up.railway.app/api/v1/category")
      .then(res => setCategorias(res.data));

    axios.get("https://backen-shopealo-production.up.railway.app/api/v1/product")
      .then(res => setProductos(res.data));

    axios.get("https://backen-shopealo-production.up.railway.app/api/v1/usuario")
      .then(res => setClientes(res.data));
  }, []);

  // ──────────── BUSCAR REPORTE ────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const params = new URLSearchParams();

      if (fechaInicio) params.append("fechaInicio", fechaInicio);
      if (fechaFin) params.append("fechaFin", fechaFin);
      if (categoriaId) params.append("categoryId", categoriaId);
      if (productoId) params.append("productoId", productoId);
      if (customerId) params.append("customerId", customerId);
      if (estado) params.append("estado", estado);

      const res = await axios.get(
        "https://backen-shopealo-production.up.railway.app/api/v1/reportes/filtros",
        { params }
      );

      setResultados(res.data.resultados);
      setResumen(res.data.resumen);

    } catch (error) {
      console.error(error);
      setResultados([]);
      setResumen(null);
    }

    setLoading(false);
  };

  // ──────────── Exportar CSV ────────────
  const exportCSV = () => {
    const headers = [
      "Orden","Fecha","Cliente","Producto",
      "Categoría","Cantidad","Subtotal","Estado"
    ];

    const rows = resultados.map(r => [
      r.order_id,
      new Date(r.fecha_venta).toLocaleDateString(),
      r.cliente,
      r.producto,
      r.categoria,
      r.cantidad,
      r.subtotal,
      r.estado
    ]);

    let csvContent = "data:text/csv;charset=utf-8,\uFEFF";
    csvContent += headers.join(",") + "\n";
    rows.forEach(row => { csvContent += row.join(",") + "\n"; });

    const link = document.createElement("a");
    link.href = encodeURI(csvContent);
    link.download = "reporte.csv";
    link.click();
  };

  // ──────────── Exportar EXCEL ────────────
  const exportExcel = () => {
    const data = resultados.map(r => ({
      Orden: r.order_id,
      Fecha: new Date(r.fecha_venta).toLocaleDateString(),
      Cliente: r.cliente,
      Producto: r.producto,
      Categoria: r.categoria,
      Cantidad: r.cantidad,
      Subtotal: r.subtotal,
      Estado: r.estado
    }));

    const sheet = XLSX.utils.json_to_sheet(data);
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet, "Reporte");

    XLSX.writeFile(book, "reporte.xlsx");
  };

  // ──────────── Exportar PDF ────────────
  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Reporte de Ventas", 14, 15);

    const tableData = resultados.map(r => [
      r.order_id,
      new Date(r.fecha_venta).toLocaleDateString(),
      r.cliente,
      r.producto,
      r.categoria,
      r.cantidad,
      r.subtotal,
      r.estado
    ]);

    autoTable(doc, {
      head: [[
        "Orden","Fecha","Cliente","Producto",
        "Categoría","Cantidad","Subtotal","Estado"
      ]],
      body: tableData,
      startY: 20
    });

    doc.save("reporte.pdf");
  };

//.------------------------------------------------

const limpiarFiltros = () => {
  setFechaInicio("");
  setFechaFin("");
  setCategoriaId("");
  setProductoId("");
  setCustomerId("");
  setEstado("");

  setResultados([]);
  setResumen(null);
};








  // ──────────── UI ────────────
  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold mb-6 text-gray-800">
        📊 Reporte de Ventas por Filtros
      </h2>

      {/* FORMULARIO */}
      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-xl rounded-lg p-6 grid gap-4 max-w-xl border border-gray-200"
      >
        {/* Fecha Inicio */}
        <div>
          <label className="block font-semibold text-gray-700 mb-1">
            Fecha Inicio
          </label>
          <input
            type="date"
            value={fechaInicio}
            onChange={(e) => setFechaInicio(e.target.value)}
            required
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>

        {/* Fecha Fin */}
        <div>
          <label className="block font-semibold text-gray-700 mb-1">
            Fecha Fin
          </label>
          <input
            type="date"
            value={fechaFin}
            onChange={(e) => setFechaFin(e.target.value)}
            required
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>

        {/* Categoría */}
        <div>
          <label className="block font-semibold text-gray-700 mb-1">
            Categoría
          </label>
          <select
            value={categoriaId}
            onChange={(e) => setCategoriaId(e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
          >
            <option value="">-- Todas --</option>
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Producto */}
        <div>
          <label className="block font-semibold text-gray-700 mb-1">
            Producto
          </label>
          <select
            value={productoId}
            onChange={(e) => setProductoId(e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
          >
            <option value="">-- Todos --</option>
            {productos.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} — ({p.category.name})
              </option>
            ))}
          </select>
        </div>

        {/* Cliente */}
        <div>
          <label className="block font-semibold text-gray-700 mb-1">
            Cliente
          </label>
          <select
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
          >
            <option value="">-- Todos --</option>
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} — {c.email}
              </option>
            ))}
          </select>
        </div>

        {/* Estado */}
        <div>
          <label className="block font-semibold text-gray-700 mb-1">
            Estado
          </label>
          <select
            value={estado}
            onChange={(e) => setEstado(e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
          >
            <option value="">-- Todos --</option>
            <option value="PAGADO">PAGADO</option>
            <option value="EN_CAMINO">EN_CAMINO</option>
            <option value="ENTREGADO">ENTREGADO</option>
          </select>
        </div>

        {/* BOTÓN */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg shadow"
        >
          {loading ? "Cargando..." : "Generar Reporte"}
        </button>

        <button
          type="button"
          onClick={limpiarFiltros}
          className="w-full bg-gray-500 hover:bg-gray-600 text-white font-semibold py-2 rounded-lg shadow-md transition"
        >
          Limpiar Filtros
        </button>
      </form>

      {/* BOTONES DE EXPORTACIÓN */}
      {resultados.length > 0 && (
        <div className="flex gap-4 mt-6">
          <button
            onClick={exportPDF}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg shadow"
          >
            Exportar PDF
          </button>

          <button
            onClick={exportExcel}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg shadow"
          >
            Exportar Excel
          </button>

          <button
            onClick={exportCSV}
            className="bg-gray-700 hover:bg-gray-800 text-white px-4 py-2 rounded-lg shadow"
          >
            Exportar CSV
          </button>
        </div>
      )}

      {/* RESUMEN */}
      {resumen && (
        <div className="bg-gray-100 p-4 mt-6 rounded shadow max-w-lg">
          <h3 className="text-lg font-semibold">Resumen General</h3>
          <p>
            Total ventas: <strong>{resumen.total_ventas}</strong>
          </p>
          <p>
            Total monto: <strong>{resumen.total_monto} Bs</strong>
          </p>
          <p>
            Productos vendidos:{" "}
            <strong>{resumen.total_productos_vendidos}</strong>
          </p>
        </div>
      )}

      {/* TABLA */}
      <h3 className="text-xl font-semibold mt-8 text-gray-800">Resultados</h3>

      {resultados.length === 0 ? (
        <p className="text-gray-500 mt-2">No hay datos.</p>
      ) : (
        <div className="overflow-x-auto mt-4">
          <table className="min-w-full bg-white border border-gray-300 shadow-md rounded-lg">
            <thead className="bg-gray-100">
              <tr>
                <th className="border px-4 py-2">Orden</th>
                <th className="border px-4 py-2">Fecha</th>
                <th className="border px-4 py-2">Cliente</th>
                <th className="border px-4 py-2">Producto</th>
                <th className="border px-4 py-2">Categoría</th>
                <th className="border px-4 py-2">Cantidad</th>
                <th className="border px-4 py-2">Subtotal</th>
                <th className="border px-4 py-2">Estado</th>
              </tr>
            </thead>

            <tbody>
              {resultados.map((r) => (
                <tr key={r.order_id} className="hover:bg-gray-50">
                  <td className="border px-4 py-2">{r.order_id}</td>
                  <td className="border px-4 py-2">
                    {new Date(r.fecha_venta).toLocaleDateString()}
                  </td>
                  <td className="border px-4 py-2">{r.cliente}</td>
                  <td className="border px-4 py-2">{r.producto}</td>
                  <td className="border px-4 py-2">{r.categoria}</td>
                  <td className="border px-4 py-2">{r.cantidad}</td>
                  <td className="border px-4 py-2">{r.subtotal} Bs</td>
                  <td className="border px-4 py-2">{r.estado}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
