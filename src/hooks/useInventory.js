import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { adjustStock, getMovementHistory } from '../lib/inventoryService'

export const useInventory = (onToast) => {
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)
    const [isProductModalOpen, setIsProductModalOpen] = useState(false)
    const [productToEdit, setProductToEdit] = useState(null)

    // Adjustment State
    const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false)
    const [adjustProduct, setAdjustProduct] = useState(null)
    const [adjustType, setAdjustType] = useState('add') // 'add' | 'remove'
    const [adjustQuantity, setAdjustQuantity] = useState('')
    const [adjustReason, setAdjustReason] = useState('RESTOCK')
    const [adjustNotes, setAdjustNotes] = useState('')
    const [movementHistory, setMovementHistory] = useState([])
    const [loadingHistory, setLoadingHistory] = useState(false)

    // Cargar productos
    const fetchProducts = async () => {
        setLoading(true)
        try {
            // 1. Get All Products
            const { data: productsData } = await supabase.from('products').select('*').order('name')

            // 2. Get All Order Items
            const { data: items } = await supabase
                .from('order_items')
                .select(`
                    product_id,
                    quantity,
                    orders!inner (
                        status
                    )
                `)

            // Fetch types count
            const { data: typesData } = await supabase.from('product_types').select('product_id')
            const typesCount = {}
            typesData?.forEach(t => {
                typesCount[t.product_id] = (typesCount[t.product_id] || 0) + 1
            })

            // 3. Map stats to each product
            const productsWithStats = productsData.map(p => {
                let reserved = 0
                let sold = 0

                if (items) {
                    items.filter(item => item.product_id === p.id).forEach(item => {
                        if (item.orders.status === 'pending') {
                            reserved += item.quantity
                        } else if (item.orders.status === 'completed') {
                            sold += item.quantity
                        }
                    })
                }

                return {
                    ...p,
                    stats: {
                        available: p.stock,
                        reserved,
                        sold,
                        total: p.stock + reserved,
                        typesCount: typesCount[p.id] || 0
                    }
                }
            })

            setProducts(productsWithStats)

        } catch (err) {
            console.error(err)
            onToast('Error al cargar inventario', 'error')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchProducts()
    }, [])

    const openAdjustModal = async (product) => {
        setAdjustProduct(product)
        setAdjustType('add')
        setAdjustQuantity('')
        setAdjustReason('RESTOCK')
        setAdjustNotes('')
        setIsAdjustModalOpen(true)
        loadHistory(product.id)
    }

    const loadHistory = async (productId) => {
        setLoadingHistory(true)
        try {
            const history = await getMovementHistory(productId)
            setMovementHistory(history || [])
        } catch (error) {
            console.error('Load history error:', error)
            onToast(`Error historia: ${error.message || error.error_description || 'Desconocido'}`, 'error')
        } finally {
            setLoadingHistory(false)
        }
    }

    const handleAdjustment = async (e) => {
        e.preventDefault()
        if (!adjustQuantity || parseFloat(adjustQuantity) <= 0) return

        setLoading(true)
        try {
            const qty = adjustType === 'add' ? parseInt(adjustQuantity) : -parseInt(adjustQuantity)
            await adjustStock(adjustProduct.id, qty, adjustReason, adjustNotes)

            onToast('Stock ajustado correctamente', 'success')
            setIsAdjustModalOpen(false)
            fetchProducts()
        } catch (error) {
            console.error('Adjust stock error:', error)
            onToast(`Error ajuste: ${error.message}`, 'error')
        } finally {
            setLoading(false)
        }
    }

    const handleEditProduct = (product) => {
        setProductToEdit(product)
        setIsProductModalOpen(true)
    }

    const handleNewProduct = () => {
        setProductToEdit(null)
        setIsProductModalOpen(true)
    }

    return {
        products,
        loading,
        isProductModalOpen,
        setIsProductModalOpen,
        productToEdit,
        isAdjustModalOpen,
        setIsAdjustModalOpen,
        adjustProduct,
        adjustType,
        setAdjustType,
        adjustQuantity,
        setAdjustQuantity,
        adjustReason,
        setAdjustReason,
        adjustNotes,
        setAdjustNotes,
        movementHistory,
        loadingHistory,
        fetchProducts,
        openAdjustModal,
        handleAdjustment,
        handleEditProduct,
        handleNewProduct
    }
}
