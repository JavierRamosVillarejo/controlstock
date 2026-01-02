import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export const useOrderModal = ({ isOpen, onClose, orderToEdit, onOrderSaved, onToast }) => {
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        customer_name: '',
        customer_phone: '',
        customer_address: '',
        delivery_type: 'pickup',
        customer_type: 'particular',
        notes: '',
        delivery_date: ''
    })

    useEffect(() => {
        if (orderToEdit) {
            setFormData({
                customer_name: orderToEdit.customer_name || '',
                customer_phone: orderToEdit.customer_phone || '',
                customer_address: orderToEdit.customer_address || '',
                delivery_type: orderToEdit.delivery_type || 'pickup',
                customer_type: orderToEdit.customer_type || 'particular',
                notes: orderToEdit.notes || '',
                delivery_date: orderToEdit.delivery_date || ''
            })
        }
    }, [orderToEdit])

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)

        try {
            const { error } = await supabase
                .from('orders')
                .update({
                    customer_name: formData.customer_name,
                    customer_phone: formData.customer_phone,
                    customer_address: formData.customer_address,
                    delivery_type: formData.delivery_type,
                    customer_type: formData.customer_type,
                    notes: formData.notes,
                    delivery_date: formData.delivery_date
                })
                .eq('id', orderToEdit.id)

            if (error) throw error

            onToast('Pedido actualizado con éxito', 'success')
            onOrderSaved()
            onClose()
        } catch (err) {
            console.error('Error al actualizar pedido:', err)
            onToast('Error al guardar: ' + err.message, 'error')
        } finally {
            setLoading(false)
        }
    }

    return {
        loading,
        formData,
        setFormData,
        handleSubmit
    }
}
