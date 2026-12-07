import { ServiceForm } from "@/components/dashboard/service-form";

export default function NewServicePage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold">Add a new service</h1>
      <p className="mt-1 text-muted-foreground">
        New services are reviewed by an admin before they appear on the site.
      </p>
      <div className="mt-6 max-w-2xl">
        <ServiceForm />
      </div>
    </div>
  );
}