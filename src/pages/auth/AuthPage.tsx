import { useState } from "react";
import { Link } from "react-router-dom";
import { sendPasswordResetEmail } from "firebase/auth";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Info, LockKeyhole, Mail, MapPin } from "lucide-react";
import { auth } from "../../firebase/config";
import { useLogin } from "../../hooks/useLogin";
import { useSignup } from "../../hooks/useSignup";
import Brand from "../../components/Brand";
import campus from "../../assets/burruss-hall.jpg";
import styles from "./AuthPage.module.css";

function Campus() {
  return (
    <figure className={styles.campus}>
      <img src={campus} alt="Burruss Hall seen from the Virginia Tech Drillfield" />
      <figcaption>
        <div className={styles.headline}>
          Your semester,
          <br />
          <em>your way.</em>
        </div>
        <div className={styles.location}>
          <MapPin size={16} aria-hidden="true" />
          Burruss Hall, Blacksburg, VA
          <details>
            <summary aria-label="Photo credit">
              <Info size={16} aria-hidden="true" />
            </summary>
            <p>
              <a
                href="https://commons.wikimedia.org/wiki/File:Burruss_Hall_Virginia_Tech.jpg"
                target="_blank"
                rel="noreferrer"
              >
                Burruss Hall Virginia Tech
              </a>{" "}
              by EpicV27. Resized and displayed with a tinted overlay under{" "}
              <a
                href="https://creativecommons.org/licenses/by-sa/4.0/"
                target="_blank"
                rel="noreferrer"
              >
                CC BY-SA 4.0
              </a>
              .
            </p>
          </details>
        </div>
      </figcaption>
    </figure>
  );
}

function friendlyError(message: string, signingUp: boolean) {
  if (message.includes("network-request-failed")) return "Check your connection and try again.";
  if (message.includes("too-many-requests")) return "Too many attempts. Please try again later.";
  if (message.includes("email-already-in-use"))
    return "This email is already registered. Try signing in.";
  if (message.includes("weak-password")) return "Please choose a stronger password.";
  if (message.includes("invalid-email")) return "Enter a valid email address.";
  if (/invalid-credential|wrong-password|user-not-found/.test(message)) {
    return "That email or password didn’t match. Please try again.";
  }
  return signingUp
    ? "Couldn’t create your account. Please try again."
    : "Couldn’t sign in. Please try again.";
}

export default function AuthPage({ signingUp = false }: { signingUp?: boolean }) {
  const login = useLogin();
  const signup = useSignup();
  const { isPending, error } = signingUp ? signup : login;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [reset, setReset] = useState<"idle" | "ready" | "pending" | "sent" | "error">("idle");
  const resetting = reset !== "idle";
  const pending = isPending || reset === "pending";

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    if (resetting) {
      setReset("pending");
      try {
        await sendPasswordResetEmail(auth, email.trim());
        setReset("sent");
      } catch {
        setReset("error");
      }
    } else if (signingUp) {
      signup.signup(email.trim(), password);
    } else {
      login.login(email.trim(), password);
    }
  }

  const heading = resetting ? "Reset password" : signingUp ? "Create your account" : "Welcome back";
  const description = resetting
    ? "Enter your email to receive a password reset link."
    : signingUp
      ? "Start planning your Virginia Tech schedule."
      : "Sign in to plan your Virginia Tech schedule.";
  const action = resetting ? "Send reset link" : signingUp ? "Create account" : "Sign in";

  return (
    <main className={styles.page}>
      <Campus />
      <section className={styles.content}>
        <div className={styles.inner}>
          <Brand />
          <h1>{heading}</h1>
          <p className={styles.intro}>{description}</p>
          {reset === "sent" ? (
            <p className="notice" role="status">
              If there’s an account for {email}, check your inbox for a reset link.
            </p>
          ) : (
            <form onSubmit={submit}>
              <div>
                <label htmlFor="email">Email address</label>
                <div className={styles.field}>
                  <Mail aria-hidden="true" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="you@vt.edu"
                    value={email}
                    disabled={pending}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </div>
              </div>
              {!resetting && (
                <div>
                  <div className={styles.passwordLabel}>
                    <label htmlFor="password">Password</label>
                    {!signingUp && (
                      <button
                        type="button"
                        className="link-button"
                        disabled={pending}
                        onClick={() => setReset("ready")}
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className={styles.field}>
                    <LockKeyhole aria-hidden="true" />
                    <input
                      id="password"
                      name="password"
                      type={visible ? "text" : "password"}
                      autoComplete={signingUp ? "new-password" : "current-password"}
                      required
                      minLength={signingUp ? 6 : undefined}
                      value={password}
                      disabled={pending}
                      placeholder={signingUp ? "At least 6 characters" : "Enter your password"}
                      onChange={(event) => setPassword(event.target.value)}
                    />
                    <button
                      type="button"
                      className="icon-button"
                      aria-label={visible ? "Hide password" : "Show password"}
                      onClick={() => setVisible(!visible)}
                    >
                      {visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                    </button>
                  </div>
                </div>
              )}
              {reset === "error" && (
                <p className="error" role="alert">
                  Couldn’t send the link. Check your email address and try again.
                </p>
              )}
              {!resetting && error && (
                <p className="error" role="alert">
                  {friendlyError(error, signingUp)}
                </p>
              )}
              <button className={`primary ${styles.submit}`} disabled={pending}>
                {pending ? "Please wait…" : action}
                <ArrowRight aria-hidden="true" />
              </button>
            </form>
          )}
          <div className={styles.switch}>
            {resetting ? (
              <button
                type="button"
                className="link-button"
                disabled={pending}
                onClick={() => setReset("idle")}
              >
                <ArrowLeft aria-hidden="true" /> Back to sign in
              </button>
            ) : signingUp ? (
              <>
                Already have an account? <Link to="/login">Sign in</Link>
              </>
            ) : (
              <>
                Don’t have an account? <Link to="/signup">Sign up</Link>
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
