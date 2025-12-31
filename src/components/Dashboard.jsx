import React, { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const Dashboard = () => {
    const [stats, setStats] = useState({
        totalSales: 0,
        pendingOrders: 0,
        deliveredToday: 0,
        lowStockItems: 0
    })

    useEffect(() => {
        const fetchStats = async () => {
            // Hoy a las 00:00
            const today = new Date()
            today.setHours(0, 0, 0, 0)

            const { data: orders } = await supabase.from('orders').select('total, status, delivery_date')
            const { data: products } = await supabase.from('products').select('stock')

            if (orders) {
                const total = orders.filter(o => o.status === 'completed').reduce((acc, o) => acc + o.total, 0)
                const pending = orders.filter(o => o.status === 'pending').length
                const delivered = orders.filter(o => o.status === 'completed' && new Date(o.delivery_date) >= today).length

                setStats(prev => ({
                    ...prev,
                    totalSales: total,
                    pendingOrders: pending,
                    deliveredToday: delivered
                }))
            }

            if (products) {
                const lowStock = products.filter(p => p.stock < 10).length
                setStats(prev => ({ ...prev, lowStockItems: lowStock }))
            }
        }

        fetchStats()
    }, [])

    const StatCard = ({ title, value, icon, subtext, color }) => (
        <div className="bakery-card group relative">
            <div className="bakery-card-header !bg-[#3182ce] !py-3">
                <p className="text-[9px] font-black text-white/80 uppercase tracking-[0.2em]">{title}</p>
                <span className="text-xl">{icon}</span>
            </div>
            <div className="bakery-card-body !bg-white">
                <h3 className="text-3xl font-black text-[#2d3748] tracking-tighter">
                    {typeof value === 'number' && title.includes('Ventas') ? `${value.toFixed(2)}€` : value}
                </h3>
                <div className="flex items-center gap-2 mt-3">
                    <span className="h-2 w-2 rounded-full animate-pulse" style={{ backgroundColor: color }} />
                    <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">{subtext}</p>
                </div>
            </div>
        </div>
    )

    return (
        <div className="space-y-10 animate-fade-in">
            {/* Header / Bienvenida */}
            <div className="flex items-center justify-between bg-[#3182ce]/10 p-10 rounded-3xl border border-white/10 relative overflow-hidden">
                <div className="relative z-10">
                    <h1 className="text-4xl font-black text-white tracking-tighter uppercase mb-2">¡Hola, Javier! 👋</h1>
                    <p className="text-white/60 font-medium">Panel de control unificado: Resumen operativo del obrador.</p>
                </div>
                <div className="text-8xl opacity-10 select-none absolute -right-4 -bottom-4 font-black italic text-white uppercase tracking-tighter">STOCK</div>
            </div>

            {/* Grid de Estadísticas */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8">
                <StatCard
                    title="Ventas Totales"
                    value={stats.totalSales}
                    icon="💰"
                    subtext="Ingresos globales"
                    color="#f6ad55"
                />
                <StatCard
                    title="Pedidos Pendientes"
                    value={stats.pendingOrders}
                    icon="📋"
                    subtext="Por producir"
                    color="#ecc94b"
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
                    <div className="bakery-card-header">
                        <span className="text-xs uppercase tracking-widest">📈 Tendencia de Inventario</span>
                        <span className="badge-success">Tiempo Real</span>
                    </div>
                    <div className="bakery-card-body h-full flex flex-col justify-center items-center opacity-30">
                        <span className="text-6xl mb-4">📊</span>
                        <p className="font-black uppercase tracking-widest text-[#2d3748]">Visualización en desarrollo</p>
                    </div>
                </div>
                <div className="bakery-card h-[400px]">
                    <div className="bakery-card-header !bg-[#2c5282]">
                        <span className="text-xs uppercase tracking-widest">🔔 Actividad</span>
                    </div>
                    <div className="bakery-card-body h-full flex flex-col justify-center items-center opacity-30">
                        <span className="text-6xl mb-4">📋</span>
                        <p className="font-black uppercase tracking-widest text-[#2d3748]">Historial Logístico</p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Dashboard
