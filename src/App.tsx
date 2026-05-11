import { Calculator } from './components/Calculator';

export default function App() {
  return (
    <div className="min-h-full">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
        <header className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            X Monetization Calculator
          </h1>
          <p className="mt-2 text-base text-ink/80">
            See how a tweet would earn under a quality-based system.
          </p>
        </header>

        <Calculator />

        <footer className="mt-16 border-t border-ink/15 pt-6 text-sm text-ink/70">
          <a
            href="https://jdegrafthinson.com/blog/how-twitter-could-fix-creator-monetization"
            className="underline underline-offset-4 transition-colors duration-150 ease-out hover:text-ink"
          >
            Read the thinking behind this calculator
          </a>
        </footer>
      </div>
    </div>
  );
}
