import type { ContentBookSummary } from '@tacolearn/contracts';
import { render, screen } from '@testing-library/react';

import { BookCard } from '../components/BookCard';

const book: ContentBookSummary = {
  id: 'mjl-vb-1',
  title: '徹底トレーニング N1',
  kind: 'VOCABULARY',
  jlptLevel: 'N1',
  description: 'Từ vựng N1 theo bài',
  lessonCount: 92,
  vocabularyCount: 10529,
  grammarPointCount: 0,
  questionCount: 0,
};

describe('BookCard', () => {
  it('renders book identity, counts, and the content-specific action', () => {
    render(<BookCard book={book} />);

    expect(screen.getByText(book.title)).toBeInTheDocument();
    expect(screen.getByText('Từ vựng')).toBeInTheDocument();
    expect(screen.getByText('N1')).toBeInTheDocument();
    expect(screen.getByText('92')).toBeInTheDocument();
    expect(screen.getByText('10529')).toBeInTheDocument();
    expect(screen.getByText('Học từ vựng')).toBeInTheDocument();
  });

  it('offers practice and question count for a question book', () => {
    render(
      <BookCard
        book={{
          ...book,
          id: 'mjl-qb-1',
          kind: 'PRACTICE',
          vocabularyCount: 0,
          questionCount: 500,
        }}
      />,
    );

    expect(screen.getByText('Luyện tập')).toBeInTheDocument();
    expect(screen.getByText('500')).toBeInTheDocument();
    expect(screen.getByText('Học & luyện')).toBeInTheDocument();
  });
});
