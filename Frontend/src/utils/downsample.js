
export const simpleDownsample = (data, targetCount) => {
    if (!data || !targetCount || data.length <= targetCount) {
        return data;
    }

    const sampled = [];
    sampled.push(data[0]);

    console.log(`Downsampling from ${data.length} to approximately ${targetCount} points.`);

    const step = (data.length - 1) / (targetCount - 1);

    for (let i = 1; i < targetCount - 1; i++) {
        const index = Math.round(i * step);
        if (index > 0 && index < data.length - 1) {
            sampled.push(data[index]);
        }
    }

    sampled.push(data[data.length - 1]);

    return sampled;
};


export const smartDownsample = (data) => {
    if (!data || data.length <= 200) return data;
    console.log("Smart downsampling data of length:", data.length);
    if (data.length > 200) {
        return simpleDownsample(data, 200);
    }
    return data;
};
