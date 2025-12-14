import React, { useState, useEffect, useRef } from 'react';
import axiosClient from '../utils/axios';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import { Volume2, Square } from 'lucide-react';
import { speakText, stopSpeaking } from '../utils/voice';

const AISummary = ({ data, userQuery, existingSummary, onSummaryComplete }) => {
    const [summary, setSummary] = useState('');
    const [detectedLanguage, setDetectedLanguage] = useState('en');
    const [languageName, setLanguageName] = useState('English');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [isReading, setIsReading] = useState(false);
    const cancelTokenRef = useRef(null);

    const toggleSpeech = () => {
        if (isReading) {
            stopSpeaking();
            setIsReading(false);
        } else {
            setIsReading(true);
            speakText(summary, () => setIsReading(false));
        }
    };

    useEffect(() => {
        return () => stopSpeaking();
    }, []);

    useEffect(() => {
        if (existingSummary) {
            setSummary(existingSummary);
            setDetectedLanguage('en');
            setLanguageName('English');
            setLoading(false);
            return;
        }

        const fetchSummary = async () => {
            if (!data || data.length === 0) return;

            setLoading(true);
            setError(null);
            setSummary('');
            setDetectedLanguage('en');
            setLanguageName('English');
            setIsReading(false);
            stopSpeaking();

            try {
                const dataToSend = Array.isArray(data) && data.length > 200
                    ? data.slice(0, 200)
                    : data;

                let accumulated = '';
                let buffer = '';

                const CancelToken = axios.CancelToken;
                const source = CancelToken.source();
                cancelTokenRef.current = source;

                await axiosClient.post('/news/summary',
                    { data: dataToSend, userQuery: userQuery || '' },
                    {
                        responseType: 'text',
                        cancelToken: source.token,
                        onDownloadProgress: (progressEvent) => {
                            const rawText = progressEvent.event.target.responseText || '';
                            const newChunk = rawText.substring(buffer.length);
                            buffer = rawText;

                            if (newChunk) {
                                const lines = newChunk.split('\n');
                                for (const line of lines) {
                                    if (line.startsWith('data: ')) {
                                        const jsonStr = line.substring(6).trim();
                                        try {
                                            const parsedData = JSON.parse(jsonStr);

                                            if (parsedData.language) {
                                                setDetectedLanguage(parsedData.language);
                                                setLanguageName(parsedData.languageName || 'Unknown');
                                            }

                                            if (parsedData.text) {
                                                accumulated += parsedData.text;
                                                setSummary(accumulated);
                                            }

                                            if (parsedData.done) {
                                                setLoading(false);
                                                if (onSummaryComplete && accumulated) {
                                                    onSummaryComplete(accumulated);
                                                }
                                            }
                                        } catch (e) {
                                        }
                                    }
                                }
                            }
                        }
                    }
                );

                setLoading(false);
            } catch (err) {
                if (!axios.isCancel(err)) {
                    console.error("Error fetching summary:", err);
                    setError("Failed to generate summary.");
                    setLoading(false);
                }
            }
        };

        fetchSummary();

        return () => {
            if (cancelTokenRef.current) {
                cancelTokenRef.current.cancel('Component unmounted');
            }
        };
    }, [data, userQuery, existingSummary]);

    if (!data || data.length === 0) return null;

    return (
        <div className="w-full bg-white rounded-xl shadow-md border border-gray-200 p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-[#3C808B]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <h2 className="text-xl font-semibold text-gray-800">AI Ocean Analysis</h2>
                    {loading && <span className="text-sm text-gray-500 ml-2">(Analyzing...)</span>}
                    {detectedLanguage !== 'en' && !loading && summary && (
                        <span className="text-xs bg-[#3C808B]/10 text-[#3C808B] px-2 py-1 rounded-full font-medium ml-2">
                            {languageName}
                        </span>
                    )}
                </div>

                {summary && !loading && (
                    <button
                        onClick={toggleSpeech}
                        className="p-2 rounded-full hover:bg-gray-100 text-[#3C808B] transition-colors"
                        title={isReading ? "Stop Reading" : "Read Summary"}
                    >
                        {isReading ? <Square className="w-5 h-5 fill-current" /> : <Volume2 className="w-5 h-5" />}
                    </button>
                )}
            </div>

            {error ? (
                <div className="text-red-500 text-sm">{error}</div>
            ) : summary ? (
                <div className="markdown-content" style={{ color: '#374151', lineHeight: '1.75' }}>
                    <ReactMarkdown
                        components={{
                            h1: ({ node, ...props }) => <h1 style={{ fontSize: '1.875rem', fontWeight: '700', marginTop: '1.5rem', marginBottom: '1rem', color: '#1f2937' }} {...props} />,
                            h2: ({ node, ...props }) => <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginTop: '2rem', marginBottom: '0.875rem', color: '#1f2937' }} {...props} />,
                            h3: ({ node, ...props }) => <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginTop: '1.5rem', marginBottom: '0.75rem', color: '#374151' }} {...props} />,
                            h4: ({ node, ...props }) => <h4 style={{ fontSize: '1.125rem', fontWeight: '600', marginTop: '1.25rem', marginBottom: '0.5rem', color: '#374151' }} {...props} />,
                            p: ({ node, ...props }) => <p style={{ marginTop: '1rem', marginBottom: '1rem' }} {...props} />,
                            ul: ({ node, ...props }) => <ul style={{ marginTop: '1rem', marginBottom: '1rem', paddingLeft: '1.5rem', listStyleType: 'disc' }} {...props} />,
                            ol: ({ node, ...props }) => <ol style={{ marginTop: '1rem', marginBottom: '1rem', paddingLeft: '1.5rem', listStyleType: 'decimal' }} {...props} />,
                            li: ({ node, ...props }) => <li style={{ marginTop: '0.5rem', marginBottom: '0.5rem' }} {...props} />,
                            table: ({ node, ...props }) => <div style={{ overflowX: 'auto', marginTop: '1.5rem', marginBottom: '1.5rem' }}><table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #e5e7eb' }} {...props} /></div>,
                            thead: ({ node, ...props }) => <thead style={{ backgroundColor: '#f9fafb' }} {...props} />,
                            tbody: ({ node, ...props }) => <tbody {...props} />,
                            tr: ({ node, ...props }) => <tr style={{ borderBottom: '1px solid #e5e7eb' }} {...props} />,
                            th: ({ node, ...props }) => <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600', color: '#1f2937', borderRight: '1px solid #e5e7eb' }} {...props} />,
                            td: ({ node, ...props }) => <td style={{ padding: '0.75rem', borderRight: '1px solid #e5e7eb' }} {...props} />,
                            strong: ({ node, ...props }) => <strong style={{ fontWeight: '600', color: '#1f2937' }} {...props} />,
                            em: ({ node, ...props }) => <em style={{ fontStyle: 'italic' }} {...props} />,
                            blockquote: ({ node, ...props }) => <blockquote style={{ borderLeft: '4px solid #3C808B', paddingLeft: '1rem', marginTop: '1.5rem', marginBottom: '1.5rem', fontStyle: 'italic', color: '#6b7280' }} {...props} />,
                            code: ({ node, inline, ...props }) => inline
                                ? <code style={{ backgroundColor: '#f3f4f6', padding: '0.125rem 0.25rem', borderRadius: '0.25rem', fontSize: '0.875em', color: '#dc2626' }} {...props} />
                                : <code style={{ display: 'block', backgroundColor: '#f3f4f6', padding: '1rem', borderRadius: '0.5rem', overflowX: 'auto', marginTop: '1rem', marginBottom: '1rem' }} {...props} />,
                            hr: ({ node, ...props }) => <hr style={{ marginTop: '2rem', marginBottom: '2rem', borderTop: '1px solid #e5e7eb' }} {...props} />
                        }}
                    >
                        {summary}
                    </ReactMarkdown>
                </div>
            ) : loading ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#3C808B] mb-4"></div>
                    <p className="text-gray-600 font-medium">Summary is loading...</p>
                    <p className="text-sm text-gray-400">See graph and map till now</p>
                </div>
            ) : null}
        </div>
    );
};

export default AISummary;
