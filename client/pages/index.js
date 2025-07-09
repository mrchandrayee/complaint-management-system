import Head from 'next/head';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-white to-cyan-100 flex flex-col items-center justify-center px-4">
      <Head>
        <title>Complaint Posting & Resolution Platform</title>
        <meta name="description" content="A modern platform for posting and resolving complaints in your community." />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <main className="w-full max-w-2xl bg-white/70 backdrop-blur-lg rounded-2xl shadow-2xl p-8 flex flex-col items-center">
        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4 text-center">
          Complaint Posting & Resolution Platform
        </h1>
        <p className="text-lg text-gray-700 mb-6 text-center">
          Empower your community to raise, track, and resolve local issues. Post complaints, browse and adopt problems, and collaborate for a better neighborhood—all in a modern, mobile-first experience.
        </p>
        <ul className="mb-8 text-gray-700 text-base list-disc list-inside text-left w-full max-w-lg">
          <li>Post complaints with text, photos, audio/video, and location</li>
          <li>Swipe through issues like Reels or Tinder</li>
          <li>Adopt and update on problems as a Solver</li>
          <li>Review & rate solutions</li>
          <li>Admin dashboard for easy management</li>
        </ul>
        <div className="flex flex-col md:flex-row gap-4 w-full justify-center">
          <Link href="/auth/register" legacyBehavior>
            <a className="px-6 py-3 rounded-lg bg-blue-600 text-white font-semibold shadow hover:bg-blue-700 transition text-center">Get Started</a>
          </Link>
          <Link href="/complaints/new" legacyBehavior>
            <a className="px-6 py-3 rounded-lg bg-green-600 text-white font-semibold shadow hover:bg-green-700 transition text-center">Post a Complaint</a>
          </Link>
          <Link href="/feed" legacyBehavior>
            <a className="px-6 py-3 rounded-lg bg-cyan-600 text-white font-semibold shadow hover:bg-cyan-700 transition text-center">Browse Issues</a>
          </Link>
        </div>
      </main>
      <footer className="mt-8 text-gray-400 text-sm text-center">
        &copy; {new Date().getFullYear()} Complaint Platform. All rights reserved.
      </footer>
    </div>
  );
}

