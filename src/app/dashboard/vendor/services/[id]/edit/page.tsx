import { EditServiceLoader } from "@/components/dashboard/edit-service-loader";

export default async function EditServicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div>
      <h1 className="text-2xl font-semibold">Edit service</h1>
      <div className="mt-6 max-w-2xl">
        <EditServiceLoader id={id} />
      </div>
    </div>
  );
}