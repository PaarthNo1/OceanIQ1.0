import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios_client from '../../utils/axios';
import axios from 'axios';
import { calculateQueryStats } from '../../utils/statistics';
import { simpleDownsample, smartDownsample } from '../../utils/downsample';

export const fetchOceanData = createAsyncThunk(
    'ocean/fetchData',
    async (userQuery, { rejectWithValue }) => {
        try {
            const API_URL = `${import.meta.env.VITE_PYTHON_API_URL}/nl_query`;
            const payload = {
                question: userQuery,
                top_k: 5
            };
            console.log("Sending query to backend:", payload);
            const response = await axios.post(API_URL, payload, { withCredentials: true });
            console.log("Fetched ocean data:", response.data);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data || 'Failed to fetch data');
        }
    }
);

export const saveSession = createAsyncThunk(
    'ocean/saveSession',
    async ({ sessionName, sessionId }, { getState, rejectWithValue }) => {
        try {
            const state = getState();
            const { querySessions } = state.ocean;
            console.log("Saving session with name:", sessionName);

            const idToUse = sessionId || state.ocean.currentSessionId;

            const processedQueries = querySessions.map(session => {
                let rawData = [];
                if (Array.isArray(session.data)) {
                    rawData = session.data;
                } else if (session.data && Array.isArray(session.data.rows)) {
                    rawData = session.data.rows;
                }

                const stats = calculateQueryStats(rawData);

                const snapshotData = smartDownsample(rawData);

                return {
                    queryText: session.query,
                    aiSummary: session.aiSummary,
                    searchParams: session.searchParams || {},
                    stats,
                    snapshotData
                };
            });

            const payload = {
                sessionName,
                queries: processedQueries,
                sessionId: idToUse
            };

            const response = await axios_client.post('/session/save', payload, { withCredentials: true });
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data || 'Failed to save session');
        }
    }
);

export const fetchSavedSessions = createAsyncThunk(
    'ocean/fetchSavedSessions',
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios_client.get("/session", { withCredentials: true });
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data || 'Failed to fetch sessions');
        }
    }
);

export const loadSavedSession = createAsyncThunk(
    'ocean/loadSavedSession',
    async (sessionId, { rejectWithValue }) => {
        try {
            const response = await axios_client.get(`/session/${sessionId}`, { withCredentials: true });
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data || 'Failed to load session');
        }
    }
);

export const renameSession = createAsyncThunk(
    'ocean/renameSession',
    async ({ sessionId, newName }, { rejectWithValue }) => {
        try {
            const response = await axios_client.put(`/session/${sessionId}`, { sessionName: newName }, { withCredentials: true });
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data || 'Failed to rename session');
        }
    }
);

export const deleteSession = createAsyncThunk(
    'ocean/deleteSession',
    async (sessionId, { rejectWithValue }) => {
        try {
            await axios_client.delete(`/session/${sessionId}`, { withCredentials: true });
            return sessionId;
        } catch (error) {
            return rejectWithValue(error.response?.data || 'Failed to delete session');
        }
    }
);







const oceanSlice = createSlice({
    name: 'ocean',
    initialState: {
        querySessions: [],
        activeQueryId: null,
        activeSessionData: null,
        status: 'idle',
        error: null,
        savedSessions: [],
        currentSessionName: null,
        currentSessionId: null,
        isSnapshot: false,
        comparisonDatasets: [],
    },
    reducers: {
        restoreQuery: (state, action) => {
            const session = state.querySessions.find(s => s.id === action.payload);
            if (session) {
                state.activeQueryId = action.payload;
                state.activeSessionData = session;
            }
        },
        startNewSession: (state) => {
            state.querySessions = [];
            state.activeQueryId = null;
            state.activeSessionData = null;
            state.status = 'idle';
            state.currentSessionName = null;
            state.currentSessionId = null;
            state.isSnapshot = false;
        },
        addToCompare: (state, action) => {
            const dataset = action.payload;
            if (!state.comparisonDatasets.find(d => d.id === dataset.id)) {
                state.comparisonDatasets.push(dataset);
            }
        },
        removeFromCompare: (state, action) => {
            const id = action.payload;
            state.comparisonDatasets = state.comparisonDatasets.filter(d => d.id !== id);
        },
        clearComparison: (state) => {
            state.comparisonDatasets = [];
        },
        updateSessionSummary: (state, action) => {
            const { id, summary } = action.payload;
            const session = state.querySessions.find(s => s.id === id);
            if (session) {
                session.aiSummary = summary;
            }
            if (state.activeSessionData && state.activeSessionData.id === id) {
                state.activeSessionData.aiSummary = summary;
            }
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchOceanData.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchOceanData.fulfilled, (state, action) => {
                let searchParams = {};
                if (action.payload.params) {
                    searchParams = action.payload.params;
                } else if (action.payload.searchParams) {
                    searchParams = action.payload.searchParams;
                } else {
                    const rows = Array.isArray(action.payload) ? action.payload : (action.payload.rows || []);
                    if (rows.length > 0) {
                        const first = rows[0];
                        searchParams = {
                            lat: first.lat || first.latitude,
                            lon: first.lon || first.longitude,
                            depth: first.depth,
                            time: first.time
                        };
                    }
                }

                const rows = action.payload.rows || (Array.isArray(action.payload) ? action.payload : []);

                const fullEntry = {
                    id: Date.now(),
                    query: action.meta.arg,
                    data: action.payload, // Full Data
                    aiSummary: null,
                    timestamp: new Date().toISOString(),
                    searchParams: searchParams
                };


                const downsampledRows = smartDownsample(rows);
                const historyEntry = {
                    ...fullEntry,
                    data: { ...action.payload, rows: downsampledRows } // Light Data
                };

                state.querySessions.push(historyEntry);
                state.activeQueryId = fullEntry.id;
                state.activeSessionData = fullEntry;
                state.status = 'succeeded';
            })
            .addCase(fetchOceanData.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })
            .addCase(saveSession.fulfilled, (state, action) => {
                console.log("Session saved successfully");
                if (action.payload && action.payload._id) {
                    state.currentSessionId = action.payload._id;
                    state.currentSessionName = action.payload.sessionName;
                    state.isSnapshot = true;
                }
            })
            .addCase(fetchSavedSessions.fulfilled, (state, action) => {
                state.savedSessions = action.payload;
            })
            .addCase(loadSavedSession.fulfilled, (state, action) => {
                const session = action.payload;
                state.currentSessionName = session.sessionName;
                state.currentSessionId = session._id;
                state.isSnapshot = true;

                state.querySessions = session.queries.map((q, index) => ({
                    id: Date.now() + index,
                    query: q.queryText,
                    data: { rows: q.snapshotData },
                    aiSummary: q.aiSummary,
                    stats: q.stats,
                    timestamp: session.timestamp
                }));

                if (state.querySessions.length > 0) {
                    const lastSession = state.querySessions[state.querySessions.length - 1];
                    state.activeQueryId = lastSession.id;
                    state.activeSessionData = lastSession;
                }
                state.status = 'succeeded';
            })
            .addCase(renameSession.fulfilled, (state, action) => {
                const index = state.savedSessions.findIndex(s => s._id === action.payload._id);
                if (index !== -1) {
                    state.savedSessions[index] = action.payload;
                }
                if (state.currentSessionName === action.payload.sessionName) {
                    state.currentSessionName = action.payload.sessionName;
                }
            })
            .addCase(deleteSession.fulfilled, (state, action) => {
                state.savedSessions = state.savedSessions.filter(s => s._id !== action.payload);
            })

    },
});

export const { restoreQuery, startNewSession, updateSessionSummary, addToCompare, removeFromCompare, clearComparison } = oceanSlice.actions;
export default oceanSlice.reducer;
