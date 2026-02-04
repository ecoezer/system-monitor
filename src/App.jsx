import React, { useEffect, useState } from 'react';
import { Activity, ShieldAlert, Cpu, MemoryStick } from 'lucide-react';
import ProcessList from './ProcessList';
import SystemInfo from './SystemInfo';
import DiskUsage from './DiskUsage';
import NetworkMonitor from './NetworkMonitor';
import BatteryMonitor from './BatteryMonitor';
import HistoryChart from './HistoryChart';

function App() {
    const [stats, setStats] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            if (window.electronAPI) {
                const data = await window.electronAPI.getStats();
                setStats(data);
                setHistory(prev => {
                    const newHistory = [...prev, data];
                    if (newHistory.length > 30) newHistory.shift();

                    // Alerts Logic (Simple)
                    if (data.cpuLoad > 90) {
                        new Notification('High CPU Warning', { body: `CPU is at ${data.cpuLoad.toFixed(1)}%` });
                    }
                    if ((data.memUsed / data.memTotal) > 0.9) {
                        new Notification('High Memory Warning', { body: `Memory usage is over 90%` });
                    }

                    return newHistory;
                });
                setLoading(false);
            }
        };

        fetchStats();
        const interval = setInterval(fetchStats, 2000);
        return () => clearInterval(interval);
    }, []);

    if (loading) return <div className="flex h-screen items-center justify-center">Loading System Data...</div>;

    return (
        <div className="p-8 max-w-4xl mx-auto space-y-8">
            <header className="flex items-center justify-between pb-6 border-b border-white/10">
                <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                    System Monitor
                </h1>
                <div className="flex gap-2 text-sm text-gray-400">
                    <span>macOS</span>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Row 1: System Info (Full Width) */}
                <SystemInfo />

                {/* Row 2: Gauges & Status */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="grid grid-cols-2 gap-6">
                        <div className="p-6 rounded-2xl bg-surface/50 backdrop-blur-xl border border-white/5">
                            <div className="flex items-center gap-3 mb-4 text-primary">
                                <Cpu size={24} />
                                <h2 className="text-xl font-semibold">CPU</h2>
                            </div>
                            <div className="text-4xl font-mono font-bold">
                                {stats?.cpuLoad?.toFixed(1)}%
                            </div>
                            {stats?.cpuTemp && <div className="text-sm text-gray-400 mt-2">Temp: {stats.cpuTemp}°C</div>}

                            {/* Thermal Details (Simple List) */}
                            {stats?.cpuCoresTemp && stats.cpuCoresTemp.length > 0 && (
                                <div className="flex gap-1 mt-2 overflow-hidden h-1">
                                    {stats.cpuCoresTemp.map((t, i) => (
                                        <div key={i} className={`flex-1 ${t > 80 ? 'bg-red-500' : 'bg-blue-500/50'}`} title={`Core ${i}: ${t}°C`} />
                                    ))}
                                </div>
                            )}

                            <HistoryChart history={history} type="cpu" />
                        </div>

                        <div className="p-6 rounded-2xl bg-surface/50 backdrop-blur-xl border border-white/5">
                            <div className="flex items-center gap-3 mb-4 text-secondary">
                                <MemoryStick size={24} />
                                <h2 className="text-xl font-semibold">RAM</h2>
                            </div>
                            <div className="text-4xl font-mono font-bold">
                                {((stats?.memUsed / stats?.memTotal) * 100).toFixed(1)}%
                            </div>
                            <div className="text-sm text-gray-400 mt-2">
                                {(stats?.memUsed / 1024 / 1024 / 1024).toFixed(1)}GB / {(stats?.memTotal / 1024 / 1024 / 1024).toFixed(0)}GB
                            </div>
                            <HistoryChart history={history} type="mem" />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                        <BatteryMonitor battery={stats?.battery} />
                        <NetworkMonitor net={stats?.net} />
                    </div>
                </div>

                <div className="lg:col-span-2">
                    <DiskUsage disks={stats?.fs} />
                </div>
            </div>

            <ProcessList />
        </div>
    );
}

export default App;
