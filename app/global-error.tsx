'use client';

import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html>
      <body>
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 text-center px-4">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Something went wrong!</h2>
          <p className="text-gray-600 mb-6 max-w-md">
            The application encountered a critical error. This might be due to missing configuration or database connectivity issues.
          </p>
          <div className="space-x-4">
            <button
              onClick={() => reset()}
              className="bg-[#004d35] text-white px-6 py-2 rounded-lg hover:bg-[#003826] transition"
            >
              Try again
            </button>
            <a
              href="/"
              className="inline-block border border-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-100 transition"
            >
              Go Home
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
