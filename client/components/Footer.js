import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="w-full bg-white/70 backdrop-blur-lg border-t border-gray-200 py-6 mt-8 shadow-inner">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between px-4 gap-4">
        <div className="text-gray-500 text-sm">&copy; {new Date().getFullYear()} Complaint Platform. All rights reserved.</div>
        <div className="flex gap-4 text-sm">
          <Link href="/" legacyBehavior><a className="hover:text-blue-600 transition">Home</a></Link>
          <Link href="/feed" legacyBehavior><a className="hover:text-blue-600 transition">Browse Issues</a></Link>
          <Link href="/complaints/new" legacyBehavior><a className="hover:text-blue-600 transition">Post a Complaint</a></Link>
          <Link href="/admin-dashboard" legacyBehavior><a className="hover:text-blue-600 transition">Dashboard</a></Link>
        </div>
      </div>
    </footer>
  );
} 