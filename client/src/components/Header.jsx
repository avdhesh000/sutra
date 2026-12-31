/**
 * Header Component
 * Displays the app title and tagline at the top of the page.
 */
const Header = () => {
  return (
    <header className="text-center mb-8">
      <div className="flex items-center justify-center gap-3 mb-2">
        {/* Globe/translate icon */}
        <svg
          className="w-10 h-10 text-primary-600"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129"
          />
        </svg>
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
          Language Translator
        </h1>
      </div>
      <p className="text-gray-500 text-sm md:text-base">
        Translate text instantly between 100+ languages
      </p>
    </header>
  );
};

export default Header;
