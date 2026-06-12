import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type React from 'react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { LoginPage } from '@/pages/auth/LoginPage'
import { DashboardPage } from '@/pages/teacher/DashboardPage'
import { GradingEditorPage } from '@/pages/teacher/GradingEditorPage'

function renderWithRouter(ui: React.ReactElement) {
  return render(<MemoryRouter>{ui}</MemoryRouter>)
}

describe('GradeMind mock pages', () => {
  it('renders LoginPage', () => {
    renderWithRouter(<LoginPage />)

    expect(screen.getByRole('heading', { name: /Đăng nhập GradeMind/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Đăng nhập$/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Đăng nhập bằng Google/i })).toBeInTheDocument()
  })

  it('renders DashboardPage', () => {
    renderWithRouter(<DashboardPage />)

    expect(screen.getByText(/Chào buổi sáng/i)).toBeInTheDocument()
    expect(screen.getByText('Tổng số lớp')).toBeInTheDocument()
    expect(screen.getByText('Lỗi sai phổ biến')).toBeInTheDocument()
  })

  it('renders GradingEditorPage', () => {
    renderWithRouter(<GradingEditorPage />)

    expect(screen.getByText('Tổng điểm tạm tính')).toBeInTheDocument()
    expect(screen.getByText('Ảnh bài làm')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Lưu điểm cuối cùng/i })).toBeInTheDocument()
  })

  it('shows annotation tooltip when clicking an annotation', async () => {
    const user = userEvent.setup()
    renderWithRouter(<GradingEditorPage />)

    await user.click(screen.getByRole('button', { name: /Thiếu điều kiện xác định/i }))

    expect(screen.getAllByText('Thiếu điều kiện xác định')[0]).toBeInTheDocument()
    expect(screen.getByText(/Chưa thấy điều kiện x khác 2/i)).toBeInTheDocument()
  })

  it('opens reject modal', async () => {
    const user = userEvent.setup()
    renderWithRouter(<GradingEditorPage />)

    await user.click(screen.getByRole('button', { name: /Đánh dấu cần chấm lại/i }))

    expect(screen.getByRole('heading', { name: /Đánh dấu bài này cần chấm lại/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/OCR sai nhiều/i)).toBeInTheDocument()
  })
})
