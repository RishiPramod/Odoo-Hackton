interface OperationWidgetProps {
  title: string;
  toReceive?: number;
  toDeliver?: number;
  late?: number;
  waiting?: number;
  operations?: number;
}

export default function OperationWidget({
  title,
  toReceive,
  toDeliver,
  late,
  waiting,
  operations,
}: OperationWidgetProps) {
  return (
    <div className="border-2 border-primary rounded-lg p-4">
      <h3 className="text-lg font-semibold text-primary mb-4">{title}</h3>
      <div className="space-y-2">
        {toReceive !== undefined && (
          <div className="flex items-center gap-4">
            <button className="border-2 border-primary text-primary px-4 py-2 rounded hover:bg-primary hover:text-white transition-colors">
              {toReceive} to receive
            </button>
            {late !== undefined && (
              <span className="text-white text-sm">{late} Late</span>
            )}
            {operations !== undefined && (
              <span className="text-white text-sm">{operations} operations</span>
            )}
          </div>
        )}
        {toDeliver !== undefined && (
          <div className="flex items-center gap-4">
            <button className="border-2 border-primary text-primary px-4 py-2 rounded hover:bg-primary hover:text-white transition-colors">
              {toDeliver} to Deliver
            </button>
            {late !== undefined && (
              <span className="text-white text-sm">{late} Late</span>
            )}
            {waiting !== undefined && (
              <span className="text-white text-sm">{waiting} waiting</span>
            )}
            {operations !== undefined && (
              <span className="text-white text-sm">{operations} operations</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

