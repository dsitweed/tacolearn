import type { FlashcardView } from '@tacolearn/contracts';
import { fireEvent, render, screen } from '@testing-library/react';

import { FlashcardPlayer } from '../components/FlashcardPlayer';

const card: FlashcardView = {
  contentType: 'VOCABULARY',
  contentId: 'v1',
  front: '相応',
  reading: 'そうおう',
  back: 'tương xứng',
  examples: ['能力に相応した報酬'],
  known: false,
};

function renderPlayer(
  overrides: Partial<React.ComponentProps<typeof FlashcardPlayer>> = {},
) {
  const props: React.ComponentProps<typeof FlashcardPlayer> = {
    card,
    revealed: false,
    onReveal: jest.fn(),
    onReview: jest.fn(),
    position: 1,
    total: 20,
    ...overrides,
  };
  render(<FlashcardPlayer {...props} />);
  return props;
}

describe('FlashcardPlayer', () => {
  it('hides the answer until the card is revealed', () => {
    const props = renderPlayer();

    expect(screen.getByText('相応')).toBeInTheDocument();
    expect(screen.getByText('そうおう')).toBeInTheDocument();
    expect(screen.queryByText('tương xứng')).not.toBeInTheDocument();
    expect(screen.getByText('Thẻ 1 / 20')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Xem đáp án/ }));
    expect(props.onReveal).toHaveBeenCalledTimes(1);
  });

  it('reports remembered and forgotten cards once revealed', () => {
    const props = renderPlayer({ revealed: true });

    expect(screen.getByText('tương xứng')).toBeInTheDocument();
    expect(screen.getByText('能力に相応した報酬')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Đã nhớ/ }));
    expect(props.onReview).toHaveBeenCalledWith(true);

    fireEvent.click(screen.getByRole('button', { name: /Chưa nhớ/ }));
    expect(props.onReview).toHaveBeenCalledWith(false);
  });

  it('disables review actions while a review is pending', () => {
    renderPlayer({ revealed: true, pending: true });

    expect(screen.getByRole('button', { name: /Đã nhớ/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Chưa nhớ/ })).toBeDisabled();
  });
});
