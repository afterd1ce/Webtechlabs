import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import IdeaCard from '../features/ideas/IdeaCard';

const renderCard = (idea) =>
  render(
    <MemoryRouter>
      <IdeaCard idea={idea} />
    </MemoryRouter>
  );

describe('IdeaCard', () => {
  it('рендерит название, теги, статус и голоса', () => {
    renderCard({
      id: 1,
      title: 'Тёмная тема',
      status: 'new',
      tags: ['ui', 'ux'],
      votes: 12,
    });
    expect(screen.getByText('Тёмная тема')).toBeInTheDocument();
    expect(screen.getByText('#ui')).toBeInTheDocument();
    expect(screen.getByText('#ux')).toBeInTheDocument();
    expect(screen.getByText('new')).toBeInTheDocument();
    expect(screen.getByText(/12/)).toBeInTheDocument();
  });

  it('показывает approved', () => {
    renderCard({ id: 2, title: 'Идея', status: 'approved', tags: [], votes: 0 });
    expect(screen.getByText('approved')).toBeInTheDocument();
  });
});