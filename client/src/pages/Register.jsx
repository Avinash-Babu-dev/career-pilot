import { useMutation } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../api/queries";
import { Button } from "../components/Button";
import { ErrorBanner } from "../components/ErrorBanner";
import { Field, inputClass } from "../components/Field";
import { useAuthStore } from "../store/authStore";

export function Register() {
  const navigate = useNavigate();
  const setSession = useAuthStore((state) => state.setSession);
  const mutation = useMutation({
    mutationFn: authApi.register,
    onSuccess: (data) => {
      setSession(data);
      navigate("/profile");
    }
  });

  function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    mutation.mutate({ name: form.get("name"), email: form.get("email"), password: form.get("password") });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-paper p-4">
      <form onSubmit={submit} className="w-full max-w-md rounded-lg border border-ink/10 bg-white p-6 shadow-soft">
        <h1 className="text-3xl font-black">Create your cockpit</h1>
        <p className="mt-2 text-sm text-ink/60">Upload a resume after signup to restart the pipeline from your real profile.</p>
        <div className="mt-6 space-y-4">
          <ErrorBanner error={mutation.error?.response?.data?.message} />
          <Field label="Name"><input className={inputClass} name="name" /></Field>
          <Field label="Email"><input className={inputClass} name="email" type="email" /></Field>
          <Field label="Password"><input className={inputClass} name="password" type="password" /></Field>
          <Button className="w-full" loading={mutation.isPending}>Register</Button>
          <p className="text-center text-sm text-ink/60">Already have an account? <Link className="font-black text-moss" to="/login">Log in</Link></p>
        </div>
      </form>
    </main>
  );
}
