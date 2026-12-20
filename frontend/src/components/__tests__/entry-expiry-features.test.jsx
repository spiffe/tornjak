import { render, screen, fireEvent } from "@testing-library/react"
import { EntryExpiryFeatures } from "../entry-expiry-features"

const makeProps = (overrides = {}) => ({
  entryExpiryUpdateFunc: jest.fn(),
  ...overrides,
})

const selectExpiryOption = (option) => {
  fireEvent.click(screen.getByText("None"))
  fireEvent.click(screen.getByText(option))
}

describe("EntryExpiryFeatures", () => {
  it("updates the expiry time when seconds are entered", () => {
    const entryExpiryUpdateFunc = jest.fn()
    render(<EntryExpiryFeatures {...makeProps({ entryExpiryUpdateFunc })} />)

    selectExpiryOption("Seconds Since Epoch")
    const input = screen.getByLabelText(/Enter expiry time/)
    fireEvent.change(input, { target: { value: "1700000000" } })

    expect(entryExpiryUpdateFunc).toHaveBeenLastCalledWith(1700000000)
  })

  it("does not show a warning for a valid expiry time", () => {
    render(<EntryExpiryFeatures {...makeProps()} />)

    selectExpiryOption("Seconds Since Epoch")
    const input = screen.getByLabelText(/Enter expiry time/)
    fireEvent.change(input, { target: { value: "1700000000" } })

    expect(screen.queryByText("Warning")).not.toBeInTheDocument()
  })
})
