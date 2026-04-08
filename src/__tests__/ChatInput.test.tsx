import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import ChatInput from '../components/chat/ChatInput'

const defaultProps = {
  isSending: false,
  onSend: vi.fn(),
}

describe('ChatInput', () => {
  it('renders textarea and send button', () => {
    render(<ChatInput {...defaultProps} />)
    expect(screen.getByPlaceholderText('메시지를 입력하세요...')).toBeTruthy()
    expect(screen.getByText('전송')).toBeTruthy()
  })

  it('does not render TargetSelector dropdown', () => {
    render(<ChatInput {...defaultProps} />)
    expect(screen.queryByLabelText('전송 대상 선택')).toBeNull()
  })

  it('updates text on input', () => {
    render(<ChatInput {...defaultProps} />)
    const textarea = screen.getByPlaceholderText('메시지를 입력하세요...')
    fireEvent.change(textarea, { target: { value: '테스트 메시지' } })
    expect((textarea as HTMLTextAreaElement).value).toBe('테스트 메시지')
  })

  it('calls onSend when send button clicked', () => {
    const onSend = vi.fn()
    render(<ChatInput {...defaultProps} onSend={onSend} />)
    const textarea = screen.getByPlaceholderText('메시지를 입력하세요...')
    fireEvent.change(textarea, { target: { value: '전송할 메시지' } })
    fireEvent.click(screen.getByText('전송'))
    expect(onSend).toHaveBeenCalledWith('전송할 메시지')
  })

  it('clears textarea after sending', () => {
    render(<ChatInput {...defaultProps} />)
    const textarea = screen.getByPlaceholderText('메시지를 입력하세요...')
    fireEvent.change(textarea, { target: { value: '전송할 메시지' } })
    fireEvent.click(screen.getByText('전송'))
    expect((textarea as HTMLTextAreaElement).value).toBe('')
  })

  it('calls onSend when Enter key pressed', () => {
    const onSend = vi.fn()
    render(<ChatInput {...defaultProps} onSend={onSend} />)
    const textarea = screen.getByPlaceholderText('메시지를 입력하세요...')
    fireEvent.change(textarea, { target: { value: 'Enter 전송' } })
    fireEvent.keyDown(textarea, { key: 'Enter', shiftKey: false })
    expect(onSend).toHaveBeenCalledWith('Enter 전송')
  })

  it('does not send when Shift+Enter is pressed', () => {
    const onSend = vi.fn()
    render(<ChatInput {...defaultProps} onSend={onSend} />)
    const textarea = screen.getByPlaceholderText('메시지를 입력하세요...')
    fireEvent.change(textarea, { target: { value: '줄바꿈' } })
    fireEvent.keyDown(textarea, { key: 'Enter', shiftKey: true })
    expect(onSend).not.toHaveBeenCalled()
  })

  it('does not send when text is empty', () => {
    const onSend = vi.fn()
    render(<ChatInput {...defaultProps} onSend={onSend} />)
    fireEvent.click(screen.getByText('전송'))
    expect(onSend).not.toHaveBeenCalled()
  })

  it('disables textarea and button when isSending=true', () => {
    render(<ChatInput {...defaultProps} isSending={true} />)
    const textarea = screen.getByPlaceholderText('메시지를 입력하세요...')
    const button = screen.getByText('전송')
    expect((textarea as HTMLTextAreaElement).disabled).toBe(true)
    expect((button as HTMLButtonElement).disabled).toBe(true)
  })

  it('does not send when isSending=true and Enter pressed', () => {
    const onSend = vi.fn()
    render(<ChatInput {...defaultProps} isSending={true} onSend={onSend} />)
    const textarea = screen.getByPlaceholderText('메시지를 입력하세요...')
    fireEvent.keyDown(textarea, { key: 'Enter', shiftKey: false })
    expect(onSend).not.toHaveBeenCalled()
  })
})
