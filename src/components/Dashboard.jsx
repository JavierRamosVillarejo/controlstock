import React from 'react'
import { useDashboard } from '../hooks/useDashboard'

const Dashboard = () => {
    const { stats } = useDashboard()

    const StatCard = ({ title, value, icon, subtext, color }) => (
        <div className="bakery-card group relative">
            <div className="bakery-card-header !bg-[#C05621] !py-3">
                <p className="text-[9px] font-black text-white/90 uppercase tracking-[0.2em]">{title}</p>
                <span className="text-xl">{icon}</span>
            </div>
            <div className="bakery-card-body !bg-white">
                <h3 className="text-3xl font-black text-[#4A403A] tracking-tighter">
                    {typeof value === 'number' && title.includes('Ventas') ? `${value.toFixed(2)}€` : value}
                </h3>
                <div className="flex items-center gap-2 mt-3">
                    <span className="h-2 w-2 rounded-full animate-pulse" style={{ backgroundColor: color }} />
                    <p className="text-[9px] text-[#8C7E76] font-bold uppercase tracking-widest">{subtext}</p>
                </div>
            </div>
        </div>
    )

    return (
        <div className="space-y-10 animate-fade-in">
            {/* Header / Bienvenida */}
            <div className="flex items-center justify-between bg-[#C05621]/5 p-10 rounded-3xl border border-[#C05621]/10 relative overflow-hidden backdrop-blur-md">
                <div className="relative z-10">
                    <h1 className="text-4xl font-black text-[#C05621] tracking-tighter uppercase mb-2">¡Hola, Javier! 👋</h1>
                    <p className="text-[#8C7E76] font-medium">Panel de control unificado: Resumen operativo del obrador.</p>
                </div>
                <div className="text-8xl opacity-[0.03] select-none absolute -right-4 -bottom-4 font-black italic text-[#4A403A] uppercase tracking-tighter">FORTUNA</div>
            </div>

            {/* Grid de Estadísticas */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8">
                <StatCard
                    title="Ventas Totales"
                    value={stats.totalSales}
                    icon="💰"
                    subtext="Ingresos globales"
                    color="#D69E2E"
                />
                <StatCard
                    title="Pedidos Pendientes"
                    value={stats.pendingOrders}
                    icon="📋"
                    subtext="Por producir"
                    color="#4A403A"
                />
                <StatCard
                    title="Entregas Hoy"
                    value={stats.deliveredToday}
                    icon="🚚"
                    subtext="Ruta del día"
                    color="#48bb78"
                />
                <StatCard
                    title="Stock Crítico"
                    value={stats.lowStockItems}
                    icon="⚠️"
                    subtext="Reponer urgente"
                    color="#f56565"
                />
            </div>

            {/* Fila Inferior: Gráficos / Listas Rápidas */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-10">
                <div className="lg:col-span-2 bakery-card h-[400px]">
                    <div className="bakery-card-header !bg-[#4A403A]">
                        <span className="text-xs uppercase tracking-widest text-white">📈 Tendencia de Inventario</span>
                        <span className="badge-success">Tiempo Real</span>
                    </div>
                    <div className="bakery-card-body h-full flex flex-col justify-center items-center opacity-30">
                        <span className="text-6xl mb-4">📊</span>
                        <p className="font-black uppercase tracking-widest text-[#4A403A]">Visualización en desarrollo</p>
                    </div>
                </div>
                <div className="bakery-card h-[400px]">
                    <div className="bakery-card-header !bg-[#C05621]">
                        <span className="text-xs uppercase tracking-widest text-white">🔔 Actividad</span>
                    </div>
                    <div className="bakery-card-body h-full flex flex-col justify-center items-center opacity-30">
                        <span className="text-6xl mb-4">📋</span>
                        <p className="font-black uppercase tracking-widest text-[#4A403A]">Historial Logístico</p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Dashboard
