export default function Sidebar() {
    return (
        <aside className="w-64 glass border-r-0 flex flex-col justify-between fixed h-full z-20">
            <div>
                <div className="p-6 flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center border border-white/20">
                        <span className="material-symbols-outlined text-white glow-icon">gavel</span>
                    </div>
                    <h1 className="text-xl font-bold text-white tracking-wider">Lega<span
                        className="text-legalario-yellow">Lario</span></h1>
                </div>
                <nav className="mt-4 px-4 space-y-2">
                    <a className="flex items-center px-4 py-3 bg-white/10 border border-white/20 text-white rounded-xl shadow-[0_0_15px_rgba(255,255,255,0.05)] transition-all"
                        href="#">
                        <span
                            className="material-symbols-outlined mr-3 text-[20px] text-legalario-yellow glow-icon">dashboard</span>
                        <span className="font-medium text-sm tracking-wide">Panel Principal</span>
                    </a>
                    <a className="flex items-center px-4 py-3 text-gray-400 hover:bg-white/5 hover:text-white rounded-xl transition-all"
                        href="#">
                        <span className="material-symbols-outlined mr-3 text-[20px]">receipt_long</span>
                        <span className="font-medium text-sm tracking-wide">Transacciones</span>
                    </a>
                    <a className="flex items-center px-4 py-3 text-gray-400 hover:bg-white/5 hover:text-white rounded-xl transition-all"
                        href="#">
                        <span className="material-symbols-outlined mr-3 text-[20px]">add_card</span>
                        <span className="font-medium text-sm tracking-wide">Nueva Transferencia</span>
                    </a>
                    <div className="pt-6 pb-2">
                        <p className="px-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Automatización</p>
                    </div>
                    <a className="flex items-center px-4 py-3 text-gray-400 hover:bg-white/5 hover:text-white rounded-xl transition-all"
                        href="#">
                        <span className="material-symbols-outlined mr-3 text-[20px]">smart_toy</span>
                        <span className="font-medium text-sm tracking-wide">Asistente de IA</span>
                    </a>
                    <a className="flex items-center px-4 py-3 text-gray-400 hover:bg-white/5 hover:text-white rounded-xl transition-all"
                        href="#">
                        <span className="material-symbols-outlined mr-3 text-[20px]">precision_manufacturing</span>
                        <span className="font-medium text-sm tracking-wide">Bots RPA</span>
                    </a>
                </nav>
            </div>
            <div className="p-6 border-t border-white/5">
                <div className="flex items-center glass p-2 rounded-xl">
                    <img alt="Admin User Avatar" className="w-10 h-10 rounded-lg object-cover"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuDTngVwqw8eAnsKZag3BRnrgIeMEnXXEuVkDcs4cXgmiDmWKXNrQfFixVItaU6ihLBHY-quYQiIqz5cCu7N6Uz9MQPP36Y5_u0HQg3vsKK7W62KB1Rhn4dysBpL9jBAM27w2Oqz9ULLvpi4-DS2cU8V7G6flos4-wHqcMSOLGQDq2808HkCH76NVs7UPpyify_aAosaVBWJ-hMuR_8oaDbp9ZOEDa4Egj9honS_ftjjzSo-tGnMvqGzqphvedxCoEEa3a6UakT0c5Hw" />
                    <div className="ml-3 overflow-hidden">
                        <p className="text-sm font-medium text-white truncate">Daniel Usuario</p>
                        <p className="text-[10px] text-gray-400 truncate">Administrador</p>
                    </div>
                </div>
            </div>
        </aside>
    )
}
