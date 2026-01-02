import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export const useProductModal = ({ isOpen, onClose, onProductSaved, onToast, productToEdit }) => {
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        name: '',
        price: '',
        price_wholesale: '',
        stock: '',
        description: ''
    })
    const [productTypes, setProductTypes] = useState([])
    const [newType, setNewType] = useState({ type_name: '', price: '', price_wholesale: '' })

    useEffect(() => {
        if (isOpen) {
            setFormData({
                name: productToEdit?.name || '',
                price: productToEdit?.price || '',
                price_wholesale: productToEdit?.price_wholesale || '',
                stock: productToEdit?.stock || '0',
                description: productToEdit?.description || ''
            })

            // Cargar tipos si estamos editando
            if (productToEdit) {
                loadProductTypes(productToEdit.id)
            } else {
                setProductTypes([])
            }
        }
    }, [isOpen, productToEdit])

    const loadProductTypes = async (productId) => {
        try {
            const { data, error } = await supabase
                .from('product_types')
                .select('*')
                .eq('product_id', productId)
                .order('type_name')

            if (error) throw error
            setProductTypes(data || [])
        } catch (error) {
            console.error('Error loading types:', error)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)

        const payload = {
            ...formData,
            price: parseFloat(formData.price),
            price_wholesale: formData.price_wholesale ? parseFloat(formData.price_wholesale) : null,
            stock: parseInt(formData.stock, 10)
        }

        try {
            let productId = productToEdit?.id

            if (productToEdit) {
                // Update existing product
                const { error } = await supabase
                    .from('products')
                    .update(payload)
                    .eq('id', productToEdit.id)
                if (error) throw error
            } else {
                // Create new product
                const { data, error } = await supabase
                    .from('products')
                    .insert([payload])
                    .select()
                if (error) throw error
                productId = data[0].id
            }

            // Save product types
            if (productTypes.length > 0) {
                // Delete existing types for this product
                await supabase
                    .from('product_types')
                    .delete()
                    .eq('product_id', productId)

                // Insert new types
                const typesPayload = productTypes.map(type => ({
                    product_id: productId,
                    type_name: type.type_name,
                    price: parseFloat(type.price),
                    price_wholesale: type.price_wholesale ? parseFloat(type.price_wholesale) : null
                }))

                const { error: typesError } = await supabase
                    .from('product_types')
                    .insert(typesPayload)

                if (typesError) throw typesError
            }

            onToast(productToEdit ? 'Producto actualizado' : 'Producto creado', 'success')
            onProductSaved()
            onClose()
        } catch (error) {
            console.error('Error saving product:', error)
            onToast('Error: ' + error.message, 'error')
        } finally {
            setLoading(false)
        }
    }

    const addType = () => {
        if (!newType.type_name || !newType.price) {
            onToast('Completa nombre y precio del tipo', 'warning')
            return
        }

        // Check if type name already exists
        if (productTypes.some(t => t.type_name.toLowerCase() === newType.type_name.toLowerCase())) {
            onToast('Ya existe un tipo con ese nombre', 'warning')
            return
        }

        setProductTypes([...productTypes, { ...newType }])
        setNewType({ type_name: '', price: '', price_wholesale: '' })
    }

    const removeType = (index) => {
        setProductTypes(productTypes.filter((_, i) => i !== index))
    }

    const updateType = (index, field, value) => {
        const updatedTypes = [...productTypes]
        updatedTypes[index] = { ...updatedTypes[index], [field]: value }
        setProductTypes(updatedTypes)
    }

    const handleDelete = async () => {
        if (!confirm('¿Estás seguro de que quieres eliminar este producto?')) return
        setLoading(true)
        try {
            const { error } = await supabase
                .from('products')
                .delete()
                .eq('id', productToEdit.id)

            if (error) throw error
            onToast('Producto eliminado', 'info')
            onProductSaved()
            onClose()
        } catch (error) {
            console.error('Error deleting:', error)
            onToast('Error al eliminar: ' + error.message, 'error')
        } finally {
            setLoading(false)
        }
    }

    return {
        loading,
        formData,
        setFormData,
        productTypes,
        newType,
        setNewType,
        handleSubmit,
        addType,
        updateType,
        removeType,
        handleDelete
    }
}
