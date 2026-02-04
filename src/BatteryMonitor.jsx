import React from 'react';
import { Battery, BatteryCharging } from 'lucide-react';

function BatteryMonitor({ battery }) {
    if (!battery || !battery.hasBattery) return null;

    const isCharging = battery.isCharging;
    const percent = battery.percent;
    const color = percent < 20 && !isCharging ? 'text-danger' : 'text-green-400';

    return (
        <div className="p-6 rounded-2xl bg-surface/50 backdrop-blur-xl border border-white/5">
            <div className="flex items-center gap-3 mb-2 text-green-400">
                {isCharging ? <BatteryCharging size={24} /> : <Battery size={24} />}
                <h2 className="text-xl font-semibold text-white">Battery</h2>
            </div>
            <div className="flex items-baseline gap-2">
                <span className={`text-5xl font-bold ${color}`}>{percent}%</span>
                {isCharging && <span className="text-sm text-gray-400 animate-pulse">Charging...</span>}
            </div>
            <div className="mt-4 flex justify-between text-sm text-gray-400 border-t border-white/5 pt-3">
                <span>Cycles: {battery.cycleCount}</span>
                <span>Health: {battery.capacityUnit || 'Good'}</span>
            </div>
        </div>
    );
}

export default BatteryMonitor;
