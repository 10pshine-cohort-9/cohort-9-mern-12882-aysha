import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import SearchBar from '../src/components/SearchBar';

describe('SearchBar', () => {
  it('calls onSearch with the debounced value after typing', async () => {
    const onSearch = jest.fn();
    render(<SearchBar onSearch={onSearch} />);

    const input = screen.getByPlaceholderText('Search notes...');
    fireEvent.change(input, { target: { value: 'meeting notes' } });

    await waitFor(() => {
      expect(onSearch).toHaveBeenCalledWith('meeting notes');
    });
  });

  it('calls onSearch with an empty string initially', () => {
    const onSearch = jest.fn();
    render(<SearchBar onSearch={onSearch} />);
    expect(onSearch).toHaveBeenCalledWith('');
  });
});
