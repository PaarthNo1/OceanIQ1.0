import React from 'react';

const MonthlyStatsTable = ({ data, activeParam }) => {
    if (!data || data.length === 0 || !activeParam) return null;

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    const stats = data.map(ds => {
        const monthlyData = new Array(12).fill(null).map(() => ({ sum: 0, count: 0, min: Infinity, max: -Infinity }));

        ds.rows.forEach(r => {
            const val = Number(r[activeParam.key]);
            const timeKey = ['juld', 'date', 'time', 'timestamp'].find(k => k in r);
            if (!isNaN(val) && timeKey && r[timeKey]) {
                const date = new Date(r[timeKey]);
                const m = date.getMonth();
                monthlyData[m].sum += val;
                monthlyData[m].count++;
                monthlyData[m].min = Math.min(monthlyData[m].min, val);
                monthlyData[m].max = Math.max(monthlyData[m].max, val);
            }
        });

        return {
            name: ds.name,
            color: ds.color,
            monthly: monthlyData.map(m => m.count > 0 ? {
                mean: m.sum / m.count,
                min: m.min,
                max: m.max,
                count: m.count
            } : null)
        };
    });

    return (
        <div className="w-full h-full overflow-auto">
            <table className="w-full text-xs text-left border-collapse">
                <thead className="bg-gray-50 text-gray-500 font-semibold sticky top-0 z-10">
                    <tr>
                        <th className="px-3 py-2 border-b border-[#E2EEF2]">Month</th>
                        {stats.map((ds, i) => (
                            <th key={i} className="px-3 py-2 border-b border-[#E2EEF2]" style={{ color: ds.color }}>
                                {ds.name} (Avg)
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {months.map((month, mIdx) => (
                        <tr key={month} className="hover:bg-gray-50/50">
                            <td className="px-3 py-2 font-medium text-gray-700">{month}</td>
                            {stats.map((ds, i) => {
                                const mStat = ds.monthly[mIdx];
                                return (
                                    <td key={i} className="px-3 py-2 font-mono text-gray-600">
                                        {mStat ? mStat.mean.toFixed(2) : '-'}
                                    </td>
                                );
                            })}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default MonthlyStatsTable;
