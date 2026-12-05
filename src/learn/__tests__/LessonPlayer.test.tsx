import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { I18nProvider } from '../../i18n/I18nContext'
import { LEARN_TOPICS, getTopic } from '../content'
import { LessonPlayer } from '../LessonPlayer'
import { refreshLessonProgress } from '../progress'
import { LessonList } from '../LessonList'
import { sceneFor } from '../scenes'

const topic = getTopic('ncd-basics')!

const renderPlayer = () =>
  render(
    <MemoryRouter>
      <I18nProvider>
        <LessonPlayer topic={topic} basePath="/library" />
      </I18nProvider>
    </MemoryRouter>,
  )

describe('LessonPlayer', () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem('linda-afya:lang', 'en')
    refreshLessonProgress()
  })

  it('shows one step at a time with Back disabled at the start', () => {
    renderPlayer()
    expect(screen.getByText(`Step 1 of ${topic.sections.length}`)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /back/i })).toBeDisabled()
  })

  it('steps through to the end and marks the lesson done', async () => {
    renderPlayer()
    for (let i = 1; i < topic.sections.length; i++) {
      await userEvent.click(screen.getByRole('button', { name: /next/i }))
      expect(screen.getByText(`Step ${i + 1} of ${topic.sections.length}`)).toBeInTheDocument()
    }
    await userEvent.click(screen.getByRole('button', { name: /finish/i }))
    expect(screen.getByRole('heading', { name: 'Well done!' })).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem('linda-afya:lessons-done') ?? '[]')).toContain('ncd-basics')
  })

  it('shows a tick on finished lessons in the list', () => {
    localStorage.setItem('linda-afya:lessons-done', JSON.stringify(['ncd-basics']))
    refreshLessonProgress()
    render(
      <MemoryRouter>
        <I18nProvider>
          <LessonList basePath="/library" />
        </I18nProvider>
      </MemoryRouter>,
    )
    expect(screen.getAllByText('Done')).toHaveLength(1)
  })

  it('works in Kiswahili', () => {
    localStorage.setItem('linda-afya:lang', 'sw')
    renderPlayer()
    expect(screen.getByText(`Hatua 1 kati ya ${topic.sections.length}`)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /endelea/i })).toBeInTheDocument()
  })

  it('has an illustration for every step of every topic', () => {
    for (const t of LEARN_TOPICS) t.sections.forEach((_, i) => expect(sceneFor(t.id, i)).toBeTruthy())
  })
})
