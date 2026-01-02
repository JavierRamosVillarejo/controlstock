import React from 'react'

const TopBar = ({ activeTab, setIsSidebarOpen }) => {
    const titles = {
        dashboard: 'Vista General (Dashboard)',
        inventory: 'Maestro de Inventario',
        pos: 'Terminal de Ventas (TPV)',
        orders: 'Gestión de Pedidos',
        production: 'Historial de Movimientos',
        categories: 'Gestión de Categorías',
        settings: 'Configuración del Sistema'
    }

    return (
        <header className="top-bar bg-[#4A403A] border-none shadow-md">
            <div className="flex items-center gap-4">
                {/* Botón Hamburguesa para móvil */}
                <button
                    onClick={() => setIsSidebarOpen(true)}
                    className="lg:hidden p-2.5 bg-white/10 rounded-xl text-white hover:bg-white/20 transition-colors shadow-sm active:scale-95"
                >
                    <span className="text-xl">☰</span>
                </button>

                <div>
                    <h2 className="text-xl font-black text-white tracking-tighter uppercase leading-none">{titles[activeTab] || 'Panadería Fortuna'}</h2>
                    <p className="text-[10px] text-white/50 font-black uppercase tracking-[0.2em] mt-1">Control de Stock Artesanal</p>
                </div>
            </div>

            <div className="flex items-center gap-6">
                {/* Buscador Rápido Global */}
                <div className="hidden md:flex items-center bg-white/10 px-5 py-2.5 rounded-2xl gap-3 border border-white/10 group focus-within:bg-white/20 transition-all">
                    <span className="text-white/40 group-focus-within:text-white">🔍</span>
                    <input
                        type="text"
                        placeholder="Búsqueda rápida..."
                        className="bg-transparent border-none outline-none text-xs font-bold text-white placeholder:text-white/30 w-48"
                    />
                </div>

                {/* Perfil / Notificaciones */}
                <div className="flex items-center gap-4">
                    <button className="relative p-2.5 text-white/50 hover:text-white transition-colors">
                        <span className="text-xl">🔔</span>
                        <span className="absolute top-2 right-2 w-2 h-2 bg-[#D69E2E] rounded-full border-2 border-[#4A403A] shadow-sm" />
                    </button>
                    <div className="h-10 w-px bg-white/10 mx-2" />
                    <div className="flex items-center gap-3">
                        <div className="text-right hidden sm:block">
                            <p className="text-xs font-black text-white uppercase leading-none">Javier Obrador</p>
                            <p className="text-[10px] text-[#48bb78] font-bold uppercase tracking-widest mt-1">Master Admin</p>
                        </div>
                        <div className="h-10 w-10 bg-[#D69E2E] rounded-xl flex items-center justify-center text-white shadow-lg font-serif italic text-lg border border-white/20">
                            J
                        </div>
                    </div>
                </div>
            </div>
        </header>
    )
}

export default TopBar
