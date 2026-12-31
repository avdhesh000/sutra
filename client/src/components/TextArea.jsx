/**
 * TextArea Component
 * Multi-line text input with character counter.
 */
import CharacterCounter from './CharacterCounter';

const TextArea = ({
  label,
  value,
  onChange,
  placeholder,
  maxLength = 5000,
  readOnly = false,
  showCounter = true,
}) => {
  return (
    <div className="flex flex-col gap-2 flex-1">
      {label && (
        <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
          {label}
        </label>
      )}
      <div className="relative flex-1">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          maxLength={maxLength}
          readOnly={readOnly}
          className={`w-full h-48 md:h-56 p-4 border rounded-xl text-sm text-gray-800
                      custom-scrollbar resize-none transition-all
                      ${
                        readOnly
                          ? 'bg-gray-50 border-gray-200 cursor-default'
                          : 'bg-white border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent'
                      }`}
        />
        {/* Character counter in bottom-right corner */}
        {showCounter && !readOnly && (
          <div className="absolute bottom-3 right-3">
            <CharacterCounter current={value.length} max={maxLength} />
          </div>
        )}
      </div>
    </div>
  );
};

export default TextArea;
