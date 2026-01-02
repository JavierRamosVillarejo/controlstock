import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export const usePOS = (onToast) => {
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
    const [isCartOpen, setIsCartOpen] = useState(false) // Mobile Cart Toggle
    const [checkoutStep, setCheckoutStep] = useState('cart') // 'cart' | 'details'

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

    return {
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
    }
}
