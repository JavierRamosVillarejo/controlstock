import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import OrderModal from './OrderModal'

export default function Orders({ onToast }) {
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

    const OrderItem = ({ order }) => {
        const isDelivery = order.delivery_type === 'delivery'
        const isExpanded = expandedOrder === order.id

        return (
            <div className={`bakery-card !bg-white border-slate-100 overflow-hidden transition-all duration-500 ${isExpanded ? 'shadow-2xl scale-[1.01]' : 'hover:shadow-lg'}`}>
                <div
                    className="p-4 lg:p-6 cursor-pointer flex items-center justify-between gap-4"
                    onClick={() => toggleExpand(order.id)}
                >
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 lg:gap-4 mb-2 lg:mb-3">
                            <h4 className="text-lg lg:text-xl font-black text-[#2d3748] uppercase tracking-tighter truncate">{order.customer_name}</h4>
                            <span className={`px-3 py-1 lg:px-4 lg:py-1.5 rounded-full text-[8px] lg:text-[10px] font-black uppercase tracking-widest ${order.status === 'completed' ? 'bg-[#48bb78] text-white' : 'bg-[#f6ad55] text-white'}`}>
                                {order.status === 'pending' ? 'Pendiente' : 'Listo'}
                            </span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {order.order_items?.map((item, idx) => (
                                <span key={idx} className="bg-slate-50 border border-slate-100 px-2 py-1 rounded-lg text-[10px] lg:text-[11px] font-bold text-slate-600">
                                    {item.quantity}x {item.products?.name} <span className="opacity-40 italic">({item.flavor})</span>
                                </span>
                            ))}
                        </div>
                    </div>
                    <div className="text-right shrink-0">
                        <p className="text-lg lg:text-2xl font-black text-[#3182ce] tracking-tighter leading-none">{order.total.toFixed(2)}€</p>
                        <p className="text-[9px] lg:text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1 lg:mt-2">
                            📅 {new Date(order.delivery_date).toLocaleDateString()}
                        </p>
                    </div>
                </div>

                {isExpanded && (
                    <div className="p-4 lg:p-8 bg-slate-50 border-t border-slate-100 animate-slide-up">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-10">
                            <div className="space-y-4">
                                <div>
                                    <p className="text-[9px] lg:text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Logística</p>
                                    <p className="text-xs lg:text-sm font-bold text-[#2d3748]">📞 {order.customer_phone || 'Sin teléfono'}</p>
                                    <p className="text-xs lg:text-sm font-bold text-[#3182ce] mt-1">📍 {order.customer_address || 'Recogida en Obrador'}</p>
                                    <p className="text-[10px] lg:text-xs font-bold text-slate-400 mt-1 uppercase italic">
                                        {order.delivery_type === 'delivery' ? '🚚 Envío a Domicilio' : '🏪 Recogida en Local'}
                                    </p>
                                </div>
                                {order.notes && (
                                    <div>
                                        <p className="text-[9px] lg:text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Notas</p>
                                        <p className="text-xs lg:text-sm text-slate-600 italic">"{order.notes}"</p>
                                    </div>
                                )}
                            </div>
                            <div className="flex flex-col justify-end gap-3">
                                <div className="flex gap-2">
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleEdit(order) }}
                                        className="flex-1 py-3 bg-white text-[#3182ce] border border-[#3182ce]/20 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-[#3182ce]/5 transition-all"
                                    >
                                        Editar
                                    </button>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); deleteOrder(order) }}
                                        className="flex-1 py-3 bg-white text-red-500 border border-red-500/20 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-red-500/5 transition-all"
                                    >
                                        Eliminar
                                    </button>
                                </div>
                                <button
                                    onClick={(e) => { e.stopPropagation(); updateStatus(order.id, order.status === 'pending' ? 'completed' : 'pending') }}
                                    className={`w-full py-4 rounded-xl font-black text-[11px] uppercase tracking-[0.2em] text-white shadow-xl transition-all active:scale-[0.98] ${order.status === 'pending' ? 'bg-[#48bb78] hover:bg-[#38a169]' : 'bg-slate-400'}`}
                                >
                                    {order.status === 'pending' ? 'Confirmar Entrega ⚡' : 'Marcar como Pendiente'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        )
    }

    return (
        <div className="flex flex-col h-full animate-slide-up">
            <header className="mb-6 lg:mb-10 shrink-0">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                    <div>
                        <h2 className="text-2xl lg:text-4xl font-black text-white tracking-tighter uppercase leading-none">Gestión de Reservas</h2>
                        <p className="text-[10px] lg:text-xs text-white/40 uppercase font-black tracking-[0.3em] mt-2 lg:mt-3">Historial y seguimiento de pedidos</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 lg:gap-4 bg-white/5 p-1.5 lg:p-2 rounded-2xl border border-white/10 backdrop-blur-md">
                        <button
                            onClick={() => setFilter('all')}
                            className={`px-4 py-2 lg:px-6 lg:py-2.5 rounded-xl font-black text-[9px] lg:text-[10px] uppercase tracking-widest transition-all ${filter === 'all' ? 'bg-[#3182ce] text-white shadow-lg' : 'text-white/40 hover:text-white/100'}`}
                        >
                            Todos
                        </button>
                        <button
                            onClick={() => setFilter('pending')}
                            className={`px-4 py-2 lg:px-6 lg:py-2.5 rounded-xl font-black text-[9px] lg:text-[10px] uppercase tracking-widest transition-all ${filter === 'pending' ? 'bg-[#f6ad55] text-white shadow-lg' : 'text-white/40 hover:text-white/100'}`}
                        >
                            Pendientes
                        </button>
                        <button
                            onClick={() => setFilter('completed')}
                            className={`px-4 py-2 lg:px-6 lg:py-2.5 rounded-xl font-black text-[9px] lg:text-[10px] uppercase tracking-widest transition-all ${filter === 'completed' ? 'bg-[#48bb78] text-white shadow-lg' : 'text-white/40 hover:text-white/100'}`}
                        >
                            Completados
                        </button>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 gap-4 mb-8">
                <div className="md:col-span-2 lg:col-span-1">
                    <label className="block text-[10px] font-black text-white/40 uppercase tracking-[0.2em] mb-2 ml-1">Cliente / Teléfono</label>
                    <input
                        type="text"
                        placeholder="Buscar..."
                        className="bakery-input py-2 px-4 !bg-white/5 !border-white/10 !text-white placeholder:text-white/20"
                        value={filters.name}
                        onChange={(e) => setFilters({ ...filters, name: e.target.value })}
                    />
                </div>
                <div>
                    <label className="block text-[10px] font-black text-white/40 uppercase tracking-[0.2em] mb-2 ml-1">Producto</label>
                    <select
                        className="bakery-input py-2 px-4 !bg-white/5 !border-white/10 !text-white"
                        value={filters.product}
                        onChange={(e) => setFilters({ ...filters, product: e.target.value })}
                    >
                        <option value="">Todos</option>
                        {productOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-[10px] font-black text-white/40 uppercase tracking-[0.2em] mb-2 ml-1">Relleno</label>
                    <select
                        className="bakery-input py-2 px-4 !bg-white/5 !border-white/10 !text-white"
                        value={filters.flavor}
                        onChange={(e) => setFilters({ ...filters, flavor: e.target.value })}
                    >
                        <option value="">Todos</option>
                        {flavorOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                </div>
                <div className="md:col-span-2 lg:col-span-1">
                    <label className="block text-[10px] font-black text-white/40 uppercase tracking-[0.2em] mb-2 ml-1">Canal de Entrega</label>
                    <div className="flex gap-1.5 p-1 bg-white/5 rounded-xl border border-white/10 h-[42px]">
                        <button
                            onClick={() => setFilters({ ...filters, delivery: 'all' })}
                            className={`flex-1 text-[9px] font-black uppercase rounded-lg transition-all ${filters.delivery === 'all' ? 'bg-[#3182ce] text-white shadow-lg' : 'text-white/40 hover:text-white'}`}
                        >
                            Todos
                        </button>
                        <button
                            onClick={() => setFilters({ ...filters, delivery: 'pickup' })}
                            className={`flex-1 text-[9px] font-black uppercase rounded-lg transition-all ${filters.delivery === 'pickup' ? 'bg-[#48bb78] text-white shadow-lg' : 'text-white/40 hover:text-white'}`}
                        >
                            Tienda
                        </button>
                        <button
                            onClick={() => setFilters({ ...filters, delivery: 'delivery' })}
                            className={`flex-1 text-[9px] font-black uppercase rounded-lg transition-all ${filters.delivery === 'delivery' ? 'bg-[#3182ce] text-white shadow-lg' : 'text-white/40 hover:text-white'}`}
                        >
                            Envío
                        </button>
                    </div>
                </div>
                <div className="flex items-end">
                    <button
                        onClick={() => setShowCompleted(!showCompleted)}
                        className={`w-full h-[42px] px-4 rounded-xl font-black text-[9px] uppercase tracking-widest transition-all border ${showCompleted ? 'bg-[#48bb78] border-[#48bb78] text-white' : 'bg-white/5 border-white/10 text-white/40 hover:text-white'}`}
                    >
                        {showCompleted ? '✅ Ocultar Enviados' : '👁️ Mostrar Enviados'}
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                {loading ? (
                    <div className="flex flex-col items-center justify-center p-20 text-white/20">
                        <div className="animate-spin h-10 w-10 border-4 border-[#3182ce] border-t-white rounded-full mb-4"></div>
                        <p className="font-black uppercase tracking-widest text-xs">Cargando tráfico...</p>
                    </div>
                ) : (
                    <div className={`grid gap-6 h-full ${filters.delivery === 'all' ? 'grid-cols-1 xl:grid-cols-2' : 'grid-cols-1'}`}>
                        {/* Columna Recogida */}
                        {(filters.delivery === 'all' || filters.delivery === 'pickup') && (
                            <div className="flex flex-col min-h-[400px]">
                                <h3 className="flex items-center justify-between bg-[#48bb78] text-white p-4 rounded-t-3xl font-black uppercase tracking-tighter text-sm">
                                    <span>🏠 Recogida en Obrador</span>
                                    <span className="bg-white/20 px-3 py-1 rounded-full text-[10px] border border-white/20">
                                        {filteredOrders.filter(o => (o.delivery_type || 'pickup') === 'pickup').length}
                                    </span>
                                </h3>
                                <div className={`flex-1 bg-white/5 border-x border-b border-white/10 rounded-b-3xl p-4 overflow-y-auto custom-scrollbar ${filters.delivery === 'pickup' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-4'}`}>
                                    {filteredOrders.filter(o => (o.delivery_type || 'pickup') === 'pickup').length === 0 ? (
                                        <div className="text-center p-10 text-white/20 font-black uppercase tracking-widest text-xs col-span-full">Sin pedidos activos</div>
                                    ) : (
                                        filteredOrders.filter(o => (o.delivery_type || 'pickup') === 'pickup').map(order => (
                                            <OrderItem key={order.id} order={order} />
                                        ))
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Columna Domicilio */}
                        {(filters.delivery === 'all' || filters.delivery === 'delivery') && (
                            <div className="flex flex-col min-h-[400px]">
                                <h3 className="flex items-center justify-between bg-[#3182ce] text-white p-4 rounded-t-3xl font-black uppercase tracking-tighter text-sm">
                                    <span>🚚 Envío a Domicilio</span>
                                    <span className="bg-white/20 px-3 py-1 rounded-full text-[10px] border border-white/20">
                                        {filteredOrders.filter(o => o.delivery_type === 'delivery').length}
                                    </span>
                                </h3>
                                <div className={`flex-1 bg-white/5 border-x border-b border-white/10 rounded-b-3xl p-4 overflow-y-auto custom-scrollbar ${filters.delivery === 'delivery' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-4'}`}>
                                    {filteredOrders.filter(o => o.delivery_type === 'delivery').length === 0 ? (
                                        <div className="text-center p-10 text-white/20 font-black uppercase tracking-widest text-xs col-span-full">Sin envíos pendientes</div>
                                    ) : (
                                        filteredOrders.filter(o => o.delivery_type === 'delivery').map(order => (
                                            <OrderItem key={order.id} order={order} />
                                        ))
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <OrderModal
                isOpen={isOrderModalOpen}
                onClose={() => setIsOrderModalOpen(false)}
                orderToEdit={orderToEdit}
                onToast={onToast}
                onOrderSaved={fetchOrders}
            />
        </div>
    )
}
