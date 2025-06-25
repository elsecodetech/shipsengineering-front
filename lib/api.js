const API_URL =
  process.env.NEXT_PUBLIC_WORDPRESS_API_URL ||
  process.env.WORDPRESS_API_URL ||
  "https://your-wordpress-site.com/graphql"

async function fetchAPI(query, { variables } = {}) {
  const headers = { "Content-Type": "application/json" }

  if (!API_URL || API_URL === "https://your-wordpress-site.com/graphql") {
    console.warn("WordPress API URL not configured, using demo data")
    return getDemoData()
  }

  try {
    console.log("Fetching from WordPress API:", API_URL)

    const res = await fetch(API_URL, {
      method: "POST",
      headers,
      body: JSON.stringify({
        query,
        variables,
      }),
      next: { revalidate: 60 }, // Revalidate every 60 seconds
    })

    if (!res.ok) {
      console.error(`HTTP error! status: ${res.status}`)
      throw new Error(`HTTP error! status: ${res.status}`)
    }

    const json = await res.json()

    if (json.errors) {
      console.error("GraphQL errors:", json.errors)
      throw new Error(`GraphQL error: ${json.errors[0]?.message}`)
    }

    console.log("Successfully fetched data from WordPress")
    return json.data
  } catch (error) {
    console.error("API fetch error:", error)
    console.log("Falling back to demo data")
    // Return demo data as fallback if WordPress is not available
    return getDemoData()
  }
}

export async function getMenuItems() {
  const data = await fetchAPI(`
{
      menuItems(where: { location: PRIMARY }, first: 100) {
        nodes {
          id
          label
          uri
          parentId
          connectedObject {
            __typename
            ... on Page {
              uri
              isPostsPage
            }
            ... on Category {
              slug
              categoryId
            }
          }
          childItems(first: 50) {
            nodes {
              id
              label
              uri
              connectedObject {
                __typename
                ... on Page {
                  uri
                  isPostsPage
                }
                ... on Category {
                  slug
                  categoryId
                }
              }
              childItems(first: 50) {
                nodes {
                  id
                  label
                  uri
                  connectedObject {
                    __typename
                    ... on Page {
                      uri
                      isPostsPage
                    }
                    ... on Category {
                      slug
                      categoryId
                    }
                  }
                  childItems(first: 50) {
                    nodes {
                      id
                      label
                      uri
                      connectedObject {
                        __typename
                        ... on Page {
                          uri
                          isPostsPage
                        }
                        ... on Category {
                          slug
                          categoryId
                        }
                      }
                      childItems(first: 50) {
                        nodes {
                          id
                          label
                          uri
                          connectedObject {
                            __typename
                            ... on Page {
                              uri
                              isPostsPage
                            }
                            ... on Category {
                              slug
                              categoryId
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
`)

  return data?.menuItems?.nodes || []
}

export async function getPageContent(uri) {
  const data = await fetchAPI(
    `
      query NewQuery($uri: String!) {
        pageBy(uri: $uri) {
          content
          title
        }
      }
    `,
    {
      variables: { uri },
    },
  )
  return data
}

export async function getUserData(params) {
  const data = await fetchAPI(
    `query NewQuery {
  users {
    nodes {
      siteSetiings {
        logo {
          node {
            sourceUrl
          }
        }
        contentPlaceholderImage {
          node {
            sourceUrl
          }
        }
        headlin
        subHeadline
      } 
    }
  }
}`,
  )

  return data?.users?.nodes?.[0]?.siteSetiings
}

export async function getAllPostsForHome() {
  const data = await fetchAPI(`
    query AllPosts {
      posts(first: 20, where: { orderby: { field: DATE, order: DESC } }) {
        edges {
          node {
            title
            excerpt
            slug
            date
            author {
              node {
                name
                description
                avatar {
                  url
                }
              }
            }
            featuredImage {
              node {
                sourceUrl
                altText
                caption
              }
            }
            categories {
              edges {
                node {
                  id
                  name
                  slug
                  description
                }
              }
            }
          }
        }
      }
    }
  `)

  return data?.posts?.edges?.map(({ node }) => node) || []
}

export async function getAllPosts(page = 1, perPage = 9) {
  // For WordPress GraphQL, we need to use cursor-based pagination
  // First, get all posts to calculate total count and find the cursor for the current page
  const allPostsData = await fetchAPI(`
    query AllPostsCount {
      posts(first: 1000, where: { orderby: { field: DATE, order: DESC } }) {
        edges {
          cursor
          node {
            id
          }
        }
        pageInfo {
          hasNextPage
          hasPreviousPage
          startCursor
          endCursor
        }
      }
    }
  `)

  const totalPosts = allPostsData?.posts?.edges?.length || 0

  // Calculate the cursor for pagination
  const startIndex = (page - 1) * perPage
  const afterCursor = startIndex > 0 ? allPostsData?.posts?.edges?.[startIndex - 1]?.cursor : null

  // Now fetch the actual posts for this page
  const data = await fetchAPI(
    `
    query PostsPaginated($first: Int!, $after: String) {
      posts(first: $first, after: $after, where: { orderby: { field: DATE, order: DESC } }) {
        edges {
          node {
            title
            excerpt
            slug
            date
            author {
              node {
                name
                description
                avatar {
                  url
                }
              }
            }
            featuredImage {
              node {
                sourceUrl
                altText
                caption
              }
            }
            categories {
              edges {
                node {
                  id
                  name
                  slug
                  description
                }
              }
            }
          }
        }
        pageInfo {
          hasNextPage
          hasPreviousPage
          startCursor
          endCursor
        }
      }
    }
  `,
    {
      variables: {
        first: perPage,
        after: afterCursor,
      },
    },
  )

  const posts = data?.posts?.edges?.map(({ node }) => node) || []

  return {
    posts,
    total: totalPosts,
  }
}

export async function getAllPostSlugs() {
  const data = await fetchAPI(`
    query AllPostSlugs {
      posts(first: 1000) {
        edges {
          node {
            slug
          }
        }
      }
    }
  `)

  return (
    data?.posts?.edges?.map(({ node }) => ({
      slug: node.slug,
    })) || []
  )
}

export async function getPostBySlug(slug) {
  const data = await fetchAPI(
    `
    query PostBySlug($slug: ID!) {
      post(id: $slug, idType: SLUG) {
       title
    content
    excerpt
    slug
    date
    author {
      node {
        name
        slug
        description
        avatar {
          url
        }
      }
    }
    featuredImage {
      node {
        sourceUrl
        altText
        caption
      }
    }
    categories {
      edges {
        node {
          id
          name
          slug
          description
        }
      }
    }
    commentCount
    commentStatus
    comments {
      nodes {
        content
        author {
          name
        }
      }
    }
      }
    }
  `,
    {
      variables: {
        slug,
      },
    },
  )

  return data?.post || null
}

// New function to get all categories
export async function getAllCategories() {
  const data = await fetchAPI(`
    query AllCategories {
      categories(first: 100, where: { hideEmpty: true }) {
        edges {
          node {
            id
            name
            slug
            count
          }
        }
      }
    }
  `)

  return data?.categories?.edges?.map(({ node }) => node) || []
}

export async function getFeaturedPosts() {
  const data = await fetchAPI(`
    query FeaturedPosts {
      posts(first: 8, where: { orderby: { field: DATE, order: DESC }, tag: "featured" }) {
        edges {
          node {
            title
            excerpt
            slug
            date
            author {
              node {
                name
                description
                avatar {
                  url
                }
              }
            }
            featuredImage {
              node {
                sourceUrl
                altText
                caption
              }
            }
            categories {
              edges {
                node {
                  id
                  name
                  slug
                  description
                }
              }
            }
          }
        }
      }
    }
  `)

  return {
    posts: data?.posts?.edges?.map(({ node }) => node) || [],
  }
}

// New function to get ALL posts with batching
export async function getAllPostsWithBatching() {
  let allPosts = []
  let hasNextPage = true
  let after = null
  const batchSize = 1000

  console.log("Starting to fetch all posts...")

  while (hasNextPage) {
    try {
      const data = await fetchAPI(
        `
        query AllPostsBatch($first: Int!, $after: String) {
          posts(first: $first, after: $after, where: { orderby: { field: DATE, order: DESC } }) {
            edges {
              cursor
              node {
                title
                excerpt
                slug
                date
                author {
                  node {
                    name
                    description
                    avatar {
                      url
                    }
                  }
                }
                featuredImage {
                  node {
                    sourceUrl
                    altText
                    caption
                  }
                }
                categories {
                  edges {
                    node {
                      id
                      name
                      slug
                      description
                    }
                  }
                }
              }
            }
            pageInfo {
              hasNextPage
              endCursor
            }
          }
        }
      `,
        {
          variables: {
            first: batchSize,
            after: after,
          },
        },
      )

      const batchPosts = data?.posts?.edges?.map(({ node }) => node) || []
      allPosts = [...allPosts, ...batchPosts]

      hasNextPage = data?.posts?.pageInfo?.hasNextPage || false
      after = data?.posts?.pageInfo?.endCursor

      console.log(`Fetched ${batchPosts.length} posts, total so far: ${allPosts.length}`)

      // Safety break to prevent infinite loops
      if (batchPosts.length === 0) {
        console.log("No more posts found, breaking loop")
        break
      }

      // Limit to prevent excessive API calls (adjust as needed)
      if (allPosts.length >= 1000) {
        console.log("Reached 1000 posts limit, stopping")
        break
      }
    } catch (error) {
      console.error("Error fetching batch:", error)
      break
    }
  }

  console.log(`Total posts fetched: ${allPosts.length}`)
  return allPosts
}

// Simplified pagination function - back to working version
export async function getPostsSimplePagination(page = 1, perPage = 9) {
  // Simple approach: fetch a reasonable number of posts
  const maxPosts = Math.max(1000, page * perPage) // Ensure we fetch enough for the requested page

  const data = await fetchAPI(
    `
    query PostsSimplePagination($first: Int!) {
      posts(first: $first, where: { orderby: { field: DATE, order: DESC } }) {
        edges {
          node {
            title
            excerpt
            slug
            date
            author {
              node {
                name
                description
                avatar {
                  url
                }
              }
            }
            featuredImage {
              node {
                sourceUrl
                altText
                caption
              }
            }
            categories {
              edges {
                node {
                  id
                  name
                  slug
                  description
                }
              }
            }
          }
        }
      }
    }
  `,
    {
      variables: {
        first: 1000, // WordPress GraphQL usually limits to 1000
      },
    },
  )

  const allPosts = data?.posts?.edges?.map(({ node }) => node) || []

  // Client-side pagination
  const startIndex = (page - 1) * perPage
  const endIndex = startIndex + perPage
  const posts = allPosts.slice(startIndex, endIndex)

  return {
    posts,
    total: allPosts.length,
    hasMore: allPosts.length === maxPosts, // Indicates there might be more posts
  }
}

// Optimized function to get author by slug with post count and sample posts
export async function getAuthorBySlug(slug) {
  // First get the author basic info
  const authorData = await fetchAPI(
    `
    query AuthorBySlug($slug: ID!) {
      user(id: $slug, idType: SLUG) {
        id
        name
        slug
        description
        email
        avatar {
          url
        }
      }
    }
  `,
    {
      variables: {
        slug,
      },
    },
  )

  if (!authorData?.user) {
    return null
  }

  const author = authorData.user

  // Get ALL posts by this author for client-side pagination
  // This is more efficient than server-side pagination for author pages
  let allPosts = []
  let hasNextPage = true
  let after = null
  const batchSize = 100

  console.log(`Starting to fetch all posts for author: ${author.name}`)

  while (hasNextPage) {
    try {
      const postsData = await fetchAPI(
        `
        query AuthorPostsBatch($authorSlug: String!, $first: Int!, $after: String) {
          posts(
            first: $first
            after: $after
            where: { 
              authorName: $authorSlug
              orderby: { field: DATE, order: DESC }
            }
          ) {
            edges {
              cursor
              node {
                title
                excerpt
                slug
                date
                featuredImage {
                  node {
                    sourceUrl
                    altText
                    caption
                  }
                }
                categories {
                  edges {
                    node {
                      id
                      name
                      slug
                      description
                    }
                  }
                }
              }
            }
            pageInfo {
              hasNextPage
              endCursor
            }
          }
        }
      `,
        {
          variables: {
            authorSlug: slug,
            first: batchSize,
            after: after,
          },
        },
      )

      const batchPosts = postsData?.posts?.edges?.map(({ node }) => node) || []
      allPosts = [...allPosts, ...batchPosts]

      hasNextPage = postsData?.posts?.pageInfo?.hasNextPage || false
      after = postsData?.posts?.pageInfo?.endCursor

      console.log(`Fetched ${batchPosts.length} posts for ${author.name}, total so far: ${allPosts.length}`)

      // Safety break to prevent infinite loops
      if (batchPosts.length === 0) {
        console.log("No more posts found for author, breaking loop")
        break
      }

      // Limit to prevent excessive API calls (adjust as needed)
      if (allPosts.length >= 1000) {
        console.log("Reached 1000 posts limit for author, stopping")
        break
      }
    } catch (error) {
      console.error("Error fetching author posts batch:", error)
      break
    }
  }

  console.log(`Total posts fetched for ${author.name}: ${allPosts.length}`)

  // Return author with all their posts
  return {
    ...author,
    posts: {
      nodes: allPosts,
    },
  }
}

// New function to get all author slugs for static generation
export async function getAllAuthorSlugs() {
  const data = await fetchAPI(`
    query AllAuthorSlugs {
      users(first: 100) {
        edges {
          node {
            slug
          }
        }
      }
    }
  `)

  return (
    data?.users?.edges?.map(({ node }) => ({
      slug: node.slug,
    })) || []
  )
}

// New function to get posts by author with pagination
export async function getPostsByAuthor(authorSlug, page = 1, perPage = 9) {
  const data = await fetchAPI(
    `
    query PostsByAuthor($authorSlug: String!, $first: Int!, $offset: Int!) {
      posts(
        first: $first
        where: { 
          authorName: $authorSlug
          orderby: { field: DATE, order: DESC }
          offsetPagination: { offset: $offset }
        }
      ) {
        edges {
          node {
            title
            excerpt
            slug
            date
            author {
              node {
                name
                description
                avatar {
                  url
                }
              }
            }
            featuredImage {
              node {
                sourceUrl
                altText
                caption
              }
            }
            categories {
              edges {
                node {
                  id
                  name
                  slug
                  description
                }
              }
            }
          }
        }
        pageInfo {
          offsetPagination {
            total
            hasMore
          }
        }
      }
    }
  `,
    {
      variables: {
        authorSlug,
        first: perPage,
        offset: (page - 1) * perPage,
      },
    },
  )

  const posts = data?.posts?.edges?.map(({ node }) => node) || []
  const pageInfo = data?.posts?.pageInfo?.offsetPagination

  return {
    posts,
    total: pageInfo?.total || 0,
    hasMore: pageInfo?.hasMore || false,
  }
}

// Add new function to get site settings including logo
export async function getSiteSettings() {
  const data = await fetchAPI(`
    query SiteSettings {
      generalSettings {
        title
        description
        url 
      }
     customLogo {
        id
        altText
        sourceUrl
        mediaDetails {
          width
          height
        }
      }    
    }
  `)

  console.log("Site settings data:", data)
  return {
    title: data?.generalSettings?.title,
    description: data?.generalSettings?.description,
    // Return null for logo since we can't access it through themeSettings
    // The component already has a fallback for when logo is null
    logo: null,
  }
}

// Demo data fallback function
function getDemoData() {
  return {
    posts: {
      edges: [
        {
          node: {
            slug: "understanding-marine-diesel-engines",
            title: "Understanding Marine Diesel Engines: A Comprehensive Guide",
            excerpt:
              "This guide covers the fundamentals of marine diesel engines, their components, and how they power modern ships.",
            date: "2023-05-15T12:00:00.000Z",
            author: {
              node: {
                name: "Captain James Wilson",
                description: "Chief Marine Engineer with 15 years of experience",
                avatar: {
                  url: "/placeholder.svg?height=80&width=80&text=JW",
                },
              },
            },
            featuredImage: {
              node: {
                sourceUrl: "/placeholder.svg?height=600&width=1200&text=Marine+Diesel+Engines",
                altText: "Marine Diesel Engine Diagram",
                caption: "Modern marine diesel engine cross-section",
              },
            },
            categories: {
              edges: [
                {
                  node: {
                    id: "cat1",
                    name: "Propulsion",
                    slug: "propulsion",
                  },
                },
                {
                  node: {
                    id: "cat2",
                    name: "Technical",
                    slug: "technical",
                  },
                },
              ],
            },
            content: `
              <h2>Introduction</h2>
              <p>Marine diesel engines are the heart of modern shipping, providing reliable and efficient propulsion for vessels of all sizes. Understanding their operation is crucial for marine engineers and maritime professionals.</p>
              
              <h2>Engine Components</h2>
              <p>The main components of a marine diesel engine include:</p>
              <ul>
                <li>Cylinder block and head</li>
                <li>Pistons and connecting rods</li>
                <li>Crankshaft and flywheel</li>
                <li>Fuel injection system</li>
                <li>Cooling and lubrication systems</li>
              </ul>
              
              <h2>Operating Principles</h2>
              <p>Marine diesel engines operate on the four-stroke cycle: intake, compression, power, and exhaust. This cycle repeats continuously to provide power to the propeller shaft.</p>
              
              <h2>Maintenance Considerations</h2>
              <p>Regular maintenance is essential for optimal performance and longevity. Key maintenance tasks include oil changes, filter replacements, and periodic inspections of critical components.</p>
            `,
          },
        },
        {
          node: {
            slug: "troubleshooting-common-engine-problems",
            title: "Troubleshooting Common Ship Engine Problems",
            excerpt:
              "Learn how to identify and fix the most common issues that occur in ship engines to prevent costly downtime.",
            date: "2023-06-22T10:30:00.000Z",
            author: {
              node: {
                name: "Engineer Sarah Chen",
                description: "Senior Marine Engineer",
                avatar: {
                  url: "/placeholder.svg?height=80&width=80&text=SC",
                },
              },
            },
            featuredImage: {
              node: {
                sourceUrl: "/placeholder.svg?height=600&width=1200&text=Engine+Troubleshooting",
                altText: "Engineer troubleshooting a ship engine",
                caption: "Troubleshooting ship engine problems",
              },
            },
            categories: {
              edges: [
                {
                  node: {
                    id: "cat3",
                    name: "Maintenance",
                    slug: "maintenance",
                  },
                },
                {
                  node: {
                    id: "cat4",
                    name: "Troubleshooting",
                    slug: "troubleshooting",
                  },
                },
              ],
            },
            content: `
              <h2>Common Engine Problems</h2>
              <p>Ship engines can experience various issues that require prompt attention to prevent costly downtime and ensure safe operation.</p>
              
              <h2>Diagnostic Procedures</h2>
              <p>Proper diagnostic procedures are essential for identifying the root cause of engine problems.</p>
            `,
          },
        },
        // Add more demo posts as needed...
      ],
    },
    categories: {
      edges: [
        {
          node: {
            id: "cat1",
            name: "Propulsion Systems",
            slug: "propulsion",
            count: 5,
          },
        },
        {
          node: {
            id: "cat2",
            name: "Maintenance",
            slug: "maintenance",
            count: 8,
          },
        },
        {
          node: {
            id: "cat3",
            name: "Innovation",
            slug: "innovation",
            count: 3,
          },
        },
        {
          node: {
            id: "cat4",
            name: "Troubleshooting",
            slug: "troubleshooting",
            count: 6,
          },
        },
      ],
    },
  }
}
