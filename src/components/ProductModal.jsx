
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export default function ProductModal({ isOpen, onClose, onProductSaved, onToast, productToEdit = null }) {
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

    if (!isOpen) return null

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

    return (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4 z-[100] animate-in fade-in duration-300">
            <div className="bg-white rounded-[32px] shadow-2xl max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-300 border border-white/20">
                {/* Header Premium */}
                <div className="bg-[#2d3748] p-8 text-white relative overflow-hidden shrink-0">
                    <div className="relative z-10">
                        <h2 className="text-3xl font-black uppercase tracking-tighter flex items-center gap-3">
                            <span className="h-10 w-10 bg-[#f6ad55] rounded-xl flex items-center justify-center text-white italic font-black text-lg shadow-lg">R</span>
                            {productToEdit ? 'Detalles del Maestro' : 'Nuevo Registro'}
                        </h2>
                        <p className="text-white/50 text-[10px] font-black uppercase tracking-[0.3em] mt-2">Gestión de Inventario • Terminal V1.2</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="absolute top-8 right-8 text-white/30 hover:text-white transition-colors bg-white/5 p-3 rounded-2xl border border-white/10"
                    >
                        ✕
                    </button>
                    <div className="absolute -right-4 -bottom-4 text-8xl font-black italic text-white/5 uppercase select-none tracking-tighter">PRODUCT</div>
                </div>

                <div className="overflow-y-auto custom-scrollbar-dark flex-1">
                    <form onSubmit={handleSubmit} className="p-8 space-y-6">
                        <div>
                            <label className="block text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2 ml-1">Nombre Comercial</label>
                            <input
                                type="text"
                                required
                                placeholder="Ej. Roscón de Reyes"
                                className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl text-base font-bold text-gray-900 focus:ring-4 focus:ring-[#3182ce]/10 focus:border-[#3182ce] outline-none transition-all placeholder:text-gray-300"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-5">
                            <div className="space-y-2">
                                <label className="block text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2 ml-1">Tarifa Particular</label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        step="0.01"
                                        required
                                        className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl text-base font-bold text-gray-900 focus:ring-4 focus:ring-[#3182ce]/10 focus:border-[#3182ce] outline-none transition-all pl-10"
                                        value={formData.price}
                                        onChange={e => setFormData({ ...formData, price: e.target.value })}
                                    />
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">€</span>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="block text-[10px] font-black text-[#3182ce] uppercase tracking-[0.2em] mb-2 ml-1">Tarifa Tienda</label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        step="0.01"
                                        className="w-full p-4 bg-[#3182ce]/5 border border-[#3182ce]/10 rounded-2xl text-base font-bold text-[#3182ce] focus:ring-4 focus:ring-[#3182ce]/10 focus:border-[#3182ce] outline-none transition-all pl-10"
                                        value={formData.price_wholesale}
                                        onChange={e => setFormData({ ...formData, price_wholesale: e.target.value })}
                                    />
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#3182ce]/40 font-bold">€</span>
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-[10px] font-black text-[#48bb78] uppercase tracking-[0.2em] mb-2 ml-1">Stock de Arranque</label>
                            <input
                                type="number"
                                required
                                className="w-full p-4 bg-[#48bb78]/5 border border-[#48bb78]/10 rounded-2xl text-base font-bold text-[#48bb78] focus:ring-4 focus:ring-[#48bb78]/10 focus:border-[#48bb78] outline-none transition-all"
                                value={formData.stock}
                                onChange={e => setFormData({ ...formData, stock: e.target.value })}
                            />
                        </div>

                        <div>
                            <label className="block text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2 ml-1">Descripción Logística</label>
                            <textarea
                                className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl text-base font-bold text-gray-900 focus:ring-4 focus:ring-[#3182ce]/10 focus:border-[#3182ce] outline-none transition-all resize-none placeholder:text-gray-300"
                                rows="3"
                                placeholder="Detalles sobre ingredientes, empaquetado..."
                                value={formData.description}
                                onChange={e => setFormData({ ...formData, description: e.target.value })}
                            />
                        </div>

                        {/* Sección de Tipos de Producto */}
                        <div className="border-t border-gray-200 pt-6">
                            <label className="block text-[10px] font-black text-[#f6ad55] uppercase tracking-[0.2em] mb-3 ml-1">Tipos / Variantes</label>

                            {/* Lista de tipos existentes */}
                            {productTypes.length > 0 && (
                                <div className="space-y-2 mb-4">
                                    {productTypes.map((type, index) => (
                                        <div key={index} className="flex items-center gap-3 p-3 bg-[#f6ad55]/5 border border-[#f6ad55]/20 rounded-xl">
                                            <div className="flex-1 grid grid-cols-3 gap-2 text-sm">
                                                <span className="font-black text-gray-900">{type.type_name}</span>
                                                <span className="font-bold text-[#3182ce]">{type.price}€</span>
                                                <span className="font-bold text-[#f6ad55]">{type.price_wholesale || '-'}€ (Mayor)</span>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => removeType(index)}
                                                className="text-red-500/40 hover:text-red-500 font-black text-xs transition-colors"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Añadir nuevo tipo */}
                            <div className="space-y-3 p-4 bg-gray-50 rounded-2xl border border-gray-200">
                                <div>
                                    <input
                                        type="text"
                                        placeholder="Nombre del tipo (ej: Chocolate)"
                                        className="w-full p-3 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-900 focus:ring-2 focus:ring-[#f6ad55]/20 focus:border-[#f6ad55] outline-none transition-all placeholder:text-gray-300"
                                        value={newType.type_name}
                                        onChange={e => setNewType({ ...newType, type_name: e.target.value })}
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <input
                                        type="number"
                                        step="0.01"
                                        placeholder="Precio"
                                        className="w-full p-3 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-900 focus:ring-2 focus:ring-[#f6ad55]/20 focus:border-[#f6ad55] outline-none transition-all placeholder:text-gray-300"
                                        value={newType.price}
                                        onChange={e => setNewType({ ...newType, price: e.target.value })}
                                    />
                                    <input
                                        type="number"
                                        step="0.01"
                                        placeholder="P. Mayorista"
                                        className="w-full p-3 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-900 focus:ring-2 focus:ring-[#f6ad55]/20 focus:border-[#f6ad55] outline-none transition-all placeholder:text-gray-300"
                                        value={newType.price_wholesale}
                                        onChange={e => setNewType({ ...newType, price_wholesale: e.target.value })}
                                    />
                                </div>
                                <button
                                    type="button"
                                    onClick={addType}
                                    className="w-full py-3 bg-[#f6ad55] text-white font-black text-xs uppercase tracking-widest rounded-xl hover:bg-[#ed8936] transition-all"
                                >
                                    + Añadir Tipo
                                </button>
                            </div>
                        </div>

                        {/* Footer Actions */}
                        <div className="flex gap-4 pt-4">
                            {productToEdit && (
                                <button
                                    type="button"
                                    onClick={handleDelete}
                                    className="px-6 py-4 bg-red-50 text-red-600 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-red-100 transition-all active:scale-95"
                                >
                                    Eliminar
                                </button>
                            )}
                            <div className="flex flex-1 gap-4">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="flex-1 px-6 py-4 bg-gray-100 text-gray-400 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-gray-200 transition-all active:scale-95"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-[2] px-6 py-4 bg-[#f6ad55] text-white rounded-2xl font-black text-[11px] uppercase tracking-widest hover:bg-[#ed8936] shadow-xl shadow-orange-200 transition-all active:scale-[0.98] disabled:opacity-50"
                                >
                                    {loading ? 'Guardando...' : '💾 Confirmar Cambios'}
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    )
}
