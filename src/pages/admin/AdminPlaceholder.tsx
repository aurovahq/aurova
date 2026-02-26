export default function AdminPlaceholder({ title }: { title: string }) {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <h2 className="text-2xl font-display font-bold text-foreground mb-2">{title}</h2>
        <p className="text-sm text-muted-foreground">This section is under development.</p>
      </div>
    </div>
  );
}
