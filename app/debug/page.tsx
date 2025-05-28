import { WordPressConnectionTest } from "@/components/wordpress-connection-test"

export default function DebugPage() {
  return (
    <div className="container mx-auto px-4 py-16 md:px-6">
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-8 text-3xl font-bold">WordPress Connection Debug</h1>

        <div className="space-y-6">
          <WordPressConnectionTest />

          <div className="rounded-lg border p-6">
            <h2 className="mb-4 text-xl font-semibold">Setup Instructions</h2>
            <ol className="space-y-2 text-sm">
              <li>1. Make sure your WordPress site has the WPGraphQL plugin installed and activated</li>
              <li>2. Set your WORDPRESS_API_URL environment variable (e.g., https://yoursite.com/graphql)</li>
              <li>3. Ensure your WordPress site is publicly accessible</li>
              <li>4. Test the connection using the button above</li>
            </ol>
          </div>

          <div className="rounded-lg border p-6">
            <h2 className="mb-4 text-xl font-semibold">Environment Variables</h2>
            <div className="space-y-2 text-sm">
              <p>
                <strong>NEXT_PUBLIC_WORDPRESS_API_URL:</strong>{" "}
                <code className="rounded bg-gray-100 px-2 py-1 dark:bg-gray-800">
                  {process.env.NEXT_PUBLIC_WORDPRESS_API_URL || "Not set"}
                </code>
              </p>
              <p>
                <strong>WORDPRESS_API_URL (server-side):</strong>{" "}
                <code className="rounded bg-gray-100 px-2 py-1 dark:bg-gray-800">
                  {process.env.WORDPRESS_API_URL || "Not set"}
                </code>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
