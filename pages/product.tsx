"use client"

import { useState, FormEvent } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';
import { fetchEventSource } from '@microsoft/fetch-event-source';

export default function PlotForm() {
    const [genre, setGenre] = useState('');
    const [actors, setActors] = useState('');
    const [notes, setNotes] = useState('');

    const [output, setOutput] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setOutput('');
        setIsLoading(true);

        const controller = new AbortController();
        let buffer = '';

        // Use environment variable for API URL
        // In production (Vercel), use relative path so both frontend and backend are on same domain
        // In development, use localhost:8000
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || (
            typeof window !== 'undefined' && window.location.hostname === 'localhost'
                ? 'http://localhost:8000'
                : ''
        );

        try {
            await fetchEventSource(`${apiUrl}/api`, {
                signal: controller.signal,
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ genre, actors, notes }),
                openWhenHidden: true,
                onmessage(msg) {
                    // Replace escaped newlines with actual newlines
                    let text = msg.data.replace(/\\n/g, '\n');

                    // Add extra spacing after markdown headings for better readability
                    text = text.replace(/^(#{1,4}\s+.+)$/gm, '$1\n');

                    buffer += text;
                    setOutput(buffer);
                },
                onclose() {
                    // Use setTimeout to ensure state update happens after last message
                    setTimeout(() => setIsLoading(false), 100);
                },
                onerror(err) {
                    console.error('SSE Error:', err);
                    controller.abort();
                    setIsLoading(false);
                    throw err; // Re-throw to stop retry
                },
            });
        } catch (error) {
            console.error('Stream error:', error);
        } finally {
            // Always stop loading when the async function completes
            // Use setTimeout to ensure this happens after all state updates
            setTimeout(() => setIsLoading(false), 150);
        }
    }

    return (
        <div className="container mx-auto px-4 py-12 max-w-3xl">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-8">
                Movie Notes
            </h1>

            <form onSubmit={handleSubmit} className="space-y-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
                <div className="space-y-2">
                    <label htmlFor="actors" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Actors
                    </label>
                    <input
                        id="actors"
                        type="text"
                        required
                        value={actors}
                        onChange={(e) => setActors(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                        placeholder="Enter actors' names (comma separated)"
                    />
                </div>

                <div className="space-y-2">
                    <label htmlFor="genre" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Genre
                    </label>
                    <input
                        id="genre"
                        type="text"
                        required
                        value={genre}
                        onChange={(e) => setGenre(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                        placeholder="Enter the movie genre"
                    />
                </div>

                <div className="space-y-2">
                    <label htmlFor="notes" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Plot Notes
                    </label>
                    <textarea
                        id="notes"
                        required
                        rows={8}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                        placeholder="Enter high level plot notes..."
                    />
                </div>

                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
                >
                    {isLoading ? 'Generating Summary...' : 'Generate Summary'}
                </button>
            </form>

            {output && (
                <section className="mt-8 bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                            Generated Plot Summary
                        </h2>
                        {isLoading && (
                            <span className="text-sm text-blue-600 dark:text-blue-400 flex items-center gap-2">
                                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                </svg>
                                Generating...
                            </span>
                        )}
                    </div>
                    <div className="prose prose-lg prose-slate dark:prose-invert max-w-none 
                        prose-headings:font-bold prose-headings:text-left
                        prose-h1:text-3xl prose-h1:mt-12 prose-h1:mb-8 prose-h1:pb-2 prose-h1:border-b-2 prose-h1:border-blue-600
                        prose-h2:text-2xl prose-h2:mt-12 prose-h2:mb-6 prose-h2:text-blue-700 dark:prose-h2:text-blue-400
                        prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-4 prose-h3:text-gray-800 dark:prose-h3:text-gray-200
                        prose-h4:text-lg prose-h4:mt-6 prose-h4:mb-3 prose-h4:font-semibold
                        prose-p:text-gray-700 dark:prose-p:text-gray-300 prose-p:leading-relaxed prose-p:mb-6 prose-p:text-left
                        prose-strong:text-gray-900 dark:prose-strong:text-gray-100 prose-strong:font-bold
                        prose-ul:my-6 prose-ul:pl-6 prose-li:my-3 prose-li:text-left
                        prose-ol:my-6 prose-ol:pl-6
                        prose-blockquote:border-l-4 prose-blockquote:border-blue-500 prose-blockquote:pl-4 prose-blockquote:italic">
                        <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]}>
                            {output}
                        </ReactMarkdown>
                    </div>
                </section>
            )}
        </div>
    );
}