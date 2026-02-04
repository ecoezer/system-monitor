import React from 'react';
import { Wifi, ArrowDown, ArrowUp } from 'lucide-react';

function NetworkMonitor({ net }) {
    // net is array of interfaces. Sum up non-internal ones usually, or find the active one
    // for simplicity, let's sum up rx_sec and tx_sec from the first active one or all
    if (!net || net.length === 0) return null;

    // Filter relevant interfaces (e.g., en0 on Mac usually) or just sum typical ones
    // A simplified approach: sum active ones
    const activeNet = net.find(n => n.operstate === 'up') || net[0];

    return (
        <div className="p-6 rounded-2xl bg-surface/50 backdrop-blur-xl border border-white/5">
            <div className="flex items-center gap-3 mb-4 text-secondary">
                <Wifi size={24} />
                <h2 className="text-xl font-semibold">Network</h2>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="bg-background/30 p-3 rounded-xl flex flex-col items-center">
                    <span className="flex items-center gap-1 text-xs text-gray-400 uppercase tracking-widest"><ArrowDown size={12} /> Download</span>
                    <span className="text-xl font-mono font-bold mt-1">{(activeNet.rx_sec / 1024 / 1024).toFixed(2)} <span className="text-sm text-gray-500">MB/s</span></span>
                </div>
                <div className="bg-background/30 p-3 rounded-xl flex flex-col items-center">
                    <span className="flex items-center gap-1 text-xs text-gray-400 uppercase tracking-widest"><ArrowUp size={12} /> Upload</span>
                    <span className="text-xl font-mono font-bold mt-1">{(activeNet.tx_sec / 1024 / 1024).toFixed(2)} <span className="text-sm text-gray-500">MB/s</span></span>
                </div>
            </div>
            <div className="mt-2 text-center text-xs text-gray-500 font-mono">
                Interface: {activeNet.iface}
            </div>
        </div>
    );
}

export default NetworkMonitor;
