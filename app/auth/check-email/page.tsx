import Link from "next/link";

export default function CheckEmailPage() {
  return (
    <>
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Check your email
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          We&apos;ve sent you a link. Click it to continue.
        </p>
      </div>

      <p className="text-center text-sm text-zinc-500 dark:text-zinc-400">
        <Link href="/auth/sign-in" className="text-zinc-900 hover:underline dark:text-zinc-50">
          Back to sign in
        </Link>
      </p>
    </>
  );
}
