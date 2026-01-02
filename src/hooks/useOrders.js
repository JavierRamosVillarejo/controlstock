import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export const useOrders = (onToast) => {
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [expandedOrder, setExpandedOrder] = useState(null)
    const [filters, setFilters] = useState({
        name: '',
        product: '',
        flavor: '',
        delivery: 'all' // 'all', 'pickup', 'delivery'
    })
    const [filter, setFilter] = useState('pending') // Default a Pendientes
    const [showCompleted, setShowCompleted] = useState(false)
    const [showFilters, setShowFilters] = useState(false) // Toggle Filters
    const [isOrderModalOpen, setIsOrderModalOpen] = useState(false)
    const [orderToEdit, setOrderToEdit] = useState(null)

    const fetchOrders = async () => {
        try {
            setLoading(true)
            const { data, error } = await supabase
                .from('orders')
                .select(`
                    *,
                    order_items (
                        quantity,
                        price,
                        flavor,
                        product_id,
                        products (
                            name
                        )
                    )
                `)
                .order('delivery_date', { ascending: true })

            if (error) throw error
            setOrders(data || [])
        } catch (error) {
            console.error('Error fetching orders:', error)
            onToast('Error al cargar pedidos', 'error')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchOrders()
    }, [])

    // Derivar opciones únicas para los selectores de filtros
    const productOptions = Array.from(new Set(orders.flatMap(o => o.order_items?.map(i => i.products?.name)).filter(Boolean)))
    const flavorOptions = Array.from(new Set(orders.flatMap(o => o.order_items?.map(i => i.flavor)).filter(Boolean)))

    const filteredOrders = orders.filter(order => {
        // Lógica de Estado: Pestañas + Toggle showCompleted
        let matchStatus = false
        if (filter === 'all') matchStatus = true
        else if (filter === 'pending') matchStatus = order.status === 'pending' || (showCompleted && order.status === 'completed')
        else if (filter === 'completed') matchStatus = order.status === 'completed'

        // Filtros Avanzados
        const matchName = !filters.name ||
            order.customer_name?.toLowerCase().includes(filters.name.toLowerCase()) ||
            order.customer_phone?.includes(filters.name)

        const matchProduct = !filters.product ||
            order.order_items?.some(i => i.products?.name === filters.product)

        const matchFlavor = !filters.flavor ||
            order.order_items?.some(i => i.flavor === filters.flavor)

        const orderDelivery = order.delivery_type || 'pickup'
        const matchDelivery = filters.delivery === 'all' || orderDelivery === filters.delivery

        return matchStatus && matchName && matchProduct && matchFlavor && matchDelivery
    })

    const updateStatus = async (orderId, newStatus) => {
        const { error } = await supabase
            .from('orders')
            .update({ status: newStatus })
            .eq('id', orderId)

        if (!error) {
            onToast(newStatus === 'completed' ? '✅ Pedido Completado' : '↺ Pedido Pendiente', 'success')
            fetchOrders()
        } else {
            onToast('Error al actualizar: ' + error.message, 'error')
        }
    }

    const deleteOrder = async (order) => {
        if (!confirm('¿Estás seguro de que quieres eliminar este pedido? El stock se devolverá al inventario.')) return

        try {
            setLoading(true)
            if (order.order_items) {
                // Return stock
                for (const item of order.order_items) {
                    const { data: product } = await supabase
                        .from('products')
                        .select('stock')
                        .eq('id', item.product_id)
                        .single()

                    if (product) {
                        await supabase
                            .from('products')
                            .update({ stock: product.stock + item.quantity })
                            .eq('id', item.product_id)
                    }
                }
            }
            const { error } = await supabase.from('orders').delete().eq('id', order.id)
            if (error) throw error
            onToast('Pedido eliminado y stock recuperado', 'info')
            fetchOrders()
            if (expandedOrder === order.id) setExpandedOrder(null)
        } catch (error) {
            console.error('Error deleting order:', error)
            onToast('Error al eliminar: ' + error.message, 'error')
        } finally {
            setLoading(false)
        }
    }

    const handleEdit = (order) => {
        setOrderToEdit(order)
        setIsOrderModalOpen(true)
    }

    const toggleExpand = (orderId) => {
        setExpandedOrder(expandedOrder === orderId ? null : orderId)
    }

    return {
        orders,
        loading,
        expandedOrder,
        filters,
        setFilters,
        filter,
        setFilter,
        showCompleted,
        setShowCompleted,
        showFilters,
        setShowFilters,
        isOrderModalOpen,
        setIsOrderModalOpen,
        orderToEdit,
        filteredOrders,
        productOptions,
        flavorOptions,
        fetchOrders,
        updateStatus,
        deleteOrder,
        handleEdit,
        toggleExpand
    }
}
