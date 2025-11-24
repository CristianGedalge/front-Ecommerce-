import React, { useState, useMemo } from "react";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Download,
  Filter,
  TrendingUp,
  ShoppingCart,
  DollarSign,
  Users,
  Package,
} from "lucide-react";

// Interfaces
interface Order {
  id: number;
  date: string;
  customer: string;
  total: number;
  status: "completado" | "pendiente" | "cancelado";
  category: string;
  payment: "tarjeta" | "efectivo" | "transferencia" | "paypal";
  products: number;
}

interface Filters {
  dateFrom: string;
  dateTo: string;
  status: string;
  category: string;
  payment: string;
  minAmount: string;
  maxAmount: string;
}

interface Metrics {
  totalRevenue: number;
  totalOrders: number;
  avgOrderValue: number;
  totalProducts: number;
  uniqueCustomers: number;
}

interface ChartData {
  name: string;
  value: number;
  [key: string]: string | number; // <-- requerido por Recharts
}

// Datos de ejemplo - Reemplaza con tu API
const mockOrders: Order[] = [
  {
    id: 1,
    date: "2024-01-15",
    customer: "Juan Pérez",
    total: 1250,
    status: "completado",
    category: "Electrónica",
    payment: "tarjeta",
    products: 3,
  },
  {
    id: 2,
    date: "2024-01-16",
    customer: "María García",
    total: 890,
    status: "pendiente",
    category: "Ropa",
    payment: "efectivo",
    products: 2,
  },
  {
    id: 3,
    date: "2024-01-17",
    customer: "Carlos López",
    total: 2100,
    status: "completado",
    category: "Electrónica",
    payment: "tarjeta",
    products: 1,
  },
  {
    id: 4,
    date: "2024-01-18",
    customer: "Ana Martínez",
    total: 650,
    status: "cancelado",
    category: "Hogar",
    payment: "transferencia",
    products: 4,
  },
  {
    id: 5,
    date: "2024-01-19",
    customer: "Luis Rodríguez",
    total: 1800,
    status: "completado",
    category: "Deportes",
    payment: "tarjeta",
    products: 2,
  },
  {
    id: 6,
    date: "2024-01-20",
    customer: "Carmen Díaz",
    total: 950,
    status: "completado",
    category: "Belleza",
    payment: "paypal",
    products: 5,
  },
  {
    id: 7,
    date: "2024-01-21",
    customer: "Pedro Sánchez",
    total: 1450,
    status: "pendiente",
    category: "Electrónica",
    payment: "tarjeta",
    products: 1,
  },
  {
    id: 8,
    date: "2024-01-22",
    customer: "Laura Torres",
    total: 720,
    status: "completado",
    category: "Ropa",
    payment: "efectivo",
    products: 3,
  },
];

const EcommerceReports: React.FC = () => {
  const [filters, setFilters] = useState<Filters>({
    dateFrom: "",
    dateTo: "",
    status: "todos",
    category: "todas",
    payment: "todos",
    minAmount: "",
    maxAmount: "",
  });

  const [showFilters, setShowFilters] = useState<boolean>(true);

  // Filtrar datos
  const filteredData = useMemo<Order[]>(() => {
    return mockOrders.filter((order) => {
      if (filters.dateFrom && order.date < filters.dateFrom) return false;
      if (filters.dateTo && order.date > filters.dateTo) return false;
      if (filters.status !== "todos" && order.status !== filters.status)
        return false;
      if (filters.category !== "todas" && order.category !== filters.category)
        return false;
      if (filters.payment !== "todos" && order.payment !== filters.payment)
        return false;
      if (filters.minAmount && order.total < Number(filters.minAmount))
        return false;
      if (filters.maxAmount && order.total > Number(filters.maxAmount))
        return false;
      return true;
    });
  }, [filters]);

  // Calcular métricas
  const metrics = useMemo<Metrics>(() => {
    const totalRevenue = filteredData.reduce(
      (sum, order) => sum + order.total,
      0
    );
    const avgOrderValue =
      filteredData.length > 0 ? totalRevenue / filteredData.length : 0;
    const totalProducts = filteredData.reduce(
      (sum, order) => sum + order.products,
      0
    );
    const uniqueCustomers = new Set(filteredData.map((o) => o.customer)).size;

    return {
      totalRevenue,
      totalOrders: filteredData.length,
      avgOrderValue,
      totalProducts,
      uniqueCustomers,
    };
  }, [filteredData]);

  // Datos para gráficos
  const categoryData = useMemo<ChartData[]>(() => {
    const grouped = filteredData.reduce<Record<string, number>>(
      (acc, order) => {
        acc[order.category] = (acc[order.category] || 0) + order.total;
        return acc;
      },
      {}
    );
    return Object.entries(grouped).map(([name, value]) => ({ name, value }));
  }, [filteredData]);

  const statusData = useMemo<ChartData[]>(() => {
    const grouped = filteredData.reduce<Record<string, number>>(
      (acc, order) => {
        acc[order.status] = (acc[order.status] || 0) + 1;
        return acc;
      },
      {}
    );
    return Object.entries(grouped).map(([name, value]) => ({ name, value }));
  }, [filteredData]);

  const paymentData = useMemo<ChartData[]>(() => {
    const grouped = filteredData.reduce<Record<string, number>>(
      (acc, order) => {
        acc[order.payment] = (acc[order.payment] || 0) + order.total;
        return acc;
      },
      {}
    );
    return Object.entries(grouped).map(([name, value]) => ({ name, value }));
  }, [filteredData]);

  const COLORS: string[] = [
    "#3b82f6",
    "#10b981",
    "#f59e0b",
    "#ef4444",
    "#8b5cf6",
    "#ec4899",
  ];

  const handleFilterChange = (key: keyof Filters, value: string): void => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const resetFilters = (): void => {
    setFilters({
      dateFrom: "",
      dateTo: "",
      status: "todos",
      category: "todas",
      payment: "todos",
      minAmount: "",
      maxAmount: "",
    });
  };

  const exportToCSV = (): void => {
    const headers = [
      "ID",
      "Fecha",
      "Cliente",
      "Total",
      "Estado",
      "Categoría",
      "Pago",
      "Productos",
    ];
    const rows = filteredData.map((o) => [
      o.id,
      o.date,
      o.customer,
      o.total,
      o.status,
      o.category,
      o.payment,
      o.products,
    ]);
    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `reporte-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  const getStatusColor = (status: Order["status"]): string => {
    switch (status) {
      case "completado":
        return "bg-green-100 text-green-700";
      case "pendiente":
        return "bg-yellow-100 text-yellow-700";
      case "cancelado":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-800 mb-2">
            Reportes de Ventas
          </h1>
          <p className="text-slate-600">Análisis detallado de tu ecommerce</p>
        </div>

        {/* Filtros */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Filter className="text-blue-600" size={24} />
              <h2 className="text-xl font-semibold text-slate-800">Filtros</h2>
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              {showFilters ? "Ocultar" : "Mostrar"}
            </button>
          </div>

          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Fecha desde
                </label>
                <input
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) =>
                    handleFilterChange("dateFrom", e.target.value)
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Fecha hasta
                </label>
                <input
                  type="date"
                  value={filters.dateTo}
                  onChange={(e) => handleFilterChange("dateTo", e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Estado
                </label>
                <select
                  value={filters.status}
                  onChange={(e) => handleFilterChange("status", e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="todos">Todos</option>
                  <option value="completado">Completado</option>
                  <option value="pendiente">Pendiente</option>
                  <option value="cancelado">Cancelado</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Categoría
                </label>
                <select
                  value={filters.category}
                  onChange={(e) =>
                    handleFilterChange("category", e.target.value)
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="todas">Todas</option>
                  <option value="Electrónica">Electrónica</option>
                  <option value="Ropa">Ropa</option>
                  <option value="Hogar">Hogar</option>
                  <option value="Deportes">Deportes</option>
                  <option value="Belleza">Belleza</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Método de pago
                </label>
                <select
                  value={filters.payment}
                  onChange={(e) =>
                    handleFilterChange("payment", e.target.value)
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="todos">Todos</option>
                  <option value="tarjeta">Tarjeta</option>
                  <option value="efectivo">Efectivo</option>
                  <option value="transferencia">Transferencia</option>
                  <option value="paypal">PayPal</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Monto mínimo
                </label>
                <input
                  type="number"
                  value={filters.minAmount}
                  onChange={(e) =>
                    handleFilterChange("minAmount", e.target.value)
                  }
                  placeholder="$0"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Monto máximo
                </label>
                <input
                  type="number"
                  value={filters.maxAmount}
                  onChange={(e) =>
                    handleFilterChange("maxAmount", e.target.value)
                  }
                  placeholder="$∞"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="flex items-end">
                <button
                  onClick={resetFilters}
                  className="w-full px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-medium rounded-lg transition-colors"
                >
                  Limpiar filtros
                </button>
              </div>
            </div>
          )}
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between mb-2">
              <DollarSign size={32} />
              <TrendingUp size={20} />
            </div>
            <p className="text-blue-100 text-sm mb-1">Ingresos Totales</p>
            <p className="text-3xl font-bold">
              ${metrics.totalRevenue.toLocaleString()}
            </p>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between mb-2">
              <ShoppingCart size={32} />
            </div>
            <p className="text-green-100 text-sm mb-1">Total Órdenes</p>
            <p className="text-3xl font-bold">{metrics.totalOrders}</p>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between mb-2">
              <DollarSign size={32} />
            </div>
            <p className="text-purple-100 text-sm mb-1">Ticket Promedio</p>
            <p className="text-3xl font-bold">
              ${metrics.avgOrderValue.toFixed(0)}
            </p>
          </div>

          <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between mb-2">
              <Package size={32} />
            </div>
            <p className="text-orange-100 text-sm mb-1">Productos Vendidos</p>
            <p className="text-3xl font-bold">{metrics.totalProducts}</p>
          </div>

          <div className="bg-gradient-to-br from-pink-500 to-pink-600 rounded-xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between mb-2">
              <Users size={32} />
            </div>
            <p className="text-pink-100 text-sm mb-1">Clientes Únicos</p>
            <p className="text-3xl font-bold">{metrics.uniqueCustomers}</p>
          </div>
        </div>

        {/* Gráficos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">
              Ventas por Categoría
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">
              Estado de Órdenes
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
               
                    


                  
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                      name={entry.name}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 lg:col-span-2">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">
              Ingresos por Método de Pago
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={paymentData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" />
                <Tooltip />
                <Bar dataKey="value" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Tabla de datos */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-800">
              Detalle de Órdenes
            </h3>
            <button
              onClick={exportToCSV}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
            >
              <Download size={18} />
              Exportar CSV
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                    ID
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                    Fecha
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                    Cliente
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                    Categoría
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                    Pago
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                    Estado
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-semibold text-slate-700">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((order) => (
                  <tr
                    key={order.id}
                    className="border-b border-slate-100 hover:bg-slate-50"
                  >
                    <td className="py-3 px-4 text-sm text-slate-600">
                      #{order.id}
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-600">
                      {order.date}
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-600">
                      {order.customer}
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-600">
                      {order.category}
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-600 capitalize">
                      {order.payment}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm font-semibold text-slate-800 text-right">
                      ${order.total.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredData.length === 0 && (
            <div className="text-center py-12 text-slate-500">
              No se encontraron órdenes con los filtros aplicados
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EcommerceReports;
