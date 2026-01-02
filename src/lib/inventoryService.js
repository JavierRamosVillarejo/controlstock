import { supabase } from './supabase'

/**
 * Ajusta el stock de un producto y registra el movimiento.
 * @param {string} productId - ID del producto
 * @param {number} quantity - Cantidad a ajustar (positivo o negativo)
 * @param {string} reason - Motivo ('SALE', 'RESTOCK', 'LOSS', 'ADJUSTMENT', 'INTERNAL')
 * @param {string} notes - Notas opcionales
 * @returns {Promise<{ new_stock: number, product_name: string }>}
 */
export const adjustStock = async (productId, quantity, reason, notes = '') => {
    try {
        // 1. Get current stock
        const { data: product, error: fetchError } = await supabase
            .from('products')
            .select('stock, name')
            .eq('id', productId)
            .single()

        if (fetchError) throw fetchError

        // 2. Calculate
        const newStock = product.stock + quantity

        // 3. Update Product
        const { error: updateError } = await supabase
            .from('products')
            .update({ stock: newStock })
            .eq('id', productId)

        if (updateError) throw updateError

        // 4. Record Movement
        const { error: historyError } = await supabase
            .from('inventory_movements')
            .insert([{
                product_id: productId,
                quantity: quantity,
                reason_type: reason,
                notes: notes,
                created_at: new Date()
            }])

        if (historyError) {
            console.error('Error recording history:', historyError)
            // Non-blocking error for history
        }

        return { new_stock: newStock, product_name: product.name }
    } catch (error) {
        console.error('Error adjusting stock:', error)
        throw error
    }
}

/**
 * Obtiene el historial de movimientos de un producto.
 * @param {string} productId
 * @param {number} limit
 * @returns {Promise<Array>}
 */
export const getMovementHistory = async (productId, limit = 50) => {
    try {
        const { data, error } = await supabase
            .from('inventory_movements')
            .select('*')
            .eq('product_id', productId)
            .order('created_at', { ascending: false })
            .limit(limit)

        if (error) throw error
        return data
    } catch (error) {
        console.error('Error fetching history:', error)
        throw error
    }
}
