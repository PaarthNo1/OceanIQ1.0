const SavedSession = require('../models/SavedSession');

const saveSession = async (req, res) => {
    try {
        console.log("Received request to save session");
        const { sessionName, queries, sessionId } = req.body;
        console.log("Queries count:", queries?.length);
        const userId = req.user._id;

        if (!sessionName || !queries) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        if (sessionId) {
            console.log(`Updating existing session: ${sessionId}`);
            const updatedSession = await SavedSession.findOneAndUpdate(
                { _id: sessionId, userId },
                {
                    sessionName,
                    queries,
                    timestamp: new Date() 
                },
                { new: true }
            );

            if (updatedSession) {
                return res.status(200).json(updatedSession);
            }
            console.warn(`Session ${sessionId} not found for update, creating new.`);
        }

        const sessionCount = await SavedSession.countDocuments({ userId });
        if (sessionCount >= 10) {
            return res.status(403).json({
                error: 'Session limit reached (10). Please delete an old workspace to save a new one.'
            });
        }

        const newSession = new SavedSession({
            userId,
            sessionName,
            queries
        });

        await newSession.save();
        res.status(201).json(newSession);
    } catch (error) {
        console.error('Error saving session:', error);
        res.status(500).json({ error: 'Failed to save session' });
    }
};

const getSessions = async (req, res) => {
    try {
        const userId = req.user._id;
        const sessions = await SavedSession.find({ userId })
            .select('sessionName timestamp queries.queryText queries.stats')
            .sort({ timestamp: -1 });

        const sessionSummaries = sessions.map(session => ({
            _id: session._id,
            sessionName: session.sessionName,
            timestamp: session.timestamp,
            queryCount: session.queries.length,
            firstQuery: session.queries[0]?.queryText
        }));

        res.json(sessionSummaries);
    } catch (error) {
        console.error('Error fetching sessions:', error);
        res.status(500).json({ error: 'Failed to fetch sessions' });
    }
};

const getSessionById = async (req, res) => {
    try {
        const userId = req.user._id;
        const session = await SavedSession.findOne({ _id: req.params.id, userId });

        if (!session) {
            return res.status(404).json({ error: 'Session not found' });
        }

        res.json(session);
    } catch (error) {
        console.error('Error fetching session:', error);
        res.status(500).json({ error: 'Failed to fetch session' });
    }
};

const renameSession = async (req, res) => {
    try {
        const { sessionName } = req.body;
        if (!sessionName) {
            return res.status(400).json({ message: "Session name is required" });
        }

        const session = await SavedSession.findOneAndUpdate(
            { _id: req.params.id, userId: req.user._id },
            { sessionName },
            { new: true }
        );

        if (!session) {
            return res.status(404).json({ message: "Session not found" });
        }

        res.status(200).json(session);
    } catch (error) {
        console.error("Error renaming session:", error);
        res.status(500).json({ message: "Failed to rename session" });
    }
};

const deleteSession = async (req, res) => {
    try {
        const session = await SavedSession.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
        if (!session) {
            return res.status(404).json({ message: "Session not found" });
        }
        res.status(200).json({ message: "Session deleted successfully" });
    } catch (error) {
        console.error("Error deleting session:", error);
        res.status(500).json({ message: "Failed to delete session" });
    }
};

module.exports = {
    saveSession,
    getSessions,
    getSessionById,
    renameSession,
    deleteSession
};
