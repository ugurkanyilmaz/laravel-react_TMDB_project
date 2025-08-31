import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from '@/components/ui/button'

function Clicker({ onClick }) {
  return <Button onClick={onClick}>Click me</Button>
}

test('Button renders and handles click', async () => {
  const user = userEvent.setup()
  const onClick = jest.fn()
  render(<Clicker onClick={onClick} />)

  const btn = screen.getByRole('button', { name: /click me/i })
  expect(btn).toBeInTheDocument()
  await user.click(btn)
  expect(onClick).toHaveBeenCalledTimes(1)
})
