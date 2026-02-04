import React, { useState, useEffect } from 'react';
import { Search, XCircle, AlertTriangle } from 'lucide-react';

function ProcessList() {
    const [processes, setProcesses] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);

    const fetchProcesses = async () => {
        if (window.electronAPI) {
            const data = await window.electronAPI.getProcesses();
            setProcesses(data);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProcesses();
        const interval = setInterval(fetchProcesses, 3000); // Refresh every 3s
        return () => clearInterval(interval);
    }, []);

    const handleKill = async (pid, name) => {
        if (confirm(`Are you sure you want to kill ${name} (PID: ${pid})?`)) {
            const success = await window.electronAPI.killProcess(pid);
            if (success) {
                fetchProcesses();
            } else {
                alert('Failed to kill process');
            }
        }
    };

    const handleRenice = async (pid, priority) => {
        const success = await window.electronAPI.reniceProcess(pid, priority);
        if (success) {
            // Optional: user feedback
        } else {
            alert('Failed to change priority');
        }
    };

    const filteredProcesses = processes.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.pid.toString().includes(search)
    );

    return (
        <div className="bg-surface/50 backdrop-blur-xl rounded-2xl border border-white/5 p-6 flex flex-col h-[500px]">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                    <ActivityIcon /> Running Processes
                </h2>
                <div className="relative">
                    <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
                    <input
                        type="text"
                        placeholder="Search processes..."
                        className="bg-background/50 border border-white/10 rounded-full pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary w-64"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            <div className="overflow-auto custom-scrollbar flex-1">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-background/80 sticky top-0 backdrop-blur-md z-10">
                        <tr className="text-gray-400 text-xs uppercase tracking-wider">
                            <th className="p-3 rounded-tl-lg">Name</th>
                            <th className="p-3">PID</th>
                            <th className="p-3">CPU</th>
                            <th className="p-3">Mem</th>
                            <th className="p-3">Priority</th>
                            <th className="p-3 rounded-tr-lg text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {filteredProcesses.map(p => (
                            <tr key={p.pid} className="hover:bg-white/5 transition-colors group">
                                <td className="p-3 font-medium text-white">{p.name}</td>
                                <td className="p-3 text-gray-400 font-mono text-xs">{p.pid}</td>
                                <td className="p-3 font-mono text-sm">{p.cpu.toFixed(1)}%</td>
                                <td className="p-3 font-mono text-sm">{(p.mem).toFixed(1)}%</td>
                                <td className="p-3">
                                    <select
                                        defaultValue={0}
                                        onChange={(e) => handleRenice(p.pid, parseInt(e.target.value))}
                                        className="bg-background/50 border border-white/10 rounded px-2 py-1 text-xs focus:outline-none"
                                    >
                                        <option value={19}>Low</option>
                                        <option value={0}>Normal</option>
                                        <option value={-10}>High</option>
                                    </select>
                                </td>
                                <td className="p-3 text-right">
                                    <button
                                        onClick={() => handleKill(p.pid, p.name)}
                                        className="text-gray-500 hover:text-danger hover:bg-danger/10 p-2 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                                        title="Kill Process"
                                    >
                                        <XCircle size={18} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredProcesses.length === 0 && !loading && (
                    <div className="flex flex-col items-center justify-center h-40 text-gray-400">
                        <p>No processes found matching "{search}"</p>
                    </div>
                )}
            </div>
        </div>
    );
}

function ActivityIcon() {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-activity text-primary"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>
    )
}

export default ProcessList;
