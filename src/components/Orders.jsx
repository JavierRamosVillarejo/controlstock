import { useOrders } from '../hooks/useOrders'
import OrderModal from './OrderModal'

export default function Orders({ onToast }) {
    const {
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
    } = useOrders(onToast)

    const OrderItem = ({ order }) => {
        const isDelivery = order.delivery_type === 'delivery'
        const isExpanded = expandedOrder === order.id

        return (
            <div className={`bakery-card !bg-white border-[#C05621]/10 overflow-hidden transition-all duration-500 ${isExpanded ? 'shadow-2xl scale-[1.01] border-[#C05621]/30' : 'hover:shadow-lg hover:border-[#C05621]/20'}`}>
                <div
                    className="p-4 lg:p-6 cursor-pointer flex items-center justify-between gap-4"
                    onClick={() => toggleExpand(order.id)}
                >
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 lg:gap-4 mb-2 lg:mb-3">
                            <h4 className="text-lg lg:text-xl font-black text-[#4A403A] uppercase tracking-tighter truncate">{order.customer_name}</h4>
                            <span className={`px-3 py-1 lg:px-4 lg:py-1.5 rounded-full text-[8px] lg:text-[10px] font-black uppercase tracking-widest ${order.status === 'completed' ? 'bg-[#48bb78] text-white' : 'bg-[#D69E2E] text-white'}`}>
                                {order.status === 'pending' ? 'Pendiente' : 'Listo'}
                            </span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {order.order_items?.map((item, idx) => (
                                <span key={idx} className="bg-[#FDFBF7] border border-[#C05621]/10 px-2 py-1 rounded-lg text-[10px] lg:text-[11px] font-bold text-[#4A403A]">
                                    {item.quantity}x {item.products?.name} <span className="opacity-50 italic text-[#8C7E76]">({item.flavor})</span>
                                </span>
                            ))}
                        </div>
                    </div>
                    <div className="text-right shrink-0">
                        <p className="text-lg lg:text-2xl font-black text-[#C05621] tracking-tighter leading-none">{order.total.toFixed(2)}€</p>
                        <p className="text-[9px] lg:text-[10px] font-black text-[#8C7E76] uppercase tracking-widest mt-1 lg:mt-2">
                            📅 {new Date(order.delivery_date).toLocaleDateString()}
                        </p>
                    </div>
                </div>

                {isExpanded && (
                    <div className="p-4 lg:p-8 bg-[#FDFBF7] border-t border-[#C05621]/10 animate-slide-up">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-10">
                            <div className="space-y-4">
                                <div>
                                    <p className="text-[9px] lg:text-[10px] font-black text-[#8C7E76] uppercase tracking-[0.2em] mb-1">Logística</p>
                                    <p className="text-xs lg:text-sm font-bold text-[#4A403A]">📞 {order.customer_phone || 'Sin teléfono'}</p>
                                    <p className="text-xs lg:text-sm font-bold text-[#C05621] mt-1">📍 {order.customer_address || 'Recogida en Obrador'}</p>
                                    <p className="text-[10px] lg:text-xs font-bold text-[#8C7E76] mt-1 uppercase italic">
                                        {order.delivery_type === 'delivery' ? '🚚 Envío a Domicilio' : '🏪 Recogida en Local'}
                                    </p>
                                </div>
                                {order.notes && (
                                    <div>
                                        <p className="text-[9px] lg:text-[10px] font-black text-[#8C7E76] uppercase tracking-[0.2em] mb-1">Notas</p>
                                        <p className="text-xs lg:text-sm text-[#4A403A] italic">"{order.notes}"</p>
                                    </div>
                                )}
                            </div>
                            <div className="flex flex-col justify-end gap-3">
                                <div className="flex gap-2">
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleEdit(order) }}
                                        className="flex-1 py-3 bg-white text-[#C05621] border border-[#C05621]/20 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-[#C05621]/5 transition-all"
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
                                    className={`w-full py-4 rounded-xl font-black text-[11px] uppercase tracking-[0.2em] text-white shadow-xl transition-all active:scale-[0.98] ${order.status === 'pending' ? 'bg-[#48bb78] hover:bg-[#38a169]' : 'bg-[#8C7E76]'}`}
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
                        <h2 className="text-2xl lg:text-4xl font-black text-[#C05621] tracking-tighter uppercase leading-none">Gestión de Reservas</h2>
                        <p className="text-[10px] lg:text-xs text-[#8C7E76] uppercase font-black tracking-[0.3em] mt-2 lg:mt-3">Historial y seguimiento de pedidos</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 lg:gap-4 bg-[#C05621]/5 p-1.5 lg:p-2 rounded-2xl border border-[#C05621]/10 backdrop-blur-md">
                        <button
                            onClick={() => setFilter('all')}
                            className={`px-4 py-2 lg:px-6 lg:py-2.5 rounded-xl font-black text-[9px] lg:text-[10px] uppercase tracking-widest transition-all ${filter === 'all' ? 'bg-[#C05621] text-white shadow-lg' : 'text-[#8C7E76] hover:text-[#C05621]'}`}
                        >
                            Todos
                        </button>
                        <button
                            onClick={() => setFilter('pending')}
                            className={`px-4 py-2 lg:px-6 lg:py-2.5 rounded-xl font-black text-[9px] lg:text-[10px] uppercase tracking-widest transition-all ${filter === 'pending' ? 'bg-[#D69E2E] text-white shadow-lg' : 'text-[#8C7E76] hover:text-[#C05621]'}`}
                        >
                            Pendientes
                        </button>
                        <button
                            onClick={() => setFilter('completed')}
                            className={`px-4 py-2 lg:px-6 lg:py-2.5 rounded-xl font-black text-[9px] lg:text-[10px] uppercase tracking-widest transition-all ${filter === 'completed' ? 'bg-[#48bb78] text-white shadow-lg' : 'text-[#8C7E76] hover:text-[#C05621]'}`}
                        >
                            Completados
                        </button>
                    </div>
                </div>
            </header>


            {/* Filters Toggle Button */}
            <div className="mb-4">
                <button
                    onClick={() => setShowFilters(!showFilters)}
                    className="flex items-center gap-2 px-4 py-2 bg-[#C05621]/5 border border-[#C05621]/10 rounded-xl text-xs font-black uppercase tracking-widest text-[#C05621] hover:bg-[#C05621]/10 transition-all"
                >
                    <span>{showFilters ? '🔽 Ocultar Filtros' : '▶️ Mostrar Filtros'}</span>
                </button>
            </div>

            {showFilters && (
                <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 gap-4 mb-8 bg-white p-4 rounded-2xl border border-[#C05621]/10 shadow-sm animate-fade-in">
                    <div className="md:col-span-2 lg:col-span-1">
                        <label className="block text-[10px] font-black text-[#8C7E76] uppercase tracking-[0.2em] mb-2 ml-1">Cliente / Teléfono</label>
                        <input
                            type="text"
                            placeholder="Buscar..."
                            className="bakery-input py-2 px-4 !bg-[#FDFBF7] !border-[#C05621]/10 !text-[#4A403A] placeholder:text-[#8C7E76]/50"
                            value={filters.name}
                            onChange={(e) => setFilters({ ...filters, name: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-[10px] font-black text-[#8C7E76] uppercase tracking-[0.2em] mb-2 ml-1">Producto</label>
                        <select
                            className="bakery-input py-2 px-4 !bg-[#FDFBF7] !border-[#C05621]/10 !text-[#4A403A]"
                            value={filters.product}
                            onChange={(e) => setFilters({ ...filters, product: e.target.value })}
                        >
                            <option value="">Todos</option>
                            {productOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-[10px] font-black text-[#8C7E76] uppercase tracking-[0.2em] mb-2 ml-1">Relleno</label>
                        <select
                            className="bakery-input py-2 px-4 !bg-[#FDFBF7] !border-[#C05621]/10 !text-[#4A403A]"
                            value={filters.flavor}
                            onChange={(e) => setFilters({ ...filters, flavor: e.target.value })}
                        >
                            <option value="">Todos</option>
                            {flavorOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                        </select>
                    </div>
                    <div className="md:col-span-2 lg:col-span-1">
                        <label className="block text-[10px] font-black text-[#8C7E76] uppercase tracking-[0.2em] mb-2 ml-1">Canal de Entrega</label>
                        <div className="flex gap-1.5 p-1 bg-[#FDFBF7] rounded-xl border border-[#C05621]/10 h-[42px]">
                            <button
                                onClick={() => setFilters({ ...filters, delivery: 'all' })}
                                className={`flex-1 text-[9px] font-black uppercase rounded-lg transition-all ${filters.delivery === 'all' ? 'bg-[#C05621] text-white shadow-lg' : 'text-[#8C7E76] hover:text-[#C05621]'}`}
                            >
                                Todos
                            </button>
                            <button
                                onClick={() => setFilters({ ...filters, delivery: 'pickup' })}
                                className={`flex-1 text-[9px] font-black uppercase rounded-lg transition-all ${filters.delivery === 'pickup' ? 'bg-[#48bb78] text-white shadow-lg' : 'text-[#8C7E76] hover:text-[#C05621]'}`}
                            >
                                Tienda
                            </button>
                            <button
                                onClick={() => setFilters({ ...filters, delivery: 'delivery' })}
                                className={`flex-1 text-[9px] font-black uppercase rounded-lg transition-all ${filters.delivery === 'delivery' ? 'bg-[#C05621] text-white shadow-lg' : 'text-[#8C7E76] hover:text-[#C05621]'}`}
                            >
                                Envío
                            </button>
                        </div>
                    </div>
                    <div className="flex items-end">
                        <button
                            onClick={() => setShowCompleted(!showCompleted)}
                            className={`w-full h-[42px] px-4 rounded-xl font-black text-[9px] uppercase tracking-widest transition-all border ${showCompleted ? 'bg-[#48bb78] border-[#48bb78] text-white' : 'bg-[#FDFBF7] border-[#C05621]/10 text-[#8C7E76] hover:text-[#C05621]'}`}
                        >
                            {showCompleted ? '✅ Ocultar Enviados' : '👁️ Mostrar Enviados'}
                        </button>
                    </div>
                </div>
            )}

            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                {loading ? (
                    <div className="flex flex-col items-center justify-center p-20 text-[#8C7E76]">
                        <div className="animate-spin h-10 w-10 border-4 border-[#C05621] border-t-transparent rounded-full mb-4"></div>
                        <p className="font-black uppercase tracking-widest text-xs">Cargando tráfico...</p>
                    </div>
                ) : (
                    <div className={`grid gap-6 h-full ${filters.delivery === 'all' ? 'grid-cols-1 2xl:grid-cols-2' : 'grid-cols-1'}`}>
                        {/* Columna Recogida */}
                        {(filters.delivery === 'all' || filters.delivery === 'pickup') && (
                            <div className="flex flex-col min-h-[400px]">
                                <h3 className="flex items-center justify-between bg-[#48bb78] text-white p-4 rounded-t-3xl font-black uppercase tracking-tighter text-sm shadow-md">
                                    <span>🏠 Recogida en Obrador</span>
                                    <span className="bg-white/20 px-3 py-1 rounded-full text-[10px] border border-white/20">
                                        {filteredOrders.filter(o => (o.delivery_type || 'pickup') === 'pickup').length}
                                    </span>
                                </h3>
                                <div className={`flex-1 bg-white border-x border-b border-[#C05621]/10 rounded-b-3xl p-4 overflow-y-auto custom-scrollbar ${filters.delivery === 'pickup' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-4'}`}>
                                    {filteredOrders.filter(o => (o.delivery_type || 'pickup') === 'pickup').length === 0 ? (
                                        <div className="text-center p-10 text-[#8C7E76] font-black uppercase tracking-widest text-xs col-span-full">Sin pedidos activos</div>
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
                                <h3 className="flex items-center justify-between bg-[#C05621] text-white p-4 rounded-t-3xl font-black uppercase tracking-tighter text-sm shadow-md">
                                    <span>🚚 Envío a Domicilio</span>
                                    <span className="bg-white/20 px-3 py-1 rounded-full text-[10px] border border-white/20">
                                        {filteredOrders.filter(o => o.delivery_type === 'delivery').length}
                                    </span>
                                </h3>
                                <div className={`flex-1 bg-white border-x border-b border-[#C05621]/10 rounded-b-3xl p-4 overflow-y-auto custom-scrollbar ${filters.delivery === 'delivery' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-4'}`}>
                                    {filteredOrders.filter(o => o.delivery_type === 'delivery').length === 0 ? (
                                        <div className="text-center p-10 text-[#8C7E76] font-black uppercase tracking-widest text-xs col-span-full">Sin envíos pendientes</div>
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
