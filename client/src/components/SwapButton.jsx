/**
 * SwapButton Component
 * Swaps source and target languages with one click.
 */
const SwapButton = ({ onClick, disabled }) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title="Swap languages"
      className={`p-2 rounded-full border transition-all duration-200
                  ${
                    disabled
                      ? 'border-gray-200 text-gray-300 cursor-not-allowed'
                      : 'border-gray-300 text-gray-500 hover:border-primary-400 hover:text-primary-600 hover:bg-primary-50 active:scale-90'
                  }`}
    >
      {/* Swap/arrows icon */}
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M8 7h12M8 7l4-4M8 7l4 4M16 17H4M16 17l-4 4M16 17l-4-4"
        />
      </svg>
    </button>
  );
};

export default SwapButton;
