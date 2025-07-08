import Head from 'next/head';
import { useRouter } from 'next/router';
import { useEffect } from 'react';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to the complaints page as the main entry point
    router.replace('/complaints');
  }, [router]);

  return (
    <div>
      <Head>
        <title>Complaint Platform</title>
        <meta name="description" content="A platform for posting and resolving complaints" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <main>
        <h1 className="text-center text-2xl font-bold mt-10">
          Welcome to the Complaint Platform
        </h1>
        <p className="text-center mt-4 text-gray-600">
          Redirecting to the main page...
        </p>
      </main>
    </div>
  );
}

