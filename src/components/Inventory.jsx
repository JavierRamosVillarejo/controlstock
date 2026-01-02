import { useInventory } from '../hooks/useInventory'
import ProductModal from './ProductModal'

export default function Inventory({ onToast }) {
    const {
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
    } = useInventory(onToast)

    return (
        <div className="space-y-10">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center bg-[#C05621]/5 p-6 lg:p-8 rounded-3xl border border-[#C05621]/10 relative overflow-hidden backdrop-blur-md gap-4">
                <div className="relative z-10">
                    <h2 className="text-2xl lg:text-3xl font-black text-[#C05621] tracking-tighter uppercase">Maestro de Inventario</h2>
                    <p className="text-[#8C7E76] font-medium text-xs lg:text-sm mt-1">Sincronización logística Fortuna • Tiempo Real</p>
                </div>
                <button
                    onClick={handleNewProduct}
                    className="bakery-button-primary w-full md:w-auto flex items-center justify-center gap-3 relative z-10"
                >
                    <span className="text-lg">➕</span> Registrar Producto
                </button>
                <div className="text-6xl lg:text-8xl opacity-5 select-none absolute -right-4 -bottom-4 font-black italic text-[#C05621] uppercase tracking-tighter">STOCK</div>
            </header>

            {loading ? (
                <div className="text-center py-20 flex flex-col items-center gap-4">
                    <div className="animate-spin h-12 w-12 border-4 border-[#C05621] border-t-transparent rounded-full shadow-lg"></div>
                    <p className="text-[#8C7E76] font-black uppercase tracking-widest text-xs">Cargando datos maestros...</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 lg:gap-8 animate-slide-up">
                    {products.map(product => (
                        <div key={product.id} className="bakery-card border-[#C05621]/10 group transition-all duration-500 hover:border-[#C05621]/30">
                            {/* Header del Producto */}
                            <div className="bakery-card-header !bg-[#C05621] !p-4 lg:!p-6 flex justify-between items-start">
                                {/* Left: Info */}
                                <div className="flex items-center gap-4 lg:gap-5 min-w-0 flex-1 mr-4">
                                    <div className="h-12 w-12 lg:h-14 lg:w-14 bg-white/10 rounded-2xl flex items-center justify-center text-xl lg:text-2xl font-black italic border border-white/20 shrink-0 text-white">
                                        F
                                    </div>
                                    <div className="min-w-0">
                                        <h3 className="text-lg lg:text-2xl font-black text-white leading-none uppercase tracking-tighter truncate">{product.name}</h3>
                                        <div className="flex flex-wrap gap-2 lg:gap-4 mt-2">
                                            <span className="bg-[#48bb78] text-white px-3 py-1 rounded-full font-black text-xs lg:text-sm uppercase tracking-wide">P: {product.price.toFixed(2)}€</span>
                                            <span className="bg-white text-[#C05621] px-3 py-1 rounded-full font-black text-xs lg:text-sm uppercase tracking-wide">T: {product.price_wholesale.toFixed(2)}€</span>
                                            {product.stats.typesCount > 0 && (
                                                <span className="px-2 py-0.5 rounded-md bg-[#D69E2E] text-white font-black text-xs lg:text-sm uppercase tracking-wider">
                                                    {product.stats.typesCount} Tipos
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Right: Stock & Edit */}
                                <div className="flex flex-col items-end gap-3 shrink-0">
                                    <div className="flex items-center justify-end gap-3 bg-black/10 px-3 py-1 rounded-lg border border-white/10">
                                        <span className="text-[10px] text-white/60 font-black uppercase tracking-widest">Stock</span>
                                        <span className={`text-2xl font-black ${product.stock <= 5 ? 'text-red-200' : 'text-white'}`}>
                                            {product.stock}
                                        </span>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); openAdjustModal(product) }}
                                            className="w-6 h-6 flex items-center justify-center bg-[#D69E2E] text-white rounded-md hover:bg-[#b7791f] transition-colors shadow-sm"
                                            title="Ajuste Rápido"
                                        >
                                            ⚡
                                        </button>
                                    </div>

                                    <button
                                        onClick={() => handleEditProduct(product)}
                                        className="w-full px-4 py-2 bg-white text-[#C05621] rounded-xl hover:bg-white/90 font-black text-xs uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center gap-2 shadow-lg"
                                    >
                                        ⚙️ <span className="hidden sm:inline">Editar</span>
                                    </button>
                                </div>
                            </div>

                            {/* Métricas del Producto */}
                            <div className="bakery-card-body grid grid-cols-2 sm:grid-cols-4 gap-3 lg:gap-4 !p-4 lg:!p-6">
                                {/* Available */}
                                <div className="bg-[#48bb78]/5 p-3 lg:p-5 rounded-2xl border border-[#48bb78]/10 group-hover:border-[#48bb78]/30 transition-all">
                                    <p className="text-[9px] lg:text-[10px] font-black text-[#48bb78] uppercase tracking-[0.2em] mb-1 lg:mb-2">Disponibles</p>
                                    <h4 className="text-2xl lg:text-4xl font-black text-[#4A403A] tracking-tighter leading-none">{product.stats.available}</h4>
                                </div>

                                {/* Reserved */}
                                <div className="bg-[#D69E2E]/5 p-3 lg:p-5 rounded-2xl border border-[#D69E2E]/10 group-hover:border-[#D69E2E]/30 transition-all">
                                    <p className="text-[9px] lg:text-[10px] font-black text-[#D69E2E] uppercase tracking-[0.2em] mb-1 lg:mb-2">Reservados</p>
                                    <h4 className="text-2xl lg:text-4xl font-black text-[#4A403A] tracking-tighter leading-none">{product.stats.reserved}</h4>
                                </div>

                                {/* Sold */}
                                <div className="bg-[#C05621]/5 p-3 lg:p-5 rounded-2xl border border-[#C05621]/10 group-hover:border-[#C05621]/30 transition-all">
                                    <p className="text-[9px] lg:text-[10px] font-black text-[#C05621] uppercase tracking-[0.2em] mb-1 lg:mb-2">Vendidos</p>
                                    <h4 className="text-2xl lg:text-4xl font-black text-[#4A403A] tracking-tighter leading-none">{product.stats.sold}</h4>
                                </div>

                                {/* Total */}
                                <div className="bg-slate-50 p-3 lg:p-5 rounded-2xl border border-[#4A403A]/5 group-hover:border-[#4A403A]/10 transition-all">
                                    <p className="text-[9px] lg:text-[10px] font-black text-[#8C7E76] uppercase tracking-[0.2em] mb-1 lg:mb-2">Total</p>
                                    <h4 className="text-2xl lg:text-4xl font-black text-[#8C7E76] tracking-tighter leading-none">{product.stats.total}</h4>
                                </div>
                            </div>
                        </div>
                    ))}

                    {products.length === 0 && (
                        <div className="bg-[#4A403A]/5 p-20 rounded-3xl border-2 border-dashed border-[#4A403A]/10 flex flex-col items-center justify-center text-[#4A403A]/40 xl:col-span-2">
                            <span className="text-6xl mb-4">🏪</span>
                            <p className="text-xl font-black uppercase tracking-widest">Base de datos vacía</p>
                            <p className="text-sm font-medium mt-2">Inicia el registro maestro para continuar</p>
                        </div>
                    )}
                </div>
            )}

            {/* Modal de Ajuste de Stock */}
            {isAdjustModalOpen && adjustProduct && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
                        <div className="p-6 bg-[#2d3748] text-white flex justify-between items-center shrink-0">
                            <div>
                                <h3 className="text-xl font-black uppercase tracking-tight">Ajuste de Stock</h3>
                                <p className="text-xs text-white/60 font-bold uppercase tracking-widest">{adjustProduct.name}</p>
                            </div>
                            <button onClick={() => setIsAdjustModalOpen(false)} className="text-white/40 hover:text-white text-2xl">×</button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6">
                            <form onSubmit={handleAdjustment} className="space-y-6">
                                {/* Selector de Acción */}
                                <div className="flex bg-slate-100 p-1 rounded-xl">
                                    <button
                                        type="button"
                                        onClick={() => setAdjustType('add')}
                                        className={`flex-1 py-3 rounded-lg font-black uppercase text-xs tracking-widest transition-all ${adjustType === 'add' ? 'bg-[#48bb78] text-white shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
                                    >
                                        ➕ Entrada
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setAdjustType('remove')}
                                        className={`flex-1 py-3 rounded-lg font-black uppercase text-xs tracking-widest transition-all ${adjustType === 'remove' ? 'bg-red-500 text-white shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
                                    >
                                        ➖ Salida
                                    </button>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Cantidad</label>
                                        <input
                                            type="number"
                                            min="1"
                                            required
                                            value={adjustQuantity}
                                            onChange={(e) => setAdjustQuantity(e.target.value)}
                                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-2xl font-black text-[#2d3748] outline-none focus:border-[#3182ce] text-center"
                                            autoFocus
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Motivo</label>
                                        <select
                                            value={adjustReason}
                                            onChange={(e) => setAdjustReason(e.target.value)}
                                            className="w-full p-3 h-[58px] bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-[#2d3748] outline-none focus:border-[#3182ce]"
                                        >
                                            <option value="RESTOCK">Reposición</option>
                                            <option value="SALE">Venta Directa</option>
                                            <option value="LOSS">Merma / Daño</option>
                                            <option value="ADJUSTMENT">Ajuste Inventario</option>
                                            <option value="INTERNAL">Consumo Interno</option>
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Notas (Opcional)</label>
                                    <textarea
                                        value={adjustNotes}
                                        onChange={(e) => setAdjustNotes(e.target.value)}
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-[#2d3748] outline-none focus:border-[#3182ce] resize-none h-20"
                                        placeholder="Detalles del ajuste..."
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className={`w-full py-4 rounded-xl font-black uppercase tracking-widest text-white shadow-lg transition-transform active:scale-95 ${adjustType === 'add' ? 'bg-[#48bb78] hover:bg-[#38a169]' : 'bg-red-500 hover:bg-red-600'}`}
                                >
                                    {loading ? 'Guardando...' : 'Confirmar Ajuste'}
                                </button>
                            </form>

                            {/* Historial Reciente */}
                            <div className="mt-8 pt-6 border-t border-slate-100">
                                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Últimos Movimientos</h4>
                                {loadingHistory ? (
                                    <div className="text-center py-4 text-slate-400 text-xs">Cargando...</div>
                                ) : (
                                    <div className="space-y-3 max-h-40 overflow-y-auto custom-scrollbar">
                                        {movementHistory.length === 0 ? (
                                            <div className="text-center py-2 text-slate-300 text-xs italic">Sin movimientos registrados</div>
                                        ) : (
                                            movementHistory.map((mov) => (
                                                <div key={mov.id} className="flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-100">
                                                    <div>
                                                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-black uppercase ${mov.quantity > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                            {mov.reason_type}
                                                        </span>
                                                        <p className="text-[10px] text-slate-400 mt-1">{new Date(mov.created_at).toLocaleString()}</p>
                                                    </div>
                                                    <span className={`font-black ${mov.quantity > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                        {mov.quantity > 0 ? '+' : ''}{mov.quantity}
                                                    </span>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <ProductModal
                isOpen={isProductModalOpen}
                onClose={() => setIsProductModalOpen(false)}
                productToEdit={productToEdit}
                onToast={onToast}
                onProductSaved={fetchProducts}
            />
        </div>
    )
}
