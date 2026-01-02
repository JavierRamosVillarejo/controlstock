import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export const useDashboard = () => {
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

    return { stats }
}
