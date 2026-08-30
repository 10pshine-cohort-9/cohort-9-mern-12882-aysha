import { useEffect, useState } from 'react';
import { useDebounce } from '../hooks/useDebounce';

export default function SearchBar({ onSearch }) {
  const [value, setValue] = useState('');
  const debouncedValue = useDebounce(value, 300);

  useEffect(() => {
    onSearch(debouncedValue);
  }, [debouncedValue, onSearch]);

  return (
    <input
      type="text"
      placeholder="Search notes..."
      value={value}
      onChange={(e) => setValue(e.target.value)}
      style={{ width: '100%' }}
    />
  );
}
