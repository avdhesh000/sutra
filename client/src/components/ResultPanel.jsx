/**
 * ResultPanel Component
 * Displays the translated text with a copy-to-clipboard button.
 */
const ResultPanel = ({ translatedText, detectedLanguage, onCopy, copied }) => {
  return (
    <div className="flex flex-col gap-2 flex-1">
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
          Translation
        </label>
        <div className="flex items-center gap-2">
          {/* Show detected language if auto-detect was used */}
          {detectedLanguage && (
            <span className="text-xs text-primary-600 bg-primary-50 px-2 py-0.5 rounded-full">
              Detected: {detectedLanguage}
            </span>
          )}
          {/* Copy button */}
          {translatedText && (
            <button
              onClick={onCopy}
              title="Copy translation"
              className="flex items-center gap-1 text-xs text-gray-500 hover:text-primary-600
                         transition-colors px-2 py-1 rounded-lg hover:bg-primary-50"
            >
              {copied ? (
                <>
                  <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-green-500">Copied!</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                    />
                  </svg>
                  <span>Copy</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Translated text display area */}
      <div
        className="w-full h-48 md:h-56 p-4 bg-gray-50 border border-gray-200 rounded-xl
                    text-sm text-gray-800 custom-scrollbar overflow-y-auto"
      >
        {translatedText ? (
          <p className="whitespace-pre-wrap leading-relaxed">{translatedText}</p>
        ) : (
          <p className="text-gray-400 italic">Translation will appear here...</p>
        )}
      </div>
    </div>
  );
};

export default ResultPanel;
