/**
 * TranslateButton Component
 * Primary action button to trigger translation.
 */
import LoadingSpinner from './LoadingSpinner';

const TranslateButton = ({ onClick, isLoading, disabled }) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled || isLoading}
      className={`flex items-center justify-center gap-2 px-8 py-3 rounded-xl
                  font-semibold text-white text-sm transition-all duration-200
                  ${
                    disabled || isLoading
                      ? 'bg-gray-300 cursor-not-allowed'
                      : 'bg-primary-600 hover:bg-primary-700 active:scale-95 shadow-lg shadow-primary-200'
                  }`}
    >
      {isLoading ? (
        <>
          <LoadingSpinner size="sm" />
          <span>Translating...</span>
        </>
      ) : (
        <>
          {/* Translate icon */}
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129"
            />
          </svg>
          <span>Translate</span>
        </>
      )}
    </button>
  );
};

export default TranslateButton;
