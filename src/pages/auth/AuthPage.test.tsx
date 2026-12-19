import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import AuthPage from "./AuthPage";

const mockLogin = jest.fn();
const mockSignup = jest.fn();
const mockSendReset = jest.fn();

jest.mock("../../firebase/config", () => ({ auth: {} }));
jest.mock("firebase/auth", () => ({
  sendPasswordResetEmail: (...args: unknown[]) => mockSendReset(...args),
}));
jest.mock("../../hooks/useLogin", () => ({ useLogin: () => ({ login: mockLogin }) }));
jest.mock("../../hooks/useSignup", () => ({ useSignup: () => ({ signup: mockSignup }) }));

function enterEmail() {
  fireEvent.change(screen.getByLabelText("Email address"), {
    target: { value: "student@vt.edu" },
  });
}

test("can show and hide the password and submit the login form", () => {
  render(
    <MemoryRouter>
      <AuthPage />
    </MemoryRouter>,
  );
  enterEmail();
  const password = screen.getByLabelText("Password") as HTMLInputElement;
  fireEvent.change(password, { target: { value: "sample" } });
  expect(password.type).toBe("password");
  fireEvent.click(screen.getByRole("button", { name: "Show password" }));
  expect(password.type).toBe("text");
  fireEvent.click(screen.getByRole("button", { name: "Hide password" }));
  expect(password.type).toBe("password");
  expect(mockLogin).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
  expect(mockLogin).toHaveBeenCalledWith("student@vt.edu", "sample");
});

test("requests a reset only after explicit submission and preserves the email on return", async () => {
  render(
    <MemoryRouter>
      <AuthPage />
    </MemoryRouter>,
  );
  enterEmail();
  fireEvent.click(screen.getByRole("button", { name: "Forgot password?" }));
  expect(screen.queryByLabelText("Password")).toBeNull();
  expect(mockSendReset).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Send reset link" }));
  expect(await screen.findByRole("status")).toBeTruthy();
  expect(mockSendReset).toHaveBeenCalledWith({}, "student@vt.edu");
  fireEvent.click(screen.getByRole("button", { name: "Back to sign in" }));
  expect(screen.getByDisplayValue("student@vt.edu")).toBeTruthy();
  expect(screen.getByLabelText("Password")).toBeTruthy();
});

test("uses the signup action on the account creation screen", () => {
  render(
    <MemoryRouter>
      <AuthPage signingUp />
    </MemoryRouter>,
  );
  enterEmail();
  fireEvent.change(screen.getByLabelText("Password"), { target: { value: "sample" } });
  fireEvent.click(screen.getByRole("button", { name: "Create account" }));
  expect(mockSignup).toHaveBeenCalledWith("student@vt.edu", "sample");
});
