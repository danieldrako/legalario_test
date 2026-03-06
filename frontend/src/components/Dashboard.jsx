import { useState, useEffect } from 'react';

export default function Dashboard() {
    const [transactions, setTransactions] = useState([]);
    const [stats, setStats] = useState({ total: 0, pending: 0, failed: 0 });

    const [userId, setUserId] = useState('');
    const [amount, setAmount] = useState('');
    const [txnType, setTxnType] = useState('Transferencia Bancaria');
    const [isAsync, setIsAsync] = useState(false);
    const [loadingTx, setLoadingTx] = useState(false);

    const [aiInput, setAiInput] = useState('');
    const [aiLogs, setAiLogs] = useState([]);
    const [aiLoading, setAiLoading] = useState(false);

    const [toast, setToast] = useState({ show: false, title: '', message: '', type: 'success' });

    const showToast = (title, message, type = 'success') => {
        setToast({ show: true, title, message, type });
        setTimeout(() => setToast({ show: false, title: '', message: '', type: 'success' }), 5000);
    };

    const fetchTransactions = async () => {
        try {
            const res = await fetch('http://localhost:8000/transactions');
            if (res.ok) {
                const data = await res.json();
                setTransactions(data);
            }
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        fetchTransactions();

        const ws = new WebSocket('ws://localhost:8000/transactions/stream');
        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.event === 'new_transaction' || data.event === 'update_transaction') {
                fetchTransactions();

                if (data.event === 'update_transaction') {
                    showToast(
                        data.data.status === 'fallido' ? 'Transacción Fallida' : 'Transacción Actualizada',
                        `ID: ${data.data.id} ha cambiado a ${data.data.status}.`,
                        data.data.status === 'fallido' ? 'error' : 'success'
                    );
                }
            }
        };

        return () => {
            ws.close();
        };
    }, []);

    useEffect(() => {
        let total = 0, pending = 0, failed = 0;
        transactions.forEach(t => {
            total += t.amount;
            if (t.status === 'pendiente') pending++;
            if (t.status === 'fallido') failed++;
        });
        setStats({ total, pending, failed });
    }, [transactions]);

    const handleSubmitTx = async () => {
        if (!userId || !amount) {
            showToast("Error", "Faltan campos requeridos", "error");
            return;
        }

        setLoadingTx(true);
        const endpoint = isAsync ? '/transactions/async-process' : '/transactions/create';

        try {
            const res = await fetch(`http://localhost:8000${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: userId,
                    amount: parseFloat(amount),
                    type: txnType
                })
            });

            if (res.ok) {
                const data = await res.json();
                showToast("Transacción Registrada", `ID: ${data.transaction_id} enviado exitosamente.`, "success");
                setUserId('');
                setAmount('');
            }
        } catch (e) {
            showToast("Error", "No se pudo conectar con el servidor", "error");
        } finally {
            setLoadingTx(false);
        }
    };

    const handleAiSubmit = async () => {
        if (!aiInput) return;
        setAiLoading(true);
        const currentInput = aiInput;
        setAiInput('');

        try {
            const res = await fetch('http://localhost:8000/assistant/summarize', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: currentInput })
            });
            if (res.ok) {
                const data = await res.json();
                setAiLogs(prev => [{ prompt: currentInput, response: data.summary }, ...prev]);
            }
        } catch (e) {
            showToast("Error", "Servicio no disponible", "error");
        } finally {
            setAiLoading(false);
        }
    };

    return (
        <div className="flex-1 overflow-y-auto px-8 pb-8 space-y-6 z-10 relative">
            <div className="grid grid-cols-12 gap-6">
                <div className="col-span-12 xl:col-span-4 space-y-6">
                    <div className="glass p-6 rounded-2xl relative overflow-hidden">
                        <div className="absolute -top-20 -right-20 w-40 h-40 bg-legalario-yellow/10 rounded-full blur-3xl"></div>
                        <div className="flex justify-between items-center mb-6 relative z-10">
                            <h3 className="text-lg font-semibold text-white">Crear Transacción</h3>
                            <span className="material-symbols-outlined text-legalario-yellow">add_circle</span>
                        </div>
                        <div className="space-y-4 relative z-10">
                            <div>
                                <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wider">ID Usuario</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <span className="material-symbols-outlined text-gray-500 text-[18px]">person</span>
                                    </div>
                                    <input value={userId} onChange={e => setUserId(e.target.value)}
                                        className="w-full pl-10 rounded-xl text-sm py-2.5 focus:ring-legalario-yellow/50 focus:border-legalario-yellow/50 transition-colors bg-white/5 border border-white/10 text-white"
                                        placeholder="Ej. USR-9921" type="text" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wider">Monto ($)</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <span className="text-gray-500 font-medium">$</span>
                                    </div>
                                    <input value={amount} onChange={e => setAmount(e.target.value)} type="number"
                                        className="w-full pl-8 rounded-xl text-sm py-2.5 focus:ring-legalario-yellow/50 focus:border-legalario-yellow/50 transition-colors bg-white/5 border border-white/10 text-white"
                                        placeholder="0.00" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wider">Tipo</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <span className="material-symbols-outlined text-gray-500 text-[18px]">category</span>
                                    </div>
                                    <select value={txnType} onChange={e => setTxnType(e.target.value)}
                                        className="w-full pl-10 pr-10 rounded-xl text-sm py-2.5 focus:ring-legalario-yellow/50 focus:border-legalario-yellow/50 appearance-none transition-colors bg-white/5 border border-white/10 text-white">
                                        <option>Transferencia Bancaria</option>
                                        <option>Venta de Acciones</option>
                                        <option>Dispersion de Nomina</option>
                                    </select>
                                </div>
                            </div>
                            <div className="pt-2">
                                <label className="block text-xs font-medium text-gray-400 mb-3 uppercase tracking-wider">Modo Ejecución</label>
                                <div className="flex space-x-6 glass p-1 rounded-xl w-max">
                                    <label className={`flex items-center px-4 py-1.5 rounded-lg cursor-pointer text-xs font-medium transition-colors ${!isAsync ? 'bg-white/10 text-white border border-white/20' : 'text-gray-400 hover:text-white'}`}>
                                        <input checked={!isAsync} onChange={() => setIsAsync(false)} className="sr-only" name="mode" type="radio" />
                                        <span className={`material-symbols-outlined text-[14px] mr-1.5 ${!isAsync ? 'text-legalario-yellow' : ''}`}>sync</span>Síncrono
                                    </label>
                                    <label className={`flex items-center px-4 py-1.5 rounded-lg cursor-pointer text-xs font-medium transition-colors ${isAsync ? 'bg-white/10 text-white border border-white/20' : 'text-gray-400 hover:text-white'}`}>
                                        <input checked={isAsync} onChange={() => setIsAsync(true)} className="sr-only" name="mode" type="radio" />
                                        <span className={`material-symbols-outlined text-[14px] mr-1.5 ${isAsync ? 'text-legalario-yellow' : ''}`}>queue</span>Asíncrono
                                    </label>
                                </div>
                            </div>
                            <button onClick={handleSubmitTx} disabled={loadingTx}
                                className="w-full mt-6 bg-legalario-yellow disabled:opacity-50 hover:bg-yellow-400 text-primary py-3 rounded-xl text-sm font-semibold shadow-[0_0_15px_rgba(249,178,51,0.4)] transition-all flex items-center justify-center">
                                {loadingTx ? 'Enviando...' : 'Enviar Solicitud'} <span className="material-symbols-outlined text-[18px] ml-2">send</span>
                            </button>
                        </div>
                    </div>

                    <div className="glass p-6 rounded-2xl relative overflow-hidden flex flex-col h-[380px]">
                        <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-white/5 pointer-events-none"></div>
                        <div className="flex items-center justify-between mb-4 relative z-10">
                            <div className="flex items-center space-x-2">
                                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center border border-white/20 text-legalario-yellow">
                                    <span className="material-symbols-outlined text-[18px] glow-icon">auto_awesome</span>
                                </div>
                                <h3 className="text-md font-semibold text-white">Asistente de IA</h3>
                            </div>
                            <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-white/10 text-gray-300 border border-white/20 uppercase tracking-widest">GPT-4</span>
                        </div>
                        <div className="flex-1 glass bg-black/20 rounded-xl p-4 mb-4 overflow-y-auto border border-white/5 space-y-4 relative z-10 flex flex-col-reverse">
                            {aiLoading && (
                                <div className="flex items-start space-x-2">
                                    <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                                        <span className="material-symbols-outlined text-[12px] text-gray-300 animate-spin">sync</span>
                                    </div>
                                    <p className="text-xs text-gray-400">Analizando...</p>
                                </div>
                            )}
                            {aiLogs.map((log, i) => (
                                <div key={i} className="space-y-2">
                                    <div className="flex justify-end">
                                        <p className="text-xs text-primary bg-legalario-yellow p-2 rounded-lg rounded-tr-none max-w-[80%]">{log.prompt}</p>
                                    </div>
                                    <div className="flex items-start space-x-2">
                                        <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center shrink-0 mt-1">
                                            <span className="material-symbols-outlined text-[12px] text-legalario-yellow">smart_toy</span>
                                        </div>
                                        <p className="text-xs text-gray-300 bg-white/5 p-2 rounded-lg rounded-tl-none border border-white/5">{log.response}</p>
                                    </div>
                                </div>
                            ))}
                            <div className="flex items-start space-x-2">
                                <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                                    <span className="material-symbols-outlined text-[12px] text-gray-300">smart_toy</span>
                                </div>
                                <p className="text-xs text-gray-300 bg-white/5 p-2.5 rounded-lg rounded-tl-none border border-white/5">
                                    Listo para analizar o resumir datos. Pega el contexto abajo.</p>
                            </div>
                        </div>
                        <div className="relative z-10 mt-auto">
                            <div className="relative flex items-center">
                                <input value={aiInput} onChange={(e) => setAiInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAiSubmit()}
                                    className="w-full bg-black/30 border border-white/10 rounded-xl pl-4 pr-10 py-3 text-xs focus:ring-legalario-yellow/50 text-white"
                                    placeholder="Escribe tu consulta..." type="text" />
                                <button onClick={handleAiSubmit}
                                    className="absolute right-2 p-1.5 text-legalario-yellow hover:text-yellow-400 transition-colors rounded-lg hover:bg-white/5">
                                    <span className="material-symbols-outlined text-[18px]">send</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-span-12 xl:col-span-8 flex flex-col space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="glass-glow-blue p-5 rounded-2xl flex flex-col justify-between relative overflow-hidden group">
                            <div className="absolute -right-6 -top-6 text-white/5 group-hover:text-white/10 transition-colors">
                                <span className="material-symbols-outlined text-[100px]">monitoring</span>
                            </div>
                            <div className="relative z-10 flex justify-between items-start mb-4">
                                <div>
                                    <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Volumen Total</p>
                                    <h3 className="text-3xl font-bold text-white mt-1">${stats.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h3>
                                </div>
                                <div className="p-2 bg-white/10 rounded-lg text-legalario-yellow border border-white/20">
                                    <span className="material-symbols-outlined text-[20px] glow-icon">account_balance</span>
                                </div>
                            </div>
                        </div>
                        <div className="glass-glow-blue p-5 rounded-2xl flex flex-col justify-between relative overflow-hidden group">
                            <div className="absolute -right-6 -top-6 text-white/5 group-hover:text-white/10 transition-colors">
                                <span className="material-symbols-outlined text-[100px]">pending_actions</span>
                            </div>
                            <div className="relative z-10 flex justify-between items-start mb-4">
                                <div>
                                    <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Liquidación Pendiente</p>
                                    <h3 className="text-3xl font-bold text-white mt-1">{stats.pending}</h3>
                                </div>
                                <div className="p-2 bg-white/10 rounded-lg text-legalario-yellow border border-white/20">
                                    <span className="material-symbols-outlined text-[20px] glow-icon">hourglass_empty</span>
                                </div>
                            </div>
                        </div>
                        <div className="glass-glow-blue p-5 rounded-2xl flex flex-col justify-between relative overflow-hidden group">
                            <div className="absolute -right-6 -top-6 text-white/5 group-hover:text-white/10 transition-colors">
                                <span className="material-symbols-outlined text-[100px]">error</span>
                            </div>
                            <div className="relative z-10 flex justify-between items-start mb-4">
                                <div>
                                    <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Fallidos</p>
                                    <h3 className="text-3xl font-bold text-white mt-1">{stats.failed}</h3>
                                </div>
                                <div className="p-2 bg-white/10 rounded-lg text-red-400 border border-white/20">
                                    <span className="material-symbols-outlined text-[20px] glow-icon">warning</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="glass p-6 rounded-2xl flex-1 flex flex-col min-h-[300px]">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-semibold text-white flex items-center">
                                Transacciones Recientes
                                <span className="ml-3 flex items-center text-[10px] font-bold text-green-400 uppercase tracking-widest bg-green-500/10 px-2 py-1 rounded border border-green-500/20">
                                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 mr-1.5 animate-pulse shadow-[0_0_5px_#4ade80]"></span>En vivo
                                </span>
                            </h3>
                        </div>
                        <div className="overflow-x-auto flex-1">
                            <table className="w-full text-left text-sm whitespace-nowrap">
                                <thead className="text-xs text-gray-400 uppercase tracking-wider border-b border-white/10">
                                    <tr>
                                        <th className="px-4 py-3 font-medium">ID Txn</th>
                                        <th className="px-4 py-3 font-medium">Usuario</th>
                                        <th className="px-4 py-3 font-medium">Monto</th>
                                        <th className="px-4 py-3 font-medium">Tipo</th>
                                        <th className="px-4 py-3 font-medium text-right">Estado</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {transactions.map(t => (
                                        <tr key={t.id} className="hover:bg-white/5 transition-colors group cursor-pointer">
                                            <td className="px-4 py-3 font-mono text-xs text-gray-300">{t.transaction_id}</td>
                                            <td className="px-4 py-3 text-xs">{t.user_id}</td>
                                            <td className="px-4 py-3 font-medium text-white">${t.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                            <td className="px-4 py-3 text-xs text-gray-400">{t.type}</td>
                                            <td className="px-4 py-3 text-right">
                                                <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium border
                                                    ${t.status === 'procesado' ? 'bg-green-500/20 text-green-400 border-green-500/30' :
                                                        t.status === 'pendiente' ? 'bg-legalario-yellow/20 text-legalario-yellow border-legalario-yellow/30' :
                                                            'bg-red-500/20 text-red-400 border-red-500/30'}`}>
                                                    {t.status === 'pendiente' && <span className="w-1.5 h-1.5 rounded-full bg-legalario-yellow mr-1 animate-pulse"></span>}
                                                    {t.status.toUpperCase()}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {toast.show && (
                <div className={`fixed bottom-6 right-6 z-50 rounded-xl p-4 flex items-center shadow-lg transform transition-all duration-300
                    ${toast.type === 'success' ? 'glass-glow-green' : 'glass-glow-red'}`}>
                    <div className={`p-2 rounded-full mr-3 ${toast.type === 'success' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                        <span className="material-symbols-outlined text-xl glow-icon">
                            {toast.type === 'success' ? 'check_circle' : 'error'}
                        </span>
                    </div>
                    <div>
                        <h4 className="text-white font-medium text-sm">{toast.title}</h4>
                        <p className={`text-xs ${toast.type === 'success' ? 'text-green-300/80' : 'text-red-300/80'}`}>{toast.message}</p>
                    </div>
                    <button onClick={() => setToast({ show: false })} className="ml-4 text-gray-400 hover:text-white">
                        <span className="material-symbols-outlined text-sm">close</span>
                    </button>
                </div>
            )}
        </div>
    )
}
