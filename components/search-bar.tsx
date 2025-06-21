import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from './ui/input';
import { Button } from './ui/button';
import Link from 'next/link';
import { debounce } from 'lodash';
import { Search } from 'lucide-react';

interface SearchResult {
    id: string;
    title: string;
    excerpt: string;
    slug: string;
    date: string;
}

export default function SearchBar() {
    const [searchQuery, setSearchQuery] = useState('');
    const [results, setResults] = useState<SearchResult[]>([]);
    const [loading, setLoading] = useState(false);
    const [showResults, setShowResults] = useState(false);
    const router = useRouter();

    const debouncedSearch = useCallback(
        debounce(async (query: string) => {
            if (!query.trim()) {
                setResults([]);
                return;
            }

            setLoading(true);
            try {
                const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
                if (!res.ok) throw new Error('Search failed');
                const data = await res.json();
                setResults(data.results);
            } catch (error) {
                console.error('Search error:', error);
                setResults([]);
            } finally {
                setLoading(false);
            }
        }, 300),
        []
    );

    useEffect(() => {
        debouncedSearch(searchQuery);
    }, [searchQuery, debouncedSearch]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
            setShowResults(false);
        }
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const searchContainer = document.querySelector('.search-container');
            if (searchContainer && !searchContainer.contains(event.target as Node)) {
                setShowResults(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="relative search-container w-full">
            <form onSubmit={handleSearch} className="relative flex items-center">
                <div className="relative flex-grow">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setShowResults(true);
                        }}
                        onFocus={() => setShowResults(true)}
                        placeholder="Search posts..."
                        className="w-full pl-9 pr-4 h-9 md:h-10"
                    />
                </div>
                <Button 
                    type="submit"
                    size="sm"
                    className="ml-2 hidden md:flex"
                >
                    Search
                </Button>
            </form>

            {showResults && (searchQuery.trim() || loading) && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-background border rounded-md shadow-lg z-50 max-h-[400px] overflow-y-auto">
                    {loading ? (
                        <div className="p-4 text-center text-muted-foreground">Loading...</div>
                    ) : results.length > 0 ? (
                        <div className="py-1">
                            {results.map((result) => (
                                <Link
                                    key={result.id}
                                    href={`/article/${result.slug}`}
                                    onClick={() => setShowResults(false)}
                                    className="flex flex-col gap-1 px-4 py-2 hover:bg-muted/50 transition-colors"
                                >
                                    <h3 className="font-medium line-clamp-1">{result.title}</h3>
                                    <p className="text-sm text-muted-foreground line-clamp-2" 
                                       dangerouslySetInnerHTML={{ __html: result.excerpt }} 
                                    />
                                </Link>
                            ))}
                        </div>
                    ) : searchQuery.trim() ? (
                        <div className="p-4 text-center text-muted-foreground">
                            No results found
                        </div>
                    ) : null}
                </div>
            )}
        </div>
    );
}
