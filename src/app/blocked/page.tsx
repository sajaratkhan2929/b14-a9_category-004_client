export default function BlockedPage() {
  return (
    <div className="mx-auto max-w-md p-8 text-center">
      <h1 className="text-2xl font-semibold">Account blocked</h1>
      <p className="mt-2 text-muted-foreground">
        Your account has been blocked by an admin. Please contact support.
      </p>
    </div>
  );
}