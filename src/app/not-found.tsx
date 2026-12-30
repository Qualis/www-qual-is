import { Metadata } from "next";
import Link from "next/link";
import { FILLED_BUTTON, OUTLINED_BUTTON } from "./_components/button-styles";

export const metadata: Metadata = {
  title: "404 - Page Not Found",
};

export default function NotFound() {
  return (
    <main>
      <section className="pt-20 pb-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-6xl md:text-8xl font-bold text-primary dark:text-primary-dark mb-4">
            404
          </h1>
          <p className="text-2xl text-accent-3 dark:text-accent-1 mb-8">
            This page could not be found.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/" className={`${FILLED_BUTTON} px-6 py-3`}>
              Go Home
            </Link>
            <Link href="/blog" className={`${OUTLINED_BUTTON} px-6 py-3`}>
              Read the Blog
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
