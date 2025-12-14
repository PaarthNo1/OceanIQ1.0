const Comparison = require('../models/Comparison');

exports.createComparison = async (req, res) => {
    try {
        const { title, datasets } = req.body;
        const userId = req.user._id; 

        if (!title) {
            return res.status(400).json({ message: 'Title is required' });
        }

        if (!datasets || !Array.isArray(datasets) || datasets.length === 0) {
            return res.status(400).json({ message: 'At least one dataset is required' });
        }

        for (const dataset of datasets) {
            if (!dataset.searchParams || !dataset.color) {
                return res.status(400).json({ message: 'Each dataset must have searchParams and a color' });
            }
        }

        const comparison = new Comparison({
            userId,
            title,
            datasets
        });

        await comparison.save();

        res.status(201).json(comparison);
    } catch (error) {
        console.error('Error creating comparison:', error);
        res.status(500).json({ message: 'Failed to create comparison', error: error.message });
    }
};

exports.getComparison = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user._id;

        const comparison = await Comparison.findById(id);

        if (!comparison) {
            return res.status(404).json({ message: 'Comparison not found' });
        }

        if (comparison.userId.toString() !== userId.toString() && !comparison.isPublic) {
            return res.status(403).json({ message: 'You do not have permission to view this comparison' });
        }

        res.json(comparison);
    } catch (error) {
        console.error('Error fetching comparison:', error);
        res.status(500).json({ message: 'Failed to fetch comparison', error: error.message });
    }
};

exports.getUserComparisons = async (req, res) => {
    try {
        const userId = req.user._id;

        const comparisons = await Comparison.find({ userId })
            .sort({ updatedAt: -1 })
            .select('_id title createdAt updatedAt datasets'); 

        
        const lightweightComparisons = comparisons.map(comp => ({
            _id: comp._id,
            title: comp.title,
            createdAt: comp.createdAt,
            updatedAt: comp.updatedAt,
            datasets: comp.datasets,
            datasetCount: comp.datasets.length
        }));

        res.json(lightweightComparisons);
    } catch (error) {
        console.error('Error fetching user comparisons:', error);
        res.status(500).json({ message: 'Failed to fetch comparisons', error: error.message });
    }
};

exports.updateComparison = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, datasets } = req.body;
        const userId = req.user._id;

        const comparison = await Comparison.findOne({ _id: id, userId });

        if (!comparison) {
            return res.status(404).json({ message: 'Comparison not found or unauthorized' });
        }

        if (title) comparison.title = title;
        if (datasets) {
            if (!Array.isArray(datasets)) {
                return res.status(400).json({ message: 'Datasets must be an array' });
            }
            for (const dataset of datasets) {
                if (!dataset.searchParams || !dataset.color) {
                    return res.status(400).json({ message: 'Each dataset must have searchParams and a color' });
                }
            }
            comparison.datasets = datasets;
        }

        await comparison.save();

        res.json(comparison);
    } catch (error) {
        console.error('Error updating comparison:', error);
        res.status(500).json({ message: 'Failed to update comparison', error: error.message });
    }
};

exports.deleteComparison = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user._id;

        const comparison = await Comparison.findOneAndDelete({ _id: id, userId });

        if (!comparison) {
            return res.status(404).json({ message: 'Comparison not found or unauthorized' });
        }

        res.json({ message: 'Comparison deleted successfully' });
    } catch (error) {
        console.error('Error deleting comparison:', error);
        res.status(500).json({ message: 'Failed to delete comparison', error: error.message });
    }
};
