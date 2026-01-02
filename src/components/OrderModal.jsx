import { useOrderModal } from '../hooks/useOrderModal'

export default function OrderModal({ isOpen, onClose, orderToEdit, onOrderSaved, onToast }) {
    const {
        loading,
        formData,
        setFormData,
        handleSubmit
    } = useOrderModal({ isOpen, onClose, orderToEdit, onOrderSaved, onToast })

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="bg-[#C05621] p-6 text-white relative">
                    <h2 className="text-2xl font-black uppercase tracking-tight">Editar Pedido #{String(orderToEdit?.id).slice(0, 5)}</h2>
                    <p className="text-[#FDFBF7]/80 text-sm font-medium">Modifica los detalles del cliente o entrega</p>
                    <button
                        onClick={onClose}
                        className="absolute top-6 right-6 hover:bg-white/20 p-2 rounded-full transition-colors"
                    >
                        ✕
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    {/* Customer Info */}
                    <div className="space-y-4">
                        <div>
                            <label className="block text-[10px] font-black text-[#8C7E76] uppercase tracking-widest mb-1.5 ml-1">Nombre del Cliente</label>
                            <input
                                required
                                type="text"
                                className="w-full p-3.5 bg-[#FDFBF7] border border-[#C05621]/20 rounded-2xl focus:ring-2 focus:ring-[#C05621]/20 outline-none font-bold text-[#4A403A] transition-all focus:bg-white"
                                value={formData.customer_name}
                                onChange={e => setFormData({ ...formData, customer_name: e.target.value })}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[10px] font-black text-[#8C7E76] uppercase tracking-widest mb-1.5 ml-1">Teléfono</label>
                                <input
                                    type="tel"
                                    className="w-full p-3.5 bg-[#FDFBF7] border border-[#C05621]/20 rounded-2xl focus:ring-2 focus:ring-[#C05621]/20 outline-none font-bold text-[#4A403A] transition-all focus:bg-white"
                                    value={formData.customer_phone}
                                    onChange={e => setFormData({ ...formData, customer_phone: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-[#8C7E76] uppercase tracking-widest mb-1.5 ml-1">Tarifa</label>
                                <select
                                    className="w-full p-3.5 bg-[#FDFBF7] border border-[#C05621]/20 rounded-2xl focus:ring-2 focus:ring-[#C05621]/20 outline-none font-bold text-[#4A403A] transition-all focus:bg-white"
                                    value={formData.customer_type}
                                    onChange={e => setFormData({ ...formData, customer_type: e.target.value })}
                                >
                                    <option value="particular">👨‍💼 Particular</option>
                                    <option value="wholesale">🏢 Tienda</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-[10px] font-black text-[#8C7E76] uppercase tracking-widest mb-1.5 ml-1">Dirección de Entrega</label>
                            <input
                                type="text"
                                className="w-full p-3.5 bg-[#FDFBF7] border border-[#C05621]/20 rounded-2xl focus:ring-2 focus:ring-[#C05621]/20 outline-none font-bold text-[#4A403A] transition-all focus:bg-white"
                                value={formData.customer_address}
                                onChange={e => setFormData({ ...formData, customer_address: e.target.value })}
                                placeholder="Solo necesario para Domicilio"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[10px] font-black text-[#8C7E76] uppercase tracking-widest mb-1.5 ml-1">Entrega</label>
                                <select
                                    className="w-full p-3.5 bg-[#FDFBF7] border border-[#C05621]/20 rounded-2xl focus:ring-2 focus:ring-[#C05621]/20 outline-none font-bold text-[#4A403A] transition-all focus:bg-white"
                                    value={formData.delivery_type}
                                    onChange={e => setFormData({ ...formData, delivery_type: e.target.value })}
                                >
                                    <option value="pickup">🏢 Recogida</option>
                                    <option value="delivery">🛵 Domicilio</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-[#8C7E76] uppercase tracking-widest mb-1.5 ml-1">Fecha de Entrega *</label>
                                <input
                                    type="date"
                                    required
                                    className="w-full p-3.5 bg-[#FDFBF7] border border-[#C05621]/20 rounded-2xl focus:ring-2 focus:ring-[#C05621]/20 outline-none font-bold text-[#C05621] transition-all focus:bg-white"
                                    value={formData.delivery_date}
                                    onChange={e => setFormData({ ...formData, delivery_date: e.target.value })}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-[10px] font-black text-[#8C7E76] uppercase tracking-widest mb-1.5 ml-1">Notas del Pedido</label>
                            <textarea
                                className="w-full p-3.5 bg-[#FDFBF7] border border-[#C05621]/20 rounded-2xl focus:ring-2 focus:ring-[#C05621]/20 outline-none font-bold text-[#4A403A] transition-all focus:bg-white resize-none"
                                rows="3"
                                value={formData.notes}
                                onChange={e => setFormData({ ...formData, notes: e.target.value })}
                            />
                        </div>
                    </div>

                    {/* Footer Buttons */}
                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-6 py-4 bg-gray-100 text-[#8C7E76] rounded-2xl font-black uppercase tracking-widest hover:bg-gray-200 transition-colors"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={loading || !formData.delivery_date}
                            className="flex-[2] px-6 py-4 bg-[#C05621] text-white rounded-2xl font-black uppercase tracking-widest hover:bg-[#9C4215] shadow-lg shadow-[#C05621]/20 transition-all active:scale-95 disabled:opacity-50"
                        >
                            {loading ? 'Guardando...' : '💾 Guardar Cambios'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
