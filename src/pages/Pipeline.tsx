import { useState } from "react";
import { useApp } from "../hooks/useAppStore";
import type { DealStage } from "../types";

const STAGES: DealStage[] = ["qualified", "proposal", "negotiation", "won", "lost"];
const STAGE_LABELS: Record<DealStage, string> = {
  qualified: "Qualified",
  proposal: "Proposal",
  negotiation: "Negotiation",
  won: "Won",
  lost: "Lost",
};

export default function Pipeline() {
  const { getFilteredDeals, moveDealStage } = useApp();
  const deals = getFilteredDeals();
  const [movedId, setMovedId] = useState<string | null>(null);

  const dealsByStage = STAGES.map((stage) => ({
    stage,
    deals: deals.filter((d) => d.stage === stage),
    totalValue: deals.filter((d) => d.stage === stage).reduce((sum, d) => sum + d.value, 0),
  }));

  const handleMoveDeal = (dealId: string, newStage: DealStage) => {
    moveDealStage(dealId, newStage);
    setMovedId(dealId);
    setTimeout(() => setMovedId(null), 600);
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-4 overflow-x-auto pb-2">
        {dealsByStage.map(({ stage, deals: stageDeals, totalValue }) => (
          <div key={stage} className="flex-shrink-0 w-72">
            <div className="flex items-center justify-between mb-2 px-1">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-gray-900">{STAGE_LABELS[stage]}</h3>
                <span className="badge bg-gray-100 text-gray-600">{stageDeals.length}</span>
              </div>
              <span className="text-xs text-gray-500">${totalValue.toLocaleString()}</span>
            </div>
            <div className="space-y-2 min-h-[200px] bg-gray-50 rounded-lg p-2 border border-gray-200">
              {stageDeals.length === 0 && (
                <p className="text-xs text-gray-400 text-center py-4">No deals</p>
              )}
              {stageDeals.map((deal) => (
                <DealCard
                  key={deal.id}
                  deal={deal}
                  onMove={handleMoveDeal}
                  justMoved={movedId === deal.id}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DealCard({
  deal,
  onMove,
  justMoved,
}: {
  deal: ReturnType<ReturnType<typeof useApp>["getFilteredDeals"]>[0];
  onMove: (id: string, stage: DealStage) => void;
  justMoved: boolean;
}) {
  const [showActions, setShowActions] = useState(false);
  const stageIdx = STAGES.indexOf(deal.stage);

  return (
    <div
      className={`card p-3 cursor-pointer transition-all ${justMoved ? "ring-2 ring-accent-400" : ""}`}
      onClick={() => setShowActions(!showActions)}
    >
      <p className="text-sm font-medium text-gray-900 truncate">{deal.title}</p>
      <p className="text-xs text-gray-500 mt-0.5">{deal.company}</p>
      <div className="flex items-center justify-between mt-2">
        <span className="text-sm font-semibold text-gray-900">${deal.value.toLocaleString()}</span>
        <span className="text-xs text-gray-400">{deal.probability}%</span>
      </div>
      <div className="flex items-center justify-between mt-1">
        <span className="text-xs text-gray-400">{deal.owner_name}</span>
      </div>
      {deal.next_step && (
        <p className="text-xs text-gray-500 mt-1 truncate">Next: {deal.next_step}</p>
      )}

      {showActions && (
        <div className="mt-2 pt-2 border-t border-gray-100 flex gap-1 flex-wrap">
          {stageIdx > 0 && (
            <button
              onClick={(e) => { e.stopPropagation(); onMove(deal.id, STAGES[stageIdx - 1]); }}
              className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-2 py-1 rounded transition-colors"
            >
              ← {STAGE_LABELS[STAGES[stageIdx - 1]]}
            </button>
          )}
          {stageIdx < STAGES.length - 1 && (
            <button
              onClick={(e) => { e.stopPropagation(); onMove(deal.id, STAGES[stageIdx + 1]); }}
              className="text-xs bg-accent-100 hover:bg-accent-200 text-accent-700 px-2 py-1 rounded transition-colors"
            >
              {STAGE_LABELS[STAGES[stageIdx + 1]]} →
            </button>
          )}
          <button
            onClick={(e) => { e.stopPropagation(); setShowActions(false); }}
            className="text-xs text-gray-400 hover:text-gray-600 px-2 py-1"
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
}
