import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function POS({ onToast }) {
    const [products, setProducts] = useState([])
    const [cart, setCart] = useState([])
    const [loading, setLoading] = useState(false)
    const [customer, setCustomer] = useState({
        name: '',
        phone: '',
        address: '',
        notes: ''
    })
    const [isDelivery, setIsDelivery] = useState(false)
    const [customerType, setCustomerType] = useState('particular') // 'particular' or 'wholesale'
    const [selectedProductId, setSelectedProductId] = useState('')
    const [deliveryDate, setDeliveryDate] = useState(new Date().toISOString().split('T')[0])
    const [productFlavors, setProductFlavors] = useState({}) // { productId: typeId }
    const [productTypes, setProductTypes] = useState({}) // { productId: [types] }

    // Cargar productos y sus tipos
    useEffect(() => {
        const fetchProducts = async () => {
            // Cargar productos
            const { data: productsData } = await supabase.from('products').select('*').order('name')
            setProducts(productsData || [])
            if (productsData && productsData.length > 0) setSelectedProductId(productsData[0].id)

            // Cargar tipos de todos los productos
            const { data: typesData } = await supabase.from('product_types').select('*')

            // Organizar tipos por producto
            const typesByProduct = {}
            typesData?.forEach(type => {
                if (!typesByProduct[type.product_id]) {
                    typesByProduct[type.product_id] = []
                }
                typesByProduct[type.product_id].push(type)
            })
            setProductTypes(typesByProduct)
        }
        fetchProducts()
    }, [])

    const addToCart = (product, type, quantityToAdd = 1) => {
        // Check stock locally (global stock)
        const inCartCount = cart
            .filter(item => item.product.id === product.id)
            .reduce((sum, item) => sum + item.quantity, 0)

        if (inCartCount + quantityToAdd > product.stock) return onToast('No hay suficiente stock disponible', 'error')

        setCart(prev => {
            const existing = prev.find(item => item.product.id === product.id && item.typeId === type.id)
            if (existing) {
                return prev.map(item =>
                    (item.product.id === product.id && item.typeId === type.id)
                        ? { ...item, quantity: item.quantity + quantityToAdd }
                        : item
                )
            }
            return [...prev, {
                product,
                quantity: quantityToAdd,
                typeId: type.id,
                typeName: type.type_name,
                price: type.price,
                price_wholesale: type.price_wholesale
            }]
        })
    }

    const updateQuantity = (index, delta) => {
        setCart(prev => {
            const newCart = [...prev]
            const item = newCart[index]
            const newQuantity = item.quantity + delta

            if (newQuantity <= 0) {
                // Remove item if quantity becomes 0 or less
                return prev.filter((_, i) => i !== index)
            }

            // Re-check stock limit for this product
            const currentTotalStockUsage = prev
                .filter((cartItem, i) => cartItem.product.id === item.product.id && i !== index)
                .reduce((sum, cartItem) => sum + cartItem.quantity, 0)

            if (currentTotalStockUsage + newQuantity > item.product.stock) {
                onToast('No hay más stock disponible', 'warning')
                return prev
            }

            newCart[index] = { ...item, quantity: newQuantity }
            return newCart
        })
    }

    const setDirectQuantity = (index, value) => {
        const newQuantity = parseInt(value) || 0

        if (newQuantity <= 0) {
            removeFromCart(index)
            return
        }

        setCart(prev => {
            const newCart = [...prev]
            const item = newCart[index]

            // Check stock limit for this product
            const currentTotalStockUsage = prev
                .filter((cartItem, i) => cartItem.product.id === item.product.id && i !== index)
                .reduce((sum, cartItem) => sum + cartItem.quantity, 0)

            if (currentTotalStockUsage + newQuantity > item.product.stock) {
                onToast(`Solo hay ${item.product.stock - currentTotalStockUsage} unidades disponibles`, 'warning')
                return prev
            }

            newCart[index] = { ...item, quantity: newQuantity }
            return newCart
        })
    }

    const removeFromCart = (index) => {
        setCart(prev => prev.filter((_, i) => i !== index))
    }

    const total = cart.reduce((sum, item) => {
        const itemPrice = customerType === 'wholesale' ? (item.product.price_wholesale || item.product.price) : item.product.price
        return sum + (itemPrice * item.quantity)
    }, 0)

    const handleCheckout = async () => {
        if (cart.length === 0) return
        setLoading(true)

        try {
            // 1. Crear Orden
            const { data: order, error: orderError } = await supabase
                .from('orders')
                .insert([{
                    total: total,
                    status: 'pending', // Reservas empiezan como pendientes
                    customer_name: customer.name,
                    customer_phone: customer.phone,
                    customer_address: customer.address,
                    notes: customer.notes,
                    delivery_type: isDelivery ? 'delivery' : 'pickup',
                    customer_type: customerType,
                    delivery_date: deliveryDate
                }])
                .select()
                .single()

            if (orderError) throw orderError

            // 2. Crear Items
            const items = cart.map(item => {
                const appliedPrice = customerType === 'wholesale' ? (item.product.price_wholesale || item.product.price) : item.product.price
                return {
                    order_id: order.id,
                    product_id: item.product.id,
                    quantity: item.quantity,
                    price: appliedPrice,
                    flavor: item.flavor
                }
            })

            const { error: itemsError } = await supabase
                .from('order_items')
                .insert(items)

            if (itemsError) throw itemsError

            // 3. Descontar Stock 
            // Agrupamos por producto para evitar errores con múltiples sabores
            const stockDrops = cart.reduce((acc, item) => {
                acc[item.product.id] = (acc[item.product.id] || 0) + item.quantity
                return acc
            }, {})

            for (const [productId, qty] of Object.entries(stockDrops)) {
                const { data: pData } = await supabase
                    .from('products')
                    .select('stock')
                    .eq('id', productId)
                    .single()

                if (pData) {
                    await supabase
                        .from('products')
                        .update({ stock: pData.stock - qty })
                        .eq('id', productId)
                }
            }

            onToast('¡Reserva creada con éxito!', 'success')
            setCart([])
            setCustomer({ name: '', phone: '', address: '', notes: '' })
            setIsDelivery(false)
            // Recargar productos para ver stock actualizado
            const { data } = await supabase.from('products').select('*').order('name')
            setProducts(data || [])

        } catch (error) {
            console.error('Error checkout:', error)
            onToast('Error al procesar el pedido: ' + error.message, 'error')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex flex-col xl:flex-row h-full gap-6 lg:gap-8 animate-slide-up">
            {/* 1. Catálogo */}
            <div className="flex-[1.5] xl:flex-[1.8] flex flex-col min-h-0 bg-white/5 rounded-[32px] border border-white/10 overflow-hidden backdrop-blur-sm transition-all duration-500">
                <header className="p-4 lg:p-8 border-b border-white/10 shrink-0 bg-[#2d3748]/50">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h2 className="text-xl lg:text-3xl font-black text-white tracking-tighter uppercase leading-none">Catálogo Maestro</h2>
                            <p className="text-[9px] lg:text-[10px] text-white/40 uppercase font-bold tracking-[0.3em] mt-1 lg:mt-2">Selección de productos para venta</p>
                        </div>
                        {/* Buscador Simple */}
                        <div className="relative flex-1 max-w-xs">
                            <input
                                type="text"
                                placeholder="Buscar producto..."
                                className="w-full bg-white/10 border border-white/20 rounded-2xl py-2 px-4 pl-10 text-sm text-white focus:ring-4 focus:ring-[#3182ce]/20 outline-none transition-all placeholder:text-white/20"
                            />
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 opacity-20">🔍</span>
                        </div>
                    </div>
                </header>

                <div className="flex-1 overflow-y-auto p-4 lg:p-8 custom-scrollbar">
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 lg:gap-8">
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
                                    className={`bakery-card !bg-white border-slate-100 flex flex-col transition-all ${available <= 0 ? 'opacity-40 grayscale' : 'hover:shadow-xl hover:border-[#3182ce]/20'}`}
                                >
                                    <div className="p-6 lg:p-8 flex-1">
                                        <div className="mb-5">
                                            <h4 className="text-xl lg:text-2xl font-black text-[#2d3748] uppercase leading-tight mb-3 break-words">{product.name}</h4>
                                            <p className="text-base lg:text-lg font-bold text-[#3182ce] uppercase">
                                                {displayPrice.toFixed(2)}€
                                            </p>
                                        </div>

                                        {/* Selector de Tipo */}
                                        {types.length > 0 ? (
                                            <div className="mb-4">
                                                <label className="block text-xs lg:text-sm font-black text-slate-400 uppercase tracking-wider mb-2">Tipo:</label>
                                                <select
                                                    value={selectedTypeId || ''}
                                                    onChange={(e) => setProductFlavors(prev => ({ ...prev, [product.id]: parseInt(e.target.value) }))}
                                                    className="bakery-input w-full !py-3 !px-4 text-base !bg-slate-50 !border-slate-200 !text-slate-700"
                                                    disabled={available <= 0}
                                                >
                                                    {types.map(type => (
                                                        <option key={type.id} value={type.id}>{type.type_name}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        ) : (
                                            <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-xl">
                                                <p className="text-xs text-yellow-700 font-bold">Sin tipos configurados</p>
                                            </div>
                                        )}
                                    </div>

                                    <div className="px-6 py-4 lg:px-8 lg:py-5 border-t border-slate-100 flex items-center justify-between bg-slate-50">
                                        <span className="text-xs lg:text-sm font-black uppercase text-slate-400">Stock: {available}</span>
                                        <button
                                            onClick={() => available > 0 && selectedType && addToCart(product, selectedType, 1)}
                                            disabled={available <= 0}
                                            className={`px-5 py-3 rounded-xl font-black text-xs lg:text-sm uppercase tracking-widest transition-all ${available > 0
                                                ? 'bg-[#3182ce] text-white hover:bg-[#2c5aa0] active:scale-95'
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

            {/* 2. Carrito y Checkout */}
            <div className="flex-1 xl:max-w-md flex flex-col bg-[#2d3748] rounded-[32px] overflow-hidden shadow-2xl border border-white/10 transition-all duration-500 hover:border-white/20">
                {/* Ticket Summary */}
                <div className="flex-1 flex flex-col overflow-hidden">
                    <div className="p-6 bg-[#3182ce] text-white shrink-0 relative overflow-hidden">
                        <div className="relative z-10">
                            <h3 className="text-xl font-black uppercase tracking-tighter">Terminal Ticket</h3>
                            <p className="text-[9px] text-white/60 font-black uppercase tracking-[0.2em] mt-1">
                                {cart.length === 0 ? 'Esperando selección...' : `${cart.reduce((s, it) => s + it.quantity, 0)} PRODUCTOS`}
                            </p>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 lg:p-6 bg-[#1a202c] custom-scrollbar">
                        {cart.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-white/5 opacity-50">
                                <span className="text-6xl mb-4">🛒</span>
                                <p className="text-[10px] font-black uppercase tracking-widest">Cesta Vacía</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {cart.map((item, index) => (
                                    <div key={index} className="p-4 bg-white/5 rounded-2xl border border-white/5 group hover:border-white/10 transition-colors">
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
                                            <div className="flex items-center gap-1.5 bg-black/20 p-1 rounded-xl">
                                                <button onClick={() => updateQuantity(index, -1)} className="w-8 h-8 flex items-center justify-center bg-white/5 rounded-lg hover:bg-red-500/20 text-white/30 hover:text-red-500 transition-all font-black">-</button>
                                                <input
                                                    type="number"
                                                    min="1"
                                                    value={item.quantity}
                                                    onChange={(e) => setDirectQuantity(index, e.target.value)}
                                                    className="w-12 text-center text-xs font-black text-white bg-transparent border-none outline-none [-moz-appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                                />
                                                <button onClick={() => updateQuantity(index, 1)} className="w-8 h-8 flex items-center justify-center bg-white/5 rounded-lg hover:bg-[#48bb78]/20 text-white/30 hover:text-[#48bb78] transition-all font-black">+</button>
                                            </div>
                                            <button onClick={() => removeFromCart(index)} className="text-[9px] text-red-500/40 hover:text-red-500 font-black uppercase tracking-widest transition-colors">Quitar</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="p-6 bg-[#1a202c] border-t border-white/10">
                        <div className="flex justify-between items-center">
                            <span className="text-white/40 font-black text-[10px] uppercase tracking-widest">Total Devengado</span>
                            <span className="text-3xl lg:text-4xl font-black text-[#f6ad55] tracking-tighter">{total.toFixed(2)}€</span>
                        </div>
                    </div>
                </div>

                {/* Checkout Section */}
                <div className="p-4 lg:p-6 space-y-4 bg-white/5 border-t border-white/10">
                    <div className="flex gap-2 p-1 bg-black/20 rounded-xl">
                        <button onClick={() => setCustomerType('particular')} className={`flex-1 py-2 text-[9px] font-black uppercase rounded-lg transition-all ${customerType === 'particular' ? 'bg-[#3182ce] text-white shadow-lg' : 'text-white/20'}`}>👨‍💼 Particular</button>
                        <button onClick={() => setCustomerType('wholesale')} className={`flex-1 py-2 text-[9px] font-black uppercase rounded-lg transition-all ${customerType === 'wholesale' ? 'bg-[#f6ad55] text-white shadow-lg' : 'text-white/20'}`}>🏢 Tienda</button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <input
                            type="text" placeholder="Nombre"
                            className="bakery-input !bg-white/5 !text-white !border-white/10 !p-3 text-xs"
                            value={customer.name} onChange={e => setCustomer({ ...customer, name: e.target.value })}
                        />
                        <input
                            type="tel" placeholder="Teléfono"
                            className="bakery-input !bg-white/5 !text-white !border-white/10 !p-3 text-xs"
                            value={customer.phone} onChange={e => setCustomer({ ...customer, phone: e.target.value })}
                        />
                    </div>

                    <div className="flex gap-2 p-1 bg-black/20 rounded-xl">
                        <button onClick={() => setIsDelivery(false)} className={`flex-1 py-2 text-[9px] font-black uppercase rounded-lg transition-all ${!isDelivery ? 'bg-white/10 text-white' : 'text-white/20'}`}>🏪 Recogida</button>
                        <button onClick={() => setIsDelivery(true)} className={`flex-1 py-2 text-[9px] font-black uppercase rounded-lg transition-all ${isDelivery ? 'bg-[#3182ce] text-white' : 'text-white/20'}`}>🚚 Entrega</button>
                    </div>

                    {isDelivery && (
                        <input
                            type="text" placeholder="Dirección de entrega"
                            className="bakery-input !bg-white/5 !text-white !border-white/10 !p-3 text-xs"
                            value={customer.address} onChange={e => setCustomer({ ...customer, address: e.target.value })}
                        />
                    )}

                    <div className="grid grid-cols-2 gap-3">
                        <textarea
                            placeholder="Notas"
                            className="bakery-input !bg-white/5 !text-white !border-white/10 !p-3 text-xs resize-none h-12"
                            value={customer.notes} onChange={e => setCustomer({ ...customer, notes: e.target.value })}
                        />
                        <div className="space-y-1">
                            <label className="text-[8px] font-black text-[#f6ad55] uppercase tracking-widest ml-1">Entrega *</label>
                            <input
                                type="date"
                                required
                                className="w-full p-2.5 bg-[#f6ad55]/5 border border-[#f6ad55]/20 rounded-xl text-[10px] font-bold text-white outline-none"
                                value={deliveryDate}
                                onChange={e => setDeliveryDate(e.target.value)}
                            />
                        </div>
                    </div>

                    <button
                        onClick={handleCheckout}
                        disabled={cart.length === 0 || loading || !customer.name || (isDelivery && !customer.address) || !deliveryDate}
                        className="bakery-button-primary w-full !py-4 shadow-xl disabled:opacity-20 flex items-center justify-center"
                    >
                        {loading ? "Procesando..." : "Confirmar Reserva ⚡"}
                    </button>
                </div>
            </div>
        </div>
    )
}
