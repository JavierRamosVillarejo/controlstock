import React from 'react'

const Sidebar = ({ activeTab, setActiveTab, isOpen, setIsOpen }) => {
    const menuItems = [
        { id: 'dashboard', label: 'Dashboard', icon: <span className="text-xl">📊</span> },
        { id: 'inventory', label: 'Inventario', icon: <span className="text-xl">📦</span> },
        { id: 'pos', label: 'Ventas (TPV)', icon: <span className="text-xl">💰</span> },
        { id: 'orders', label: 'Pedidos', icon: <img src="/icons/orders.png" alt="Pedidos" className="w-6 h-6 object-contain" /> },
        { id: 'production', label: 'Movimientos', icon: <img src="/icons/calendar.png" alt="Movimientos" className="w-6 h-6 object-contain" /> },
        { id: 'categories', label: 'Categorías', icon: <span className="text-xl">📁</span> },
        { id: 'settings', label: 'Configuración', icon: <span className="text-xl">⚙️</span> },
    ]

    return (
        <>
            {/* Overlay para móviles */}
            <div
                className={`fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[90] lg:hidden transition-opacity duration-300 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                    }`}
                onClick={() => setIsOpen(false)}
            />

            <aside className={`sidebar-container ${isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'
                } bg-[#4A403A] z-[100]`}>
                {/* Logo / Header */}
                <div className="p-8 flex items-center gap-4 border-b border-white/10">
                    <div className="h-12 w-12 bg-[#C05621] rounded-2xl flex items-center justify-center text-white shadow-lg italic font-serif text-xl border border-white/20">
                        F
                    </div>
                    <div>
                        <h1 className="text-lg font-black tracking-tighter leading-none uppercase text-white">Panadería</h1>
                        <p className="text-[10px] text-white/70 font-black tracking-[0.3em] uppercase mt-1">Fortuna</p>
                    </div>
                </div>

                {/* Navegación */}
                <nav className="flex-1 p-6 space-y-2 mt-4">
                    {menuItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => {
                                setActiveTab(item.id)
                                if (window.innerWidth < 1024) setIsOpen(false)
                            }}
                            className={`w-full flex items-center gap-4 px-5 py-4 rounded-xl transition-all duration-300 group ${activeTab === item.id
                                ? 'bg-[#C05621] text-white shadow-xl translate-x-1'
                                : 'text-white/70 hover:bg-white/10 hover:text-white'
                                }`}
                        >
                            <span className={`flex item-center justify-center w-6 h-6 transition-transform duration-300 ${activeTab === item.id ? 'scale-110' : 'group-hover:scale-110 opacity-70 group-hover:opacity-100'}`}>
                                {typeof item.icon === 'string' ? item.icon : item.icon}
                            </span>
                            <span className={`text-sm font-bold tracking-wide transition-all ${activeTab === item.id ? 'translate-x-1' : 'group-hover:translate-x-1'}`}>
                                {item.label}
                            </span>
                            {activeTab === item.id && (
                                <div className="ml-auto w-1.5 h-1.5 bg-white rounded-full shadow-lg" />
                            )}
                        </button>
                    ))}
                </nav>

                {/* Footer del Sidebar */}
                <div className="p-8 border-t border-white/10">
                    <div className="bg-white/10 rounded-2xl p-4 flex items-center gap-3">
                        <div className="h-10 w-10 bg-[#f6ad55]/20 rounded-xl flex items-center justify-center text-[#f6ad55] font-black text-sm border border-[#f6ad55]/30">
                            JA
                        </div>
                        <div className="min-w-0">
                            <p className="text-xs font-black truncate uppercase text-white">Administrador</p>
                            <span className="text-[9px] text-white/50 font-bold uppercase tracking-widest">En línea</span>
                        </div>
                    </div>
                </div>
            </aside>
        </>
    )
}

export default Sidebar
