import { useEffect } from 'react'

export default function Toast({ message, type = 'success', onClose }) {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose()
        }, 3000)
        return () => clearTimeout(timer)
    }, [onClose])

    const styles = {
        success: 'bg-green-600',
        error: 'bg-red-600',
        info: 'bg-indigo-600',
        warning: 'bg-orange-600'
    }

    const icons = {
        success: '✅',
        error: '❌',
        info: 'ℹ️',
        warning: '⚠️'
    }

    return (
        <div className="fixed bottom-8 right-8 z-[100] animate-bounce-in">
            <div className={`${styles[type]} text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-4 min-w-[300px] border border-white/20 backdrop-blur-sm bg-opacity-90`}>
                <span className="text-2xl">{icons[type]}</span>
                <p className="font-bold tracking-wide">{message}</p>
                <button
                    onClick={onClose}
                    className="ml-auto hover:bg-white/20 p-1 rounded-full px-2"
                >
                    ✕
                </button>
            </div>
        </div>
    )
}
