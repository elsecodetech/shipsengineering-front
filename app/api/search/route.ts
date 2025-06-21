import { NextResponse } from 'next/server';

interface WordPressPost {
    id: string;
    title: string;
    excerpt: string;
    slug: string;
    date: string;
}

interface GraphQLResponse {
    data: {
        posts: {
            nodes: WordPressPost[];
        };
    };
    errors?: Array<{
        message: string;
        locations: Array<{ line: number; column: number; }>;
    }>;
}

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');
    
    if (!query) {
        return NextResponse.json({ 
            error: 'Search query is required',
            results: [] 
        }, { status: 400 });
    }

    try {
        const graphqlQuery = {
            query: `
                query SearchPosts($search: String!) {
                    posts(first: 5, where: { search: $search }) {
                        nodes {
                            id
                            title
                            excerpt
                            slug
                            date
                        }
                    }
                }
            `,
            variables: {
                search: query
            }
        };

        const searchResponse = await fetch(process.env.WORDPRESS_API_URL || '', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(graphqlQuery)
        });

        if (!searchResponse.ok) {
            throw new Error(`GraphQL request failed with status ${searchResponse.status}`);
        }

        const data: GraphQLResponse = await searchResponse.json();

        // Handle potential GraphQL errors
        if (data.errors) {
            console.error('GraphQL Errors:', data.errors);
            throw new Error('GraphQL query failed');
        }

        const posts = data.data.posts.nodes.map((post: WordPressPost) => ({
            ...post,
            excerpt: post.excerpt || ''  // Ensure excerpt is never null
        }));

        // Since we can't get the total count directly, we'll use the number of results for now
        return NextResponse.json({
            results: posts,
            total: posts.length,
            query
        });
    } catch (error) {
        console.error('Search error:', error);
        return NextResponse.json({ 
            error: 'Failed to search posts',
            results: [] 
        }, { status: 500 });
    }
}
