import { useProductionMap } from '../hooks/useProductionMap'

export default function ProductionMap({ onToast }) {
    const {
        loading,
        searchTerm,
        setSearchTerm,
        groupedData,
        sortedDates,
        getQtyColor
    } = useProductionMap(onToast)

    return (
        <div className="flex flex-col h-full animate-slide-up">
            {/* Header / Filtro */}
            <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 lg:mb-12 shrink-0">
                <div>
                    <h2 className="text-2xl lg:text-4xl font-black text-[#C05621] tracking-tighter uppercase leading-none">Mapa de Producción</h2>
                    <div className="flex items-center gap-3 mt-2 lg:mt-3">
                        <span className="h-1.5 w-1.5 bg-[#C05621] rounded-full animate-pulse"></span>
                        <p className="text-[10px] lg:text-xs font-black text-[#8C7E76] uppercase tracking-[0.3em]">Planificación de hornadas por fecha</p>
                    </div>
                </div>

                <div className="relative group lg:max-w-md w-full">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#C05621] text-sm">🔍</span>
                    <input
                        type="text"
                        placeholder="Buscar producto o relleno..."
                        className="bakery-input w-full py-3.5 pl-12 pr-4 text-xs font-black uppercase tracking-widest !bg-white !border-[#C05621]/10 !text-[#4A403A] placeholder:text-[#8C7E76]/50 shadow-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </header>

            {/* Area de Contenido */}
            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar pb-10">
                {loading ? (
                    <div className="h-64 flex flex-col items-center justify-center opacity-40">
                        <div className="h-10 w-10 border-4 border-[#C05621] border-t-transparent rounded-full animate-spin mb-4 shadow-[0_0_15px_rgba(192,86,33,0.3)]"></div>
                        <p className="text-[10px] font-black text-[#5C4B43] uppercase tracking-widest">Organizando hornadas...</p>
                    </div>
                ) : sortedDates.length === 0 ? (
                    <div className="h-64 flex flex-col items-center justify-center bg-white rounded-[3rem] border border-dashed border-[#C05621]/10 transition-all hover:bg-white/60">
                        <span className="text-6xl mb-6 grayscale opacity-40">🥐</span>
                        <p className="text-xs font-black text-[#8C7E76] uppercase tracking-[0.3em]">Horno libre de compromisos</p>
                    </div>
                ) : (
                    sortedDates.map(date => (
                        <section key={date} className="mb-12 lg:mb-20 last:mb-0">
                            {/* Titulo Fecha Principal */}
                            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 lg:mb-10 gap-4 border-b border-[#C05621]/10 pb-6">
                                <h3 className="flex flex-col sm:flex-row sm:items-center gap-2 lg:gap-4">
                                    <span className="text-[10px] lg:text-xs font-black text-[#C05621] uppercase tracking-[0.3em]">ENTREGAS:</span>
                                    <span className="text-2xl lg:text-4xl font-black text-[#4A403A] uppercase tracking-tighter leading-none">{new Date(date).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
                                </h3>
                                <div className="text-right flex items-end gap-4">
                                    <div>
                                        <p className="text-[9px] font-black text-[#8C7E76] uppercase tracking-widest mb-1">TOTAL DÍA</p>
                                        <p className="text-2xl lg:text-4xl font-black text-[#C05621] leading-none tracking-tighter">{groupedData[date].dayTotal} <span className="text-xs lg:text-sm ml-1 opacity-50">UDS</span></p>
                                    </div>
                                </div>
                            </div>

                            {/* Subdivisión por Categorías */}
                            <div className="space-y-12 lg:space-y-16">
                                {Object.entries(groupedData[date].categories).map(([category, catData]) => {
                                    const filteredItems = Object.values(catData.items).filter(item =>
                                        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                        item.flavor.toLowerCase().includes(searchTerm.toLowerCase())
                                    )

                                    if (filteredItems.length === 0) return null

                                    return (
                                        <div key={category} className="space-y-6 lg:space-y-8">
                                            <div className="flex items-center gap-6">
                                                <h4 className="text-[10px] lg:text-xs font-black text-[#D69E2E] uppercase tracking-[0.5em]">{category}</h4>
                                                <div className="h-[1px] flex-1 bg-[#C05621]/10"></div>
                                                <span className="text-[9px] lg:text-[10px] font-black text-[#C05621] uppercase px-4 py-1.5 bg-[#C05621]/5 rounded-full border border-[#C05621]/10">
                                                    {catData.catTotal} {catData.catTotal === 1 ? 'unidad' : 'unidades'}
                                                </span>
                                            </div>

                                            {/* Grid de Tiles */}
                                            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6 gap-3 lg:gap-6">
                                                {filteredItems.map((item, idx) => (
                                                    <div
                                                        key={idx}
                                                        className="aspect-square bg-white rounded-[2rem] lg:rounded-[2.5rem] p-4 lg:p-7 flex flex-col justify-between shadow-sm border border-[#4A403A]/5 hover:shadow-2xl hover:border-[#C05621]/20 hover:scale-[1.03] transition-all duration-300 group cursor-pointer relative overflow-hidden active:scale-[0.98]"
                                                        onClick={() => onToast?.(`Producción confirmada: ${item.name}`, 'success')}
                                                    >
                                                        {/* Alerta Visual de Fondo si es Rojo */}
                                                        {item.quantity >= 50 && (
                                                            <div className="absolute inset-0 bg-[#C05621] animate-pulse-slow pointer-events-none opacity-[0.05]"></div>
                                                        )}

                                                        <div className="flex-1 flex items-center justify-center">
                                                            <span className={`text-4xl lg:text-6xl font-black tracking-tighter ${getQtyColor(item.quantity)} drop-shadow-sm`}>
                                                                {item.quantity}
                                                            </span>
                                                        </div>

                                                        <div className="shrink-0 text-center pb-1">
                                                            <h5 className="text-[8px] lg:text-[10px] font-black text-[#8C7E76] uppercase tracking-widest mb-1.5 lg:mb-2 opacity-80">
                                                                {item.name}
                                                            </h5>
                                                            <div className="text-[10px] lg:text-xs font-black text-[#C05621] bg-[#C05621]/5 py-2 px-3 rounded-xl lg:rounded-2xl uppercase tracking-tighter border border-[#C05621]/10 shadow-sm inline-block w-full truncate">
                                                                {item.flavor}
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </section>
                    ))
                )}
            </div>
        </div>
    )
}
