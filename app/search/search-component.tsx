'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import SearchBar from '@/components/search-bar';

interface Post {
    id: string;
    title: string;
    excerpt: string;
    slug: string;
    date: string;
}

export default function SearchComponent() {
    const searchParams = useSearchParams();
    const query = searchParams.get('q');
    const [results, setResults] = useState<Post[]>([]);
    const [loading, setLoading] = useState(false);
    const [total, setTotal] = useState(0);

    useEffect(() => {
        async function fetchResults() {
            if (!query) return;
            
            setLoading(true);
            try {
                const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
                const data = await res.json();
                setResults(data.results);
                setTotal(data.total || 0);
            } catch (error) {
                console.error('Error fetching search results:', error);
            }
            setLoading(false);
        }

        fetchResults();
    }, [query]);

    return (
        <main className="container mx-auto px-4 py-8">
            <SearchBar />
            
            <div className="mt-8">
                {loading ? (
                    <p className="text-center">Loading...</p>
                ) : (
                    <>
                        {query && (
                            <h1 className="text-2xl font-bold mb-4">
                                {total} Search Results for: {query}
                            </h1>
                        )}
                          {results.length === 0 && query ? (
                            <p>No results found.</p>
                        ) : (
                            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                                {results.map((post) => (
                                    <article 
                                        key={post.id} 
                                        className="p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                                    >
                                        <h2 className="text-xl font-semibold mb-2">{post.title}</h2>
                                        <div 
                                            className="text-muted-foreground"
                                            dangerouslySetInnerHTML={{ __html: post.excerpt }}
                                        />
                                        <a 
                                            href={`/article/${post.slug}`}
                                            className="mt-4 inline-block text-primary hover:underline"
                                        >
                                            Read more →
                                        </a>
                                    </article>
                                ))}
                            </div>
                        )}
                    </>
                )}
            </div>
        </main>
    );
}
