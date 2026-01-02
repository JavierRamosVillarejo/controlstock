import { useState, useEffect } from 'react'
import Inventory from './components/Inventory'
import POS from './components/POS'
import Orders from './components/Orders'
import ProductionMap from './components/ProductionMap'
import Toast from './components/Toast'
import Sidebar from './components/Sidebar'
import TopBar from './components/TopBar'
import Dashboard from './components/Dashboard'

function App() {
    // 'dashboard' | 'inventory' | 'pos' | 'production' | 'categories' | 'settings'
    const [activeTab, setActiveTab] = useState(() => {
        return localStorage.getItem('activeTab') || 'dashboard'
    })

    useEffect(() => {
        localStorage.setItem('activeTab', activeTab)
    }, [activeTab])
    const [isSidebarOpen, setIsSidebarOpen] = useState(false)
    const [toast, setToast] = useState(null)

    const showToast = (message, type = 'success') => {
        setToast({ message, type })
    }

    return (
        <div className="dashboard-layout">
            <Sidebar
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                isOpen={isSidebarOpen}
                setIsOpen={setIsSidebarOpen}
            />

            <div className="main-content">
                <TopBar
                    activeTab={activeTab}
                    setIsSidebarOpen={setIsSidebarOpen}
                />

                <main className="flex-1 overflow-y-auto p-6 lg:p-10 custom-scrollbar animate-fade-in">
                    <div className="max-w-[1600px] mx-auto transition-all duration-500">
                        {activeTab === 'dashboard' && <Dashboard />}

                        {activeTab === 'inventory' && <Inventory onToast={showToast} />}

                        {activeTab === 'pos' && <POS onToast={showToast} />}
                        {activeTab === 'orders' && <Orders onToast={showToast} />}

                        {activeTab === 'production' && <ProductionMap onToast={showToast} />}

                        {(activeTab === 'categories' || activeTab === 'settings') && (
                            <div className="flex flex-col items-center justify-center h-[60vh] text-slate-300">
                                <span className="text-8xl mb-6">⚙️</span>
                                <h3 className="text-2xl font-black uppercase tracking-tighter text-slate-400">Sección en Desarrollo</h3>
                                <p className="text-sm font-bold uppercase tracking-widest mt-2">Mejorando tu experiencia artesana</p>
                            </div>
                        )}
                    </div>
                </main>
            </div>

            {toast && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast(null)}
                />
            )}
        </div>
    )
}

export default App
