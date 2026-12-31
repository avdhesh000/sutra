/**
 * CharacterCounter Component
 * Shows current character count vs maximum allowed.
 */
const CharacterCounter = ({ current, max }) => {
  // Change color when approaching limit
  const getColor = () => {
    const ratio = current / max;
    if (ratio >= 0.9) return 'text-red-500';
    if (ratio >= 0.7) return 'text-yellow-500';
    return 'text-gray-400';
  };

  return (
    <span className={`text-xs font-medium ${getColor()}`}>
      {current.toLocaleString()} / {max.toLocaleString()}
    </span>
  );
};

export default CharacterCounter;
