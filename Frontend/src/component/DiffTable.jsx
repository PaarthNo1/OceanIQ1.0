import React from 'react';

const DiffTable = ({ data, datasets }) => {
    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                No statistical data available
            </div>
        );
    }

    const formatVal = (val, unit) => {
        if (val === undefined || val === null || val === "N/A" || isNaN(val)) return <span className="text-gray-400">N/A</span>;
        return `${Number(val).toFixed(2)} ${unit || ''}`;
    };

    const calculatePValue = (vals1, vals2) => {
        const n1 = vals1.length;
        const n2 = vals2.length;
        if (n1 < 2 || n2 < 2) return "N/A";

        const m1 = vals1.reduce((a, b) => a + b, 0) / n1;
        const m2 = vals2.reduce((a, b) => a + b, 0) / n2;

        const v1 = vals1.reduce((a, b) => a + Math.pow(b - m1, 2), 0) / (n1 - 1);
        const v2 = vals2.reduce((a, b) => a + Math.pow(b - m2, 2), 0) / (n2 - 1);

        if (v1 === 0 && v2 === 0) return "1.00";

        const se = Math.sqrt((v1 / n1) + (v2 / n2));
        const t = Math.abs((m1 - m2) / se);

        const p = Math.exp(-0.717 * t - 0.416 * t * t);

        if (p < 0.001) return "< 0.001 ***";
        if (p < 0.01) return "< 0.01 **";
        if (p < 0.05) return "< 0.05 *";
        return p.toFixed(3);
    };

    const dataWithStats = data.map(row => {
        if ((row.metric.includes('Mean') || row.metric.includes('Surface') || row.metric.includes('Deep')) && datasets.length === 2) {
            return row;
        }
        return row;
    });

    return (
        <div className="w-full overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500 font-semibold sticky top-0 z-10">
                    <tr>
                        <th className="px-6 py-4 border-b border-[#E2EEF2]">Metric</th>
                        {datasets.map((ds, idx) => (
                            <th key={idx} className="px-6 py-4 border-b border-[#E2EEF2]" style={{ color: ds.color }}>
                                {ds.name}
                            </th>
                        ))}
                        <th className="px-6 py-4 border-b border-[#E2EEF2] text-gray-700">Difference (Bias)</th>
                        {datasets.length === 2 && <th className="px-6 py-4 border-b border-[#E2EEF2] text-gray-700">Significance (p-value)</th>}
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {data.map((row, idx) => (
                        <tr key={idx} className="hover:bg-gray-50/50 transition-colors group">
                            <td className="px-6 py-4 font-medium text-[#00324D] group-hover:text-[#0078A6] transition-colors">
                                {row.metric}
                            </td>
                            {datasets.map((ds, dIdx) => {
                                const val = row.values[ds.name];
                                return (
                                    <td key={dIdx} className="px-6 py-4 text-gray-600 font-mono text-xs">
                                        {formatVal(val, row.unit)}
                                    </td>
                                );
                            })}
                            <td className="px-6 py-4">
                                <span className={`
                                    inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold
                                    ${row.deltaColor.includes('red') ? 'bg-red-50 text-red-600' :
                                        row.deltaColor.includes('blue') ? 'bg-blue-50 text-blue-600' : 'bg-gray-100 text-gray-600'}
                                `}>
                                    {row.delta}
                                </span>
                            </td>
                            {datasets.length === 2 && (
                                <td className="px-6 py-4 text-xs font-mono text-gray-500">
                                    {row.pValue || "-"}
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default DiffTable;
