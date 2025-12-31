import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import ProductModal from './ProductModal'

export default function Inventory({ onToast }) {
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [productToEdit, setProductToEdit] = useState(null)

    const fetchData = async () => {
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
                        total: p.stock + reserved + sold,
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
        fetchData()
    }, [])

    const handleEditProduct = (product) => {
        setProductToEdit(product)
        setIsModalOpen(true)
    }

    const handleNewProduct = () => {
        setProductToEdit(null)
        setIsModalOpen(true)
    }

    return (
        <div className="space-y-10">
            <header className="flex justify-between items-center bg-[#3182ce]/10 p-8 rounded-3xl border border-white/10 relative overflow-hidden backdrop-blur-md">
                <div className="relative z-10">
                    <h2 className="text-3xl font-black text-white tracking-tighter uppercase">Maestro de Inventario</h2>
                    <p className="text-white/60 font-medium text-sm mt-1">Sincronización logística Realeza • Tiempo Real</p>
                </div>
                <button
                    onClick={handleNewProduct}
                    className="bakery-button-primary flex items-center gap-3 relative z-10"
                >
                    <span className="text-lg">➕</span> Registrar Producto
                </button>
                <div className="text-8xl opacity-5 select-none absolute -right-4 -bottom-4 font-black italic text-white uppercase tracking-tighter">STOCK</div>
            </header>

            {loading ? (
                <div className="text-center py-20 flex flex-col items-center gap-4">
                    <div className="animate-spin h-12 w-12 border-4 border-[#3182ce] border-t-transparent rounded-full shadow-lg"></div>
                    <p className="text-white/40 font-black uppercase tracking-widest text-xs">Cargando datos maestros...</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 lg:gap-8 animate-slide-up">
                    {products.map(product => (
                        <div key={product.id} className="bakery-card border-[#3182ce]/20 group transition-all duration-500">
                            {/* Header del Producto */}
                            <div className="bakery-card-header !bg-[#3182ce] !p-4 lg:!p-6">
                                <div className="flex items-center gap-4 lg:gap-5">
                                    <div className="h-12 w-12 lg:h-14 lg:w-14 bg-white/10 rounded-2xl flex items-center justify-center text-xl lg:text-2xl font-black italic border border-white/20 shrink-0">
                                        R
                                    </div>
                                    <div className="min-w-0">
                                        <h3 className="text-lg lg:text-2xl font-black text-white leading-none uppercase tracking-tighter truncate">{product.name}</h3>
                                        <div className="flex flex-wrap gap-2 lg:gap-4 mt-2">
                                            <span className="badge-warning !text-[8px] lg:!text-[9px]">P: {product.price.toFixed(2)}€</span>
                                            <span className="badge-success !bg-white !text-[#3182ce] !text-[8px] lg:!text-[9px]">T: {product.price_wholesale.toFixed(2)}€</span>
                                            {product.stats.typesCount > 0 && (
                                                <span className="px-2 py-0.5 rounded-md bg-[#f6ad55] text-white font-black text-[8px] lg:text-[9px] uppercase tracking-wider">
                                                    {product.stats.typesCount} Tipos
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleEditProduct(product)}
                                    className="px-3 py-1.5 lg:px-4 lg:py-2 bg-white/10 border border-white/20 text-white rounded-xl hover:bg-white/20 font-black text-[9px] lg:text-[10px] uppercase tracking-widest transition-all active:scale-95 flex items-center gap-2 shrink-0"
                                >
                                    ⚙️ <span className="hidden sm:inline">Editar</span>
                                </button>
                            </div>

                            {/* Métricas del Producto */}
                            <div className="bakery-card-body grid grid-cols-2 sm:grid-cols-4 gap-3 lg:gap-4 !p-4 lg:!p-6">
                                {/* Available */}
                                <div className="bg-[#48bb78]/5 p-3 lg:p-5 rounded-2xl border border-[#48bb78]/10 group-hover:border-[#48bb78]/30 transition-all">
                                    <p className="text-[9px] lg:text-[10px] font-black text-[#48bb78] uppercase tracking-[0.2em] mb-1 lg:mb-2">Disponibles</p>
                                    <h4 className="text-2xl lg:text-4xl font-black text-[#2d3748] tracking-tighter leading-none">{product.stats.available}</h4>
                                </div>

                                {/* Reserved */}
                                <div className="bg-[#f6ad55]/5 p-3 lg:p-5 rounded-2xl border border-[#f6ad55]/10 group-hover:border-[#f6ad55]/30 transition-all">
                                    <p className="text-[9px] lg:text-[10px] font-black text-[#f6ad55] uppercase tracking-[0.2em] mb-1 lg:mb-2">Reservados</p>
                                    <h4 className="text-2xl lg:text-4xl font-black text-[#2d3748] tracking-tighter leading-none">{product.stats.reserved}</h4>
                                </div>

                                {/* Sold */}
                                <div className="bg-[#3182ce]/5 p-3 lg:p-5 rounded-2xl border border-[#3182ce]/10 group-hover:border-[#3182ce]/30 transition-all">
                                    <p className="text-[9px] lg:text-[10px] font-black text-[#3182ce] uppercase tracking-[0.2em] mb-1 lg:mb-2">Vendidos</p>
                                    <h4 className="text-2xl lg:text-4xl font-black text-[#2d3748] tracking-tighter leading-none">{product.stats.sold}</h4>
                                </div>

                                {/* Total */}
                                <div className="bg-slate-50 p-3 lg:p-5 rounded-2xl border border-slate-100 group-hover:border-slate-200 transition-all">
                                    <p className="text-[9px] lg:text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1 lg:mb-2">Total</p>
                                    <h4 className="text-2xl lg:text-4xl font-black text-slate-300 tracking-tighter leading-none">{product.stats.total}</h4>
                                </div>
                            </div>
                        </div>
                    ))}

                    {products.length === 0 && (
                        <div className="bg-white/5 p-20 rounded-3xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center text-white/20 xl:col-span-2">
                            <span className="text-6xl mb-4">🏪</span>
                            <p className="text-xl font-black uppercase tracking-widest">Base de datos vacía</p>
                            <p className="text-sm font-medium mt-2">Inicia el registro maestro para continuar</p>
                        </div>
                    )}
                </div>
            )}

            <ProductModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                productToEdit={productToEdit}
                onToast={onToast}
                onProductSaved={() => {
                    setIsModalOpen(false)
                    fetchData()
                }}
            />
        </div>
    )
}
