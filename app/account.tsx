import { useState } from "react";
import { db } from "./projects";
export function Account({ email }: { email: string }) {
  const [address, setAddress] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!db) return <p>Guest mode · Projects are saved in this browser only.</p>;
  if (email)
    return (
      <div className="flex items-center gap-4 flex-wrap">
        <p>{email}</p>
        <button
          className="btn secondary"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              const result = await db!.auth.signOut({ scope: "local" });
              if (result.error) throw result.error;
            } catch {
              setError("Sign out failed. Please retry.");
            } finally {
              setBusy(false);
            }
          }}
        >
          Sign out
        </button>
        <span role="alert">{error}</span>
      </div>
    );
  return (
    <details className="panel">
      <summary className="cursor-pointer font-semibold">
        Sign in or create an account
      </summary>
      <p>
        Use your email to access projects across devices. Guest projects stay in
        this browser until you copy them.
      </p>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const value = String(
            new FormData(e.currentTarget).get("value"),
          ).trim();
          setBusy(true);
          setError("");
          try {
            if (address) {
              const result = await db!.auth.verifyOtp({
                email: address,
                token: value,
                type: "email",
              });
              if (result.error || !result.data.session) throw Error();
            } else {
              const result = await db!.auth.signInWithOtp({
                email: value,
                options: {
                  emailRedirectTo: new URL("/dashboard", window.location.origin)
                    .href,
                },
              });
              if (result.error) throw Error();
              setAddress(value);
            }
          } catch {
            setError(
              address
                ? "Check your code or request a new one."
                : "Could not send the email. Check your email address and try again later.",
            );
          } finally {
            setBusy(false);
          }
        }}
      >
        {address && (
          <p role="status" className="mb-4">
            Check {address}. Open the sign-in link in your email. If you
            received a code instead, enter it below.
          </p>
        )}
        <label>
          {address ? "Email code (if provided)" : "Email"}
          <input
            key={address}
            name="value"
            required
            type={address ? "text" : "email"}
            autoComplete={address ? "one-time-code" : "email"}
          />
        </label>
        <button disabled={busy} className="btn">
          {address ? "Verify code" : "Send sign-in email"}
        </button>
        {address && (
          <button
            type="button"
            disabled={busy}
            className="ml-4"
            onClick={() => {
              setAddress("");
              setError("");
            }}
          >
            Start over
          </button>
        )}
        <p role="alert">{error}</p>
      </form>
    </details>
  );
}
