import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

// Mapeador de categorías para agrupar productos sin campo explícito en DB
const mapToCategory = (productName) => {
    const name = productName.toLowerCase()
    if (name.includes('roscón')) return 'Roscones'
    if (name.includes('masa') || name.includes('pan') || name.includes('bollo')) return 'Masas'
    if (name.includes('pastel') || name.includes('empanada') || name.includes('pizza')) return 'Salado'
    return 'General'
}

export const useProductionMap = (onToast) => {
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')

    const fetchProductionData = async () => {
        try {
            setLoading(true)
            const { data, error } = await supabase
                .from('orders')
                .select(`
                    delivery_date,
                    order_items (
                        quantity,
                        flavor,
                        products ( name )
                    )
                `)
                .eq('status', 'pending')
                .order('delivery_date', { ascending: true })

            if (error) throw error
            setOrders(data || [])
        } catch (error) {
            console.error('Error:', error)
            onToast?.('Error al sincronizar producción', 'error')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchProductionData()
    }, [])

    // Lógica de Doble Agrupación: Fecha -> Categoría -> Item Consolidado
    const groupedData = orders.reduce((acc, order) => {
        const date = order.delivery_date || 'Sin Fecha'
        if (!acc[date]) acc[date] = { categories: {}, dayTotal: 0 }

        order.order_items?.forEach(item => {
            const productName = item.products?.name || 'Desconocido'
            const category = mapToCategory(productName)
            const flavor = item.flavor || 'Sin Relleno'
            const key = `${productName}|${flavor}`

            if (!acc[date].categories[category]) {
                acc[date].categories[category] = { items: {}, catTotal: 0 }
            }

            if (!acc[date].categories[category].items[key]) {
                acc[date].categories[category].items[key] = {
                    name: productName,
                    flavor: flavor,
                    quantity: 0
                }
            }

            acc[date].categories[category].items[key].quantity += item.quantity
            acc[date].categories[category].catTotal += item.quantity
            acc[date].dayTotal += item.quantity
        })
        return acc
    }, {})

    const sortedDates = Object.keys(groupedData).sort()

    // Estilos de Alerta por Volumen
    const getQtyColor = (qty) => {
        if (qty >= 50) return 'text-red-600'
        if (qty >= 11) return 'text-orange-500'
        return 'text-slate-800'
    }

    return {
        orders,
        loading,
        searchTerm,
        setSearchTerm,
        groupedData,
        sortedDates,
        getQtyColor,
        fetchProductionData
    }
}
