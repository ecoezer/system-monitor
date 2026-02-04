import React, { useEffect, useState } from 'react';
import { Info, Cpu, Monitor } from 'lucide-react';

function SystemInfo() {
    const [info, setInfo] = useState(null);

    useEffect(() => {
        if (window.electronAPI) {
            window.electronAPI.getStaticInfo().then(setInfo);
        }
    }, []);

    if (!info) return null;

    // Graphics
    const gpu = info.graphics.controllers[0];

    return (
        <div className="col-span-full p-6 rounded-2xl bg-surface/50 backdrop-blur-xl border border-white/5 flex flex-wrap gap-8 items-center justify-between">
            <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400">
                    <Monitor size={24} />
                </div>
                <div>
                    <h3 className="text-sm text-gray-400 uppercase tracking-wider">System</h3>
                    <p className="text-lg font-semibold">{info.os.distro} {info.os.release}</p>
                    <p className="text-sm text-gray-500 font-mono">{info.system.model}</p>
                </div>
            </div>

            <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400">
                    <Cpu size={24} />
                </div>
                <div>
                    <h3 className="text-sm text-gray-400 uppercase tracking-wider">Processor</h3>
                    <p className="text-lg font-semibold">{info.cpu.brand}</p>
                    <p className="text-sm text-gray-500 font-mono">{info.cpu.cores} Cores / {info.cpu.speed} GHz</p>
                </div>
            </div>

            {gpu && (
                <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-orange-500/20 flex items-center justify-center text-orange-400">
                        <div className="font-bold text-xs">GPU</div>
                    </div>
                    <div>
                        <h3 className="text-sm text-gray-400 uppercase tracking-wider">Graphics</h3>
                        <p className="text-lg font-semibold">{gpu.model}</p>
                        <p className="text-sm text-gray-500 font-mono">{gpu.vram > 0 ? `${gpu.vram / 1024} GB VRAM` : 'Integrated'}</p>
                    </div>
                </div>
            )}
        </div>
    );
}

export default SystemInfo;
