import React from 'react';
import { DAG_NODES, DOMAIN_META, type ConceptNode, type DomainId } from '../engine/dag.ts';
import { classifyNodeStatus, type DiagnosticState, type NodeStatus } from '../engine/inference.ts';

interface ConceptGraphProps {
  state: DiagnosticState;
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
  activeDomain: DomainId | 'all';
}

const STATUS_STYLE: Record<
  NodeStatus,
  { fill: string; stroke: string; badge: string; label: string; text: string }
> = {
  verified: {
    fill: '#ECFDF5',
    stroke: '#059669',
    badge: '#10B981',
    label: 'Verified',
    text: '#065F46',
  },
  fragile: {
    fill: '#FFFBEB',
    stroke: '#D97706',
    badge: '#F59E0B',
    label: 'Surface / Fragile',
    text: '#92400E',
  },
  root_fault: {
    fill: '#FEF2F2',
    stroke: '#DC2626',
    badge: '#EF4444',
    label: 'Root Fault',
    text: '#991B1B',
  },
  unknown: {
    fill: '#FFFFFF',
    stroke: '#94A3B8',
    badge: '#64748B',
    label: 'Unprobed',
    text: '#334155',
  },
};

const DOMAIN_COLUMNS: Record<DomainId, number> = {
  probability: 135,
  calculus: 400,
  algorithms: 665,
};

function nodePosition(node: ConceptNode): { x: number; y: number } {
  const x = DOMAIN_COLUMNS[node.domain];
  // Put layer 0 at bottom-ish or top? Top-down prerequisites (Layer 0 Root at top -> Layer 3 Capstone at bottom)
  const y = 78 + node.layer * 102;
  return { x, y };
}

export const ConceptGraph: React.FC<ConceptGraphProps> = ({
  state,
  selectedNodeId,
  onSelectNode,
  activeDomain,
}) => {
  const lastEvent = state.history[state.history.length - 1];
  const highlightedPath = new Set(lastEvent?.propagatedNodes ?? []);

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 bg-slate-50/70">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">12-Node Bayesian Prerequisite DAG</h2>
          <p className="text-xs text-slate-500">
            Prerequisites flow top-to-bottom. Errors propagate backward up the chain to localize root faults.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium">
          {(['verified', 'fragile', 'root_fault', 'unknown'] as NodeStatus[]).map((st) => (
            <span key={st} className="inline-flex items-center gap-1.5 text-slate-700">
              <span
                className="h-2.5 w-2.5 rounded-full border"
                style={{ backgroundColor: STATUS_STYLE[st].badge, borderColor: STATUS_STYLE[st].stroke }}
              />
              {STATUS_STYLE[st].label}
            </span>
          ))}
        </div>
      </div>

      <div className="blueprint-grid p-2 overflow-x-auto">
        <svg viewBox="0 0 800 455" className="w-full min-w-[640px] h-auto select-none">
          <defs>
            <marker id="arrow-muted" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 8 5 L 0 9 z" fill="#94A3B8" />
            </marker>
            <marker id="arrow-fault" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 8 5 L 0 9 z" fill="#DC2626" />
            </marker>
          </defs>

          {/* Domain column headers */}
          {(Object.keys(DOMAIN_COLUMNS) as DomainId[]).map((dom) => {
            const meta = DOMAIN_META[dom];
            const dimmed = activeDomain !== 'all' && activeDomain !== dom;
            return (
              <g key={dom} opacity={dimmed ? 0.35 : 1}>
                <rect
                  x={DOMAIN_COLUMNS[dom] - 108}
                  y={10}
                  width={216}
                  height={28}
                  rx={6}
                  fill="#F8FAFC"
                  stroke="#E2E8F0"
                />
                <circle cx={DOMAIN_COLUMNS[dom] - 92} cy={24} r={4} fill={meta.color} />
                <text
                  x={DOMAIN_COLUMNS[dom] + 4}
                  y={28}
                  textAnchor="middle"
                  fontSize="11.5"
                  fontWeight="600"
                  fill="#1E293B"
                >
                  {meta.label}
                </text>
              </g>
            );
          })}

          {/* Prerequisite edges */}
          {DAG_NODES.map((node) =>
            node.parents.map((parentId) => {
              const parent = DAG_NODES.find((n) => n.id === parentId);
              if (!parent) return null;
              const p1 = nodePosition(parent);
              const p2 = nodePosition(node);
              const dimmed = activeDomain !== 'all' && activeDomain !== node.domain;
              const isFaultEdge = highlightedPath.has(node.id) && highlightedPath.has(parentId) && lastEvent && !lastEvent.isCorrect;

              return (
                <line
                  key={`${parentId}->${node.id}`}
                  x1={p1.x}
                  y1={p1.y + 32}
                  x2={p2.x}
                  y2={p2.y - 34}
                  stroke={isFaultEdge ? '#DC2626' : '#CBD5E1'}
                  strokeWidth={isFaultEdge ? 2.5 : 1.75}
                  strokeDasharray={isFaultEdge ? '5 3' : undefined}
                  markerEnd={isFaultEdge ? 'url(#arrow-fault)' : 'url(#arrow-muted)'}
                  opacity={dimmed ? 0.25 : 1}
                />
              );
            })
          )}

          {/* Nodes */}
          {DAG_NODES.map((node) => {
            const { x, y } = nodePosition(node);
            const status = classifyNodeStatus(node.id, state);
            const style = STATUS_STYLE[status];
            const masteryPct = Math.round((state.mastery[node.id] ?? 0.5) * 100);
            const isSelected = selectedNodeId === node.id;
            const dimmed = activeDomain !== 'all' && activeDomain !== node.domain;
            const isFaultHighlighted = highlightedPath.has(node.id) && lastEvent && !lastEvent.isCorrect;

            return (
              <g
                key={node.id}
                transform={`translate(${x - 102}, ${y - 30})`}
                className="cursor-pointer transition-opacity"
                opacity={dimmed ? 0.35 : 1}
                onClick={() => onSelectNode(node.id)}
              >
                <rect
                  width={204}
                  height={62}
                  rx={10}
                  fill={style.fill}
                  stroke={isSelected ? '#0F172A' : style.stroke}
                  strokeWidth={isSelected ? 2.5 : isFaultHighlighted ? 2.25 : 1.5}
                />
                {/* Node ID Pill */}
                <rect x={10} y={10} width={30} height={18} rx={4} fill={style.badge} />
                <text x={25} y={23} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF">
                  {node.id}
                </text>
                {/* Mastery % */}
                <text x={192} y={23} textAnchor="end" fontSize="11.5" fontWeight="700" fill={style.text}>
                  {masteryPct}%
                </text>
                {/* Title */}
                <text x={10} y={44} fontSize="12" fontWeight="600" fill="#0F172A">
                  {node.shortTitle}
                </text>
                {/* Surface Pass Counter */}
                <text x={192} y={44} textAnchor="end" fontSize="10" fill="#64748B">
                  {(state.surfacePasses[node.id] ?? 0) > 0 ? `Surf: ${state.surfacePasses[node.id]}✓` : `L${node.layer}`}
                </text>
                {/* Subtle progress bar */}
                <rect x={10} y={52} width={184} height={4} rx={2} fill="#E2E8F0" />
                <rect
                  x={10}
                  y={52}
                  width={Math.max(4, (184 * masteryPct) / 100)}
                  height={4}
                  rx={2}
                  fill={style.badge}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
