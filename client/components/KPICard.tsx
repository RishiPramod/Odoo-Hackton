interface KPICardProps {
  title: string;
  value: number;
  subtitle?: string;
  color?: 'primary' | 'red' | 'yellow' | 'green';
}

export default function KPICard({ title, value, subtitle, color = 'primary' }: KPICardProps) {
  const colorClasses = {
    primary: 'border-primary text-primary',
    red: 'border-red-500 text-red-500',
    yellow: 'border-yellow-500 text-yellow-500',
    green: 'border-green-500 text-green-500',
  };

  return (
    <div className={`border-2 ${colorClasses[color]} rounded-lg p-4`}>
      <h3 className="text-sm mb-2">{title}</h3>
      <p className="text-3xl font-bold">{value}</p>
      {subtitle && <p className="text-xs mt-1 opacity-75">{subtitle}</p>}
    </div>
  );
}

