import React from 'react';
import { HardDrive } from 'lucide-react';

function DiskUsage({ disks }) {
    if (!disks || disks.length === 0) return null;

    // Filter for main disks (usually > 10GB and not read-only/virtual implies meaningful) 
    // or just show all mounting points starting with /
    const mainDisks = disks.filter(d => d.size > 10 * 1024 * 1024 * 1024);

    return (
        <div className="p-6 rounded-2xl bg-surface/50 backdrop-blur-xl border border-white/5">
            <div className="flex items-center gap-3 mb-4 text-primary">
                <HardDrive size={24} />
                <h2 className="text-xl font-semibold">Storage</h2>
            </div>
            <div className="space-y-4">
                {mainDisks.map((disk, i) => (
                    <div key={i} className="mb-2">
                        <div className="flex justify-between text-sm mb-1">
                            <span className="text-gray-300 font-mono">{disk.mount}</span>
                            <span className="text-gray-400">
                                {((disk.used) / 1024 / 1024 / 1024).toFixed(1)} GB / {(disk.size / 1024 / 1024 / 1024).toFixed(0)} GB
                            </span>
                        </div>
                        <div className="h-2 bg-background rounded-full overflow-hidden">
                            <div
                                className="h-full bg-primary"
                                style={{ width: `${disk.use}%` }}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default DiskUsage;
