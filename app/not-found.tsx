import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <h2 className="text-4xl font-bold text-gray-800 mb-4">404</h2>
      <p className="text-xl text-gray-600 mb-8">Page Not Found</p>
      <Link
        href="/"
        className="bg-[#004d35] text-white px-6 py-2 rounded-lg hover:bg-[#003826] transition"
      >
        Return Home
      </Link>
    </div>
  );
}
