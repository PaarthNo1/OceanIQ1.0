
export const calculateQueryStats = (rawData, valueKey = null, candidateKeys = ['value', 'temp', 'max_salinity', 'temperature', 'max_temperature', 'salinity', 'depth', 'y']) => {
    if (!rawData || rawData.length === 0) {
        return { mean: 0, max: 0, min: 0, count: 0 };
    }
    let key = valueKey;
    if (!key) {
        const firstItem = rawData[0];
        if (typeof firstItem === 'number') {
            // Data is array of numbers
            const sum = rawData.reduce((a, b) => a + b, 0);
            const max = Math.max(...rawData);
            const min = Math.min(...rawData);
            return {
                mean: sum / rawData.length,
                max,
                min,
                count: rawData.length
            };
        }
        console.log("calculateQueryStats: Inferring value key from data.");

        // Try to find a numeric key
        if (firstItem && typeof firstItem === 'object') {
            key = candidateKeys.find(k => k in firstItem && typeof firstItem[k] === 'number');
        }
    }

    if (!key) {
        console.warn("calculateQueryStats: Could not identify a numeric value key.");
        return { mean: 0, max: 0, min: 0, count: 0 };
    }

    let sum = 0;
    let max = -Infinity;
    let min = Infinity;
    let count = 0;

    for (const item of rawData) {
        const val = item[key];
        if (typeof val === 'number' && !isNaN(val)) {
            sum += val;
            if (val > max) max = val;
            if (val < min) min = val;
            count++;
        }
    }
    console.log(`calculateQueryStats: Calculated stats on key "${key}" with count ${count}.`);

    return {
        mean: count > 0 ? sum / count : 0,
        max: count > 0 ? max : 0,
        min: count > 0 ? min : 0,
        count
    };
};
