import { NextResponse } from "next/server"

const API_URL = process.env.WORDPRESS_API_URL

export async function POST() {
  if (!API_URL) {
    return NextResponse.json({
      success: false,
      error: "WORDPRESS_API_URL environment variable is not set",
    })
  }

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query: `
          query TestConnection {
            posts(first: 1) {
              edges {
                node {
                  id
                  title
                }
              }
            }
            generalSettings {
              title
              description
            }
          }
        `,
      }),
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }

    const data = await response.json()

    if (data.errors) {
      return NextResponse.json({
        success: false,
        error: `GraphQL Error: ${data.errors[0]?.message || "Unknown error"}`,
      })
    }

    // Count total posts
    const countResponse = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query: `
          query CountPosts {
            posts {
              edges {
                node {
                  id
                }
              }
            }
          }
        `,
      }),
    })

    const countData = await countResponse.json()
    const postCount = countData?.data?.posts?.edges?.length || 0

    return NextResponse.json({
      success: true,
      postCount,
      siteTitle: data.data?.generalSettings?.title || "Unknown",
      siteDescription: data.data?.generalSettings?.description || "No description",
    })
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    })
  }
}
