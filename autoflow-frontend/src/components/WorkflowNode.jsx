import { Handle, Position } from "reactflow";
import { Download, ShieldCheck, Zap, History } from "lucide-react";

const NODE_ICONS = {
  fetch: Download,
  check: ShieldCheck,
  act: Zap,
  log: History,
};

export default function WorkflowNode({ data }) {
  const Icon = NODE_ICONS[data.variant] || Download;

  return (
    <div className={`workflow-node ${data.variant || "fetch"}`}>
      <Handle type="target" position={Position.Left} />
      <div className="node-icon">
        <Icon size={18} />
      </div>
      <div className="node-copy">
        <div className="node-header">
          <strong>{data.title}</strong>
          {data.caption ? <span className="node-caption">{data.caption}</span> : null}
        </div>
        <p>{data.description}</p>
      </div>
      <Handle type="source" position={Position.Right} />
    </div>
  );
}
