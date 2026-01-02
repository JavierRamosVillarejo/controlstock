import { usePOS } from '../hooks/usePOS'

export default function POS({ onToast }) {
    const {
        products,
        cart,
        loading,
        customer,
        setCustomer,
        isDelivery,
        setIsDelivery,
        customerType,
        setCustomerType,
        selectedProductId,
        setSelectedProductId,
        deliveryDate,
        setDeliveryDate,
        productFlavors,
        setProductFlavors,
        productTypes,
        isCartOpen,
        setIsCartOpen,
        checkoutStep,
        setCheckoutStep,
        addToCart,
        updateQuantity,
        setDirectQuantity,
        removeFromCart,
        total,
        handleCheckout
    } = usePOS(onToast)

    return (
        <div id="pos-main-container" className="flex flex-col xl:flex-row gap-4 lg:gap-8 h-[calc(100dvh-100px)] lg:h-[calc(100vh-140px)] relative">
            {/* Mobile Cart Floating Button */}
            <button
                onClick={() => setIsCartOpen(true)}
                className="xl:hidden fixed bottom-6 right-6 z-[60] bg-[#f6ad55] text-white p-4 rounded-full shadow-2xl flex items-center gap-3 border-2 border-white animate-bounce-slow"
            >
                <div className="relative">
                    <span className="text-2xl">🛒</span>
                    {cart.length > 0 && <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full border border-white">{cart.reduce((s, i) => s + i.quantity, 0)}</span>}
                </div>
                <span className="font-black text-sm uppercase tracking-wide">{total.toFixed(2)}€</span>
            </button>
            {/* Left Side: Product Grid */}
            <div id="pos-products-column" className="flex-1 flex flex-col min-h-0 bg-white rounded-3xl border border-[#C05621]/10 overflow-hidden backdrop-blur-sm order-2 xl:order-1 shadow-lg">
                {/* Search & Categories */}
                <div className="p-4 lg:p-6 space-y-4 lg:space-y-6 border-b border-[#C05621]/10 bg-[#FDFBF7]">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h2 className="text-xl lg:text-3xl font-black text-[#C05621] tracking-tighter uppercase leading-none">Catálogo Maestro</h2>
                            <p className="text-[9px] lg:text-[10px] text-[#8C7E76] uppercase font-bold tracking-[0.3em] mt-1 lg:mt-2">Selección de productos para venta</p>
                        </div>
                        {/* Buscador Simple */}
                        <div className="relative flex-1 max-w-xs">
                            <input
                                type="text"
                                placeholder="Buscar producto..."
                                className="w-full bg-[#FDFBF7] border border-[#C05621]/20 rounded-2xl py-2 px-4 pl-10 text-sm text-[#4A403A] focus:ring-4 focus:ring-[#C05621]/10 outline-none transition-all placeholder:text-[#8C7E76]/50 shadow-inner"
                            />
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 opacity-40 text-[#C05621]">🔍</span>
                        </div>
                    </div>
                </div>
                {/* Scrollable Grid */}
                <div className="flex-1 overflow-y-auto p-4 lg:p-6 custom-scrollbar">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-2 gap-3 lg:gap-2 pb-20 xl:pb-0">
                        {products.map(product => {
                            const inCartForThis = cart.filter(it => it.product.id === product.id).reduce((s, it) => s + it.quantity, 0)
                            const available = product.stock - inCartForThis
                            const types = productTypes[product.id] || []
                            const selectedTypeId = productFlavors[product.id] || (types[0]?.id)
                            const selectedType = types.find(t => t.id === selectedTypeId)

                            // Calcular precio según tipo seleccionado o usar precio base del producto
                            const displayPrice = selectedType
                                ? (customerType === 'wholesale' ? (selectedType.price_wholesale || selectedType.price) : selectedType.price)
                                : (customerType === 'wholesale' ? (product.price_wholesale || product.price) : product.price)

                            return (
                                <div
                                    key={product.id}
                                    id={`product-card-${product.id}`}
                                    className={`bakery-card !bg-white border-[#C05621]/10 flex flex-col transition-all ${available <= 0 ? 'opacity-40 grayscale' : 'hover:shadow-xl hover:border-[#C05621]/30'}`}
                                >
                                    <div className="p-6 lg:p-8 flex-1">
                                        <div className="mb-5">
                                            <h4 className="text-xl lg:text-2xl font-black text-[#4A403A] uppercase leading-tight mb-3 break-words">{product.name}</h4>
                                            <p className="text-base lg:text-lg font-bold text-[#C05621] uppercase">
                                                {displayPrice.toFixed(2)}€
                                            </p>
                                        </div>

                                        {/* Selector de Tipo */}
                                        {types.length > 0 ? (
                                            <div className="mb-4">
                                                <label className="block text-xs lg:text-sm font-black text-[#8C7E76] uppercase tracking-wider mb-2">Tipo:</label>
                                                <select
                                                    value={selectedTypeId || ''}
                                                    onChange={(e) => setProductFlavors(prev => ({ ...prev, [product.id]: parseInt(e.target.value) }))}
                                                    className="bakery-input w-full !py-3 !px-4 text-base !bg-[#FDFBF7] !border-[#C05621]/20 !text-[#4A403A]"
                                                    disabled={available <= 0}
                                                >
                                                    {types.map(type => (
                                                        <option key={type.id} value={type.id}>{type.type_name}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        ) : (
                                            <div className="mb-4 p-3 bg-[#D69E2E]/10 border border-[#D69E2E]/20 rounded-xl">
                                                <p className="text-xs text-[#D69E2E] font-bold">Sin tipos configurados</p>
                                            </div>
                                        )}
                                    </div>

                                    <div className="px-6 py-4 lg:px-8 lg:py-5 border-t border-[#C05621]/5 flex items-center justify-between bg-[#FDFBF7]">
                                        <span className="text-xs lg:text-sm font-black uppercase text-[#8C7E76]">Stock: {available}</span>
                                        <button
                                            onClick={() => available > 0 && selectedType && addToCart(product, selectedType, 1)}
                                            disabled={available <= 0}
                                            className={`px-5 py-3 rounded-xl font-black text-xs lg:text-sm uppercase tracking-widest transition-all whitespace-nowrap shrink-0 ${available > 0
                                                ? 'bg-[#C05621] text-white hover:bg-[#9C4215] active:scale-95 shadow-lg'
                                                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                                }`}
                                        >
                                            {available > 0 ? 'Añadir ➕' : 'Sin Stock'}
                                        </button>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
            </div>

            {/* Right Side: Cart (Drawer on Mobile, Sidebar on Desktop) */}
            <div id="pos-cart-column" className={`
                fixed inset-0 z-[70] bg-white xl:bg-transparent xl:static xl:z-auto
                w-full xl:w-[380px] 
                transition-transform duration-300 ease-in-out
                flex flex-col
                ${isCartOpen ? 'translate-y-0' : 'translate-y-full xl:translate-y-0'}
                xl:h-full xl:rounded-3xl xl:shadow-2xl xl:border xl:border-white/20 xl:shrink-0 xl:order-2 xl:max-h-full
            `}>
                {/* Mobile Header Close Button */}
                <div className="xl:hidden p-4 bg-[#2d3748] text-white flex justify-between items-center shrink-0">
                    <h3 className="font-black uppercase tracking-widest text-sm">Tu Pedido</h3>
                    <button onClick={() => setIsCartOpen(false)} className="p-2 bg-white/10 rounded-lg">👇 Cerrar</button>
                </div>

                {/* Wrapper for Desktop Styles */}
                <div className="flex-1 flex flex-col overflow-hidden bg-white xl:rounded-3xl xl:shadow-none xl:h-full">
                    {/* Header Ticket */}
                    <div className="p-5 bg-gradient-to-r from-[#2d3748] to-[#1a202c] text-white flex justify-between items-center shadow-lg shrink-0 z-10 text-xs lg:text-sm">
                        <div className="flex items-center gap-3">
                            {checkoutStep === 'cart' ? (
                                <>
                                    <span className="text-xl">🧾</span>
                                    <div>
                                        <h3 className="font-black uppercase tracking-tighter leading-none">Ticket</h3>
                                        <p className="opacity-50 font-bold text-[9px] uppercase tracking-widest">{cart.length} Ítems</p>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <button onClick={() => setCheckoutStep('cart')} className="flex items-center gap-2 hover:text-[#f6ad55] transition-colors">
                                        <span className="text-xl">⬅️</span>
                                        <div>
                                            <h3 className="font-black uppercase tracking-tighter leading-none">Volver</h3>
                                            <p className="opacity-50 font-bold text-[9px] uppercase tracking-widest">Modificar pedido</p>
                                        </div>
                                    </button>
                                </>
                            )}
                        </div>
                        <div className="text-right">
                            <span className="block text-[9px] opacity-50 font-bold uppercase tracking-widest">Total</span>
                            <span className="font-black text-lg lg:text-xl tracking-tighter leading-none">{total.toFixed(2)}€</span>
                        </div>
                    </div>

                    {checkoutStep === 'cart' ? (
                        <div className="flex-1 overflow-y-auto p-4 lg:p-6 bg-[#1a202c] custom-scrollbar">
                            {cart.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-white/5 opacity-50">
                                    <span className="text-6xl mb-4">🛒</span>
                                    <p className="text-[10px] font-black uppercase tracking-widest">Cesta Vacía</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {cart.map((item, index) => (
                                        <div key={index} className="bg-white/5 p-3 rounded-xl border border-white/5 flex flex-col gap-3 group hover:bg-white/10 transition-colors">
                                            <div className="flex justify-between items-start gap-4">
                                                <div className="min-w-0 flex-1">
                                                    <h4 className="font-black text-white uppercase text-sm leading-tight truncate">{item.product.name}</h4>
                                                    <p className="text-[9px] text-[#3182ce] font-black uppercase mt-1">{(customerType === 'wholesale' ? (item.price_wholesale || item.price) : item.price).toFixed(2)}€ / UD</p>
                                                    <p className="text-[8px] text-white/40 font-bold italic mt-0.5">🥐 {item.typeName}</p>
                                                </div>
                                                <div className="text-right">
                                                    <span className="font-black text-white tracking-tighter">{(item.quantity * (customerType === 'wholesale' ? (item.price_wholesale || item.price) : item.price)).toFixed(2)}€</span>
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between mt-4">
                                                <div className="flex items-center bg-black/40 rounded-lg p-1 gap-3">
                                                    <button
                                                        onClick={() => updateQuantity(index, -1)}
                                                        className="w-6 h-6 flex items-center justify-center bg-white/10 hover:bg-white/20 text-white rounded-md transition-colors"
                                                    >
                                                        -
                                                    </button>
                                                    <input
                                                        type="number"
                                                        min="1"
                                                        value={item.quantity}
                                                        onChange={(e) => setDirectQuantity(index, e.target.value)}
                                                        className="w-12 text-center bg-transparent text-white font-black text-sm outline-none appearance-none"
                                                    />
                                                    <button
                                                        onClick={() => updateQuantity(index, 1)}
                                                        className="w-6 h-6 flex items-center justify-center bg-[#3182ce] hover:bg-[#2c5aa0] text-white rounded-md transition-colors shadow-lg"
                                                    >
                                                        +
                                                    </button>
                                                </div>
                                                <button
                                                    onClick={() => removeFromCart(index)}
                                                    className="text-red-400 hover:text-red-300 transition-colors p-2"
                                                >
                                                    🗑️
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="flex-1 overflow-y-auto p-4 lg:p-6 bg-[#2d3748] custom-scrollbar animate-slide-up">
                            <div className="space-y-4">
                                <h3 className="text-white text-sm font-black uppercase tracking-widest border-b border-white/10 pb-2 mb-4">Detalles del Cliente</h3>

                                {/* Customer Type Toggle */}
                                <div>
                                    <label className="text-[9px] font-black text-white/40 uppercase tracking-widest ml-1 mb-1 block">Tipo de Cliente *</label>
                                    <div className="flex p-1 bg-black/20 rounded-xl">
                                        <button
                                            onClick={() => setCustomerType('retail')}
                                            className={`flex-1 py-3 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${customerType === 'retail' ? 'bg-[#3182ce] text-white shadow-lg' : 'text-white/30 hover:text-white/50'
                                                }`}
                                        >
                                            Particular
                                        </button>
                                        <button
                                            onClick={() => setCustomerType('wholesale')}
                                            className={`flex-1 py-3 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${customerType === 'wholesale' ? 'bg-[#3182ce] text-white shadow-lg' : 'text-white/30 hover:text-white/50'
                                                }`}
                                        >
                                            Mayorista
                                        </button>
                                    </div>
                                </div>

                                {/* Customer Info */}
                                <div className="space-y-3">
                                    <div>
                                        <label className="text-[9px] font-black text-white/40 uppercase tracking-widest ml-1 mb-1 block">Nombre</label>
                                        <input
                                            type="text"
                                            placeholder="Ej: Juan Pérez"
                                            className="w-full p-4 bg-white/5 border border-white/10 rounded-xl text-sm font-bold text-white placeholder:text-white/20 outline-none focus:border-[#3182ce] transition-colors"
                                            value={customer.name}
                                            onChange={e => setCustomer({ ...customer, name: e.target.value })}
                                            autoFocus
                                        />
                                    </div>
                                    <div>
                                        <label className="text-[9px] font-black text-white/40 uppercase tracking-widest ml-1 mb-1 block">Teléfono</label>
                                        <input
                                            type="tel"
                                            placeholder="Ej: 600 123 456"
                                            className="w-full p-4 bg-white/5 border border-white/10 rounded-xl text-sm font-bold text-white placeholder:text-white/20 outline-none focus:border-[#3182ce] transition-colors"
                                            value={customer.phone}
                                            onChange={e => setCustomer({ ...customer, phone: e.target.value })}
                                        />
                                    </div>
                                </div>

                                {/* Delivery Option */}
                                <div className="bg-white/5 rounded-xl border border-white/10 p-4 space-y-3">
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="checkbox"
                                            id="delivery"
                                            checked={isDelivery}
                                            onChange={e => setIsDelivery(e.target.checked)}
                                            className="w-5 h-5 rounded border-gray-300 text-[#3182ce] focus:ring-[#3182ce]"
                                        />
                                        <label htmlFor="delivery" className="text-xs font-bold text-white uppercase tracking-wider select-none cursor-pointer flex-1">
                                            Entrega a domicilio
                                        </label>
                                    </div>

                                    {isDelivery && (
                                        <div className="animate-fade-in pl-8">
                                            <input
                                                type="text"
                                                placeholder="Dirección completa"
                                                className="w-full p-3 bg-black/20 border border-white/10 rounded-xl text-xs font-bold text-white placeholder:text-white/30 outline-none focus:border-[#3182ce] transition-colors"
                                                value={customer.address}
                                                onChange={e => setCustomer({ ...customer, address: e.target.value })}
                                            />
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <label className="text-[9px] font-black text-[#f6ad55] uppercase tracking-widest ml-1 mb-1 block">Fecha de Entrega *</label>
                                    <input
                                        type="date"
                                        required
                                        className="w-full p-4 bg-[#f6ad55]/10 border border-[#f6ad55]/30 rounded-xl text-sm font-bold text-white outline-none focus:bg-[#f6ad55]/20 transition-colors"
                                        value={deliveryDate}
                                        onChange={e => setDeliveryDate(e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Checkout Footer */}
                    <div className="p-4 lg:p-6 bg-[#2d3748] border-t border-white/10 space-y-4 shrink-0">
                        {checkoutStep === 'cart' ? (
                            <button
                                onClick={() => setCheckoutStep('details')}
                                disabled={cart.length === 0}
                                className="bakery-button-primary w-full !py-4 shadow-xl disabled:opacity-20 flex items-center justify-center gap-2 group"
                            >
                                <span>Tramitar Pedido</span>
                                <span className="group-hover:translate-x-1 transition-transform">➡️</span>
                            </button>
                        ) : (
                            <button
                                onClick={handleCheckout}
                                disabled={loading || !customer.name || (isDelivery && !customer.address) || !deliveryDate}
                                className="bakery-button-primary w-full !py-4 shadow-xl disabled:opacity-20 flex items-center justify-center bg-gradient-to-r from-[#48bb78] to-[#38a169]"
                            >
                                {loading ? "Procesando..." : "Confirmar Reserva ✅"}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div >
    )
}

