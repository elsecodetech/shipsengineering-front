import { type NextRequest, NextResponse } from "next/server"

const API_URL = process.env.WORDPRESS_API_URL || process.env.NEXT_PUBLIC_WORDPRESS_API_URL

async function fetchWordPressAPI(query: string, variables = {}) {
  if (!API_URL) {
    throw new Error("WordPress API URL not configured")
  }

  console.log("Fetching from WordPress API:", API_URL)
  console.log("Query:", query)
  console.log("Variables:", variables)

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query,
      variables,
    }),
  })

  if (!response.ok) {
    console.error(`HTTP error! status: ${response.status}`)
    const errorText = await response.text()
    console.error("Error response:", errorText)
    throw new Error(`HTTP error! status: ${response.status}`)
  }

  const result = await response.json()
  console.log("GraphQL response:", JSON.stringify(result, null, 2))

  if (result.errors) {
    console.error("GraphQL errors:", result.errors)
    throw new Error(`GraphQL error: ${result.errors[0]?.message}`)
  }

  return result.data
}

// GET - Fetch comments for a post
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const postSlug = searchParams.get("postSlug")

    if (!postSlug) {
      return NextResponse.json({ error: "Post slug is required" }, { status: 400 })
    }

    console.log("Fetching comments for post:", postSlug)

    const query = `
      query GetComments($postSlug: ID!) {
        post(id: $postSlug, idType: SLUG) {
          id
          databaseId
          title
          commentStatus
          commentCount
          comments(first: 100, where: { 
            contentStatus: APPROVED,
            orderby: DATE_GMT, 
            order: ASC 
          }) {
            edges {
              node {
                id
                databaseId
                content
                date
                dateGmt
                status
                approved
                author {
                  node {
                    name
                    email
                    avatar {
                      url
                    }
                  }
                }
                parent {
                  node {
                    databaseId
                  }
                }
              }
            }
          }
        }
      }
    `

    const data = await fetchWordPressAPI(query, { postSlug })

    if (!data.post) {
      console.error("Post not found:", postSlug)
      return NextResponse.json({ error: "Post not found" }, { status: 404 })
    }

    console.log("Post found:", data.post.title)
    console.log("Comment status:", data.post.commentStatus)
    console.log("Comment count:", data.post.commentCount)
    console.log("Raw comments:", data.post.comments.edges.length)

    // Transform the data to match our comment structure
    const comments = data.post.comments.edges
      .filter(({ node }: any) => node.approved || node.status === "APPROVED" || node.status === "approve")
      .map(({ node }: any) => ({
        id: node.databaseId.toString(),
        content: node.content,
        date: node.date || node.dateGmt,
        status: node.status,
        approved: node.approved,
        author: {
          name: node.author.node.name || "Anonymous",
          email: node.author.node.email || "",
          avatar: node.author.node.avatar?.url,
        },
        parentId: node.parent?.node?.databaseId?.toString() || null,
      }))

    console.log("Filtered approved comments:", comments.length)

    // Organize comments into threads
    const commentMap = new Map()
    const rootComments: any[] = []

    // First pass: create all comments
    comments.forEach((comment: any) => {
      commentMap.set(comment.id, { ...comment, replies: [] })
    })

    // Second pass: organize into threads
    comments.forEach((comment: any) => {
      if (comment.parentId && commentMap.has(comment.parentId)) {
        commentMap.get(comment.parentId).replies.push(commentMap.get(comment.id))
      } else {
        rootComments.push(commentMap.get(comment.id))
      }
    })

    console.log("Final threaded comments:", rootComments.length)

    return NextResponse.json({
      success: true,
      comments: rootComments,
      postId: data.post.databaseId,
      commentStatus: data.post.commentStatus,
      totalComments: data.post.commentCount,
      debug: {
        rawCommentCount: data.post.comments.edges.length,
        approvedCommentCount: comments.length,
        threadedCommentCount: rootComments.length,
      },
    })
  } catch (error) {
    console.error("Error fetching comments:", error)
    return NextResponse.json(
      {
        error: "Failed to fetch comments",
        details: error instanceof Error ? error.message : "Unknown error",
        debug: {
          apiUrl: API_URL,
          hasApiUrl: !!API_URL,
        },
      },
      { status: 500 },
    )
  }
}

// POST - Submit a new comment
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { postSlug, author, email, content, parentId } = body

    console.log("Submitting comment:", { postSlug, author, email, parentId })

    if (!postSlug || !author || !email || !content) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // First, get the post ID
    const postQuery = `
      query GetPostId($postSlug: ID!) {
        post(id: $postSlug, idType: SLUG) {
          databaseId
          commentStatus
        }
      }
    `

    const postData = await fetchWordPressAPI(postQuery, { postSlug })

    if (!postData.post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 })
    }

    if (postData.post.commentStatus !== "open") {
      return NextResponse.json({ error: "Comments are not allowed on this post" }, { status: 403 })
    }

    // Submit the comment
    const commentMutation = `
      mutation CreateComment($input: CreateCommentInput!) {
        createComment(input: $input) {
          comment {
            id
            databaseId
            content
            date
            dateGmt
            status
            approved
            author {
              node {
                name
                email
                avatar {
                  url
                }
              }
            }
            parent {
              node {
                databaseId
              }
            }
          }
        }
      }
    `

    const commentInput = {
      commentOn: postData.post.databaseId,
      content,
      author,
      authorEmail: email,
      ...(parentId && { parent: Number.parseInt(parentId) }),
    }

    console.log("Comment input:", commentInput)

    const commentData = await fetchWordPressAPI(commentMutation, {
      input: commentInput,
    })

    const newComment = commentData?.createComment?.comment

    // If the comment is not immediately available (pending moderation), return a minimal object
    if (!newComment) {
      console.warn("No comment returned from GraphQL (likely pending moderation):", JSON.stringify(commentData, null, 2))
      return NextResponse.json({
        success: true,
        comment: {
          id: null,
          content,
          date: new Date().toISOString(),
          status: "HOLD",
          approved: false,
          author: {
            name: author,
            email: email,
            avatar: "",
          },
          parentId: parentId || null,
          replies: [],
        },
        message: "Your comment has been submitted and is awaiting moderation.",
      })
    }

    return NextResponse.json({
      success: true,
      comment: {
        id: newComment.databaseId?.toString() || newComment.id || "",
        content: newComment.content,
        date: newComment.date || newComment.dateGmt,
        status: newComment.status,
        approved: newComment.approved,
        author: {
          name: newComment.author?.node?.name || "",
          email: newComment.author?.node?.email || "",
          avatar: newComment.author?.node?.avatar?.url || "",
        },
        parentId: newComment.parent?.node?.databaseId?.toString() || null,
        replies: [],
      },
    })
  } catch (error) {
    console.error("Error creating comment:", error)
    return NextResponse.json(
      {
        error: "Failed to create comment",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
