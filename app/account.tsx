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
        Use an email code to access projects across devices. Guest projects stay
        in this browser until you copy them.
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
              const result = await db!.auth.signInWithOtp({ email: value });
              if (result.error) throw Error();
              setAddress(value);
            }
          } catch {
            setError(
              address
                ? "Check your code or request a new one."
                : "Could not send a code. Check your email address and try again later.",
            );
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          {address ? "Enter the code sent to " + address : "Email"}
          <input
            key={address}
            name="value"
            required
            type={address ? "text" : "email"}
            autoComplete={address ? "one-time-code" : "email"}
          />
        </label>
        <button disabled={busy} className="btn">
          {address ? "Verify code" : "Send code"}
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
