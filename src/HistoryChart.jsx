import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

function HistoryChart({ history, type = 'cpu' }) {
    if (!history || history.length === 0) return null;

    const data = history.map((item, i) => ({
        time: i,
        val: type === 'cpu' ? item.cpuLoad : (item.memUsed / item.memTotal) * 100
    }));

    const color = type === 'cpu' ? '#38bdf8' : '#a855f7'; // Sky vs Purple

    return (
        <div className="h-32 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                    <defs>
                        <linearGradient id={`color${type}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                            <stop offset="95%" stopColor={color} stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                    <Tooltip
                        contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155' }}
                        itemStyle={{ color: '#fff' }}
                        formatter={(value) => [`${value.toFixed(1)}%`, type.toUpperCase()]}
                        labelFormatter={() => ''}
                    />
                    <Area
                        type="monotone"
                        dataKey="val"
                        stroke={color}
                        fillOpacity={1}
                        fill={`url(#color${type})`}
                        strokeWidth={2}
                        isAnimationActive={false}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}

export default HistoryChart;
