export default function Header() {
    return (
        <header className="flex justify-between items-center px-8 py-6 z-10">
            <div>
                <h2 className="text-2xl font-bold text-white tracking-tight">Resumen</h2>
                <p className="text-xs text-gray-400 mt-1">Métricas financieras y de automatización en tiempo real</p>
            </div>
            <div className="flex items-center space-x-4">
                <div className="relative glass rounded-full flex items-center px-4 py-2">
                    <span className="material-symbols-outlined text-gray-400 text-[18px]">search</span>
                    <input
                        className="bg-transparent border-none focus:ring-0 text-sm w-48 text-gray-300 placeholder-gray-500 py-1"
                        placeholder="Buscar registros" type="text" />
                </div>
                <button className="glass p-2.5 rounded-full relative hover:bg-white/10 transition">
                    <span className="material-symbols-outlined text-[20px] text-gray-300">notifications</span>
                    <span
                        className="absolute top-2 right-2 w-2 h-2 bg-legalario-yellow rounded-full shadow-[0_0_8px_rgba(249,178,51,0.8)]"></span>
                </button>
            </div>
        </header>
    )
}
