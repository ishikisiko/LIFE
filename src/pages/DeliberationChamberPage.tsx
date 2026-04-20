import { useState, useEffect, useRef, useCallback } from "react";
import { TopSealBar } from "../components/deliberation/TopSealBar";
import { CentralCaseCore } from "../components/deliberation/CentralCaseCore";
import { SeatPanel } from "../components/deliberation/SeatPanel";
import { FocusStrip } from "../components/deliberation/FocusStrip";
import { ProgressRail } from "../components/deliberation/ProgressRail";
import { FinalActions } from "../components/deliberation/FinalActions";
import {
  getMockDeliberationData,
  PHASE_SEQUENCE,
  PHASE_DURATIONS,
} from "../components/deliberation/mockData";
import type { CaseCore, DeliberationPhase, SeatData } from "../components/deliberation/types";
import { useCouncil } from "../lib/hooks";
import { useLang } from "../lib/LanguageContext";

interface DeliberationChamberPageProps {
  caseId: string;
  onViewMemo: (caseId: string) => void;
}

function getSeatsForPhase(
  seats: SeatData[],
  phase: DeliberationPhase
): SeatData[] {
  return seats.map((seat) => {
    if (phase === "locked" || phase === "facts" && seat.id !== "reality") {
      return { ...seat, status: "idle" as const };
    }
    if (phase === "facts") {
      if (seat.id === "reality") return { ...seat, status: "analyzing" as const };
      return { ...seat, status: "idle" as const };
    }
    if (phase === "conflicts") {
      if (seat.id === "reality") return { ...seat, status: "done" as const };
      if (seat.id === "commitment") return { ...seat, status: "analyzing" as const };
      return { ...seat, status: "idle" as const };
    }
    if (phase === "forecast") {
      if (seat.id === "reality") return { ...seat, status: "done" as const };
      if (seat.id === "commitment") return { ...seat, status: "done" as const };
      if (seat.id === "future") return { ...seat, status: "analyzing" as const };
      return { ...seat, status: "idle" as const };
    }
    if (phase === "merge") {
      if (seat.id === "delegate") return { ...seat, status: "analyzing" as const };
      return { ...seat, status: "done" as const };
    }
    if (phase === "ready") {
      return { ...seat, status: "done" as const };
    }
    return seat;
  });
}

function getActiveSeatId(phase: DeliberationPhase): string | null {
  if (phase === "facts") return "reality";
  if (phase === "conflicts") return "commitment";
  if (phase === "forecast") return "future";
  if (phase === "merge") return "delegate";
  return null;
}

function getDoneCount(seats: SeatData[]): number {
  return seats.filter((s) => s.status === "done").length;
}

export function DeliberationChamberPage({
  caseId,
  onViewMemo,
}: DeliberationChamberPageProps) {
  const { lang } = useLang();
  const [phase, setPhase] = useState<DeliberationPhase>("locked");
  const [contentVisible, setContentVisible] = useState(false);
  const phaseIndexRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { councilCase, agents } = useCouncil(caseId);

  const data = getMockDeliberationData(lang);
  const seatsWithStatus = getSeatsForPhase(data.seats, phase);
  const activeSeatId = getActiveSeatId(phase);
  const residentSeats = seatsWithStatus.filter((s) => s.id !== "delegate");
  const delegateSeat = seatsWithStatus.find((s) => s.id === "delegate");
  const doneSeatCount = getDoneCount(seatsWithStatus);

  const caseTitle = councilCase?.title || data.caseCore.title;
  const displayCaseCore = { ...data.caseCore, title: caseTitle };

  const advancePhase = useCallback(() => {
    const nextIdx = phaseIndexRef.current + 1;
    if (nextIdx >= PHASE_SEQUENCE.length) return;
    phaseIndexRef.current = nextIdx;
    const nextPhase = PHASE_SEQUENCE[nextIdx];
    setPhase(nextPhase);

    const duration = PHASE_DURATIONS[nextPhase];
    if (duration > 0) {
      timerRef.current = setTimeout(advancePhase, duration);
    }
  }, []);

  useEffect(() => {
    const entryTimer = setTimeout(() => {
      setContentVisible(true);
      timerRef.current = setTimeout(advancePhase, PHASE_DURATIONS["locked"]);
    }, 600);

    return () => {
      clearTimeout(entryTimer);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [advancePhase]);

  useEffect(() => {
    if (councilCase?.status === "completed" && phase !== "ready") {
      if (timerRef.current) clearTimeout(timerRef.current);
      phaseIndexRef.current = PHASE_SEQUENCE.length - 1;
      setPhase("ready");
    }
  }, [councilCase?.status, phase]);

  const agentDoneCount = agents.filter((a) => a.status === "done").length;
  const agentTotal = agents.length || 4;
  const effectiveSeatsDone = agentTotal > 0 ? agentDoneCount : doneSeatCount;
  const effectiveSeatsTotal = agentTotal > 0 ? agentTotal : 4;

  const isReady = phase === "ready";

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#2F242B",
        color: "#F8F2F3",
        position: "relative",
        overflowX: "hidden",
      }}
    >
      <TopSealBar
        phase={phase}
        lockedMaterialCount={data.lockedMaterialCount}
        seatsDone={effectiveSeatsDone}
        seatsTotal={effectiveSeatsTotal}
        lang={lang}
      />

      <div
        style={{
          paddingTop: "56px",
          paddingBottom: "100px",
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: "1300px",
            padding: "40px 32px 0",
            display: "grid",
            gridTemplateColumns: "1fr minmax(440px, 520px) 1fr",
            gap: "28px",
            alignItems: "start",
          }}
        >
          <LeftColumn
            seats={residentSeats.filter((s) =>
              s.id === "reality"
            )}
            activeSeatId={activeSeatId}
            contentVisible={contentVisible}
            lang={lang}
          />

          <CenterColumn
            caseCore={displayCaseCore}
            phase={phase}
            contentVisible={contentVisible}
            focuses={data.caseCore.currentFocus}
            isReady={isReady}
            onViewMemo={() => onViewMemo(caseId)}
            lang={lang}
          />

          <RightColumn
            seats={residentSeats.filter((s) =>
              s.id === "commitment" || s.id === "future"
            )}
            delegateSeat={delegateSeat}
            activeSeatId={activeSeatId}
            contentVisible={contentVisible}
            lang={lang}
          />
        </div>
      </div>

      <ProgressRail phase={phase} lang={lang} />

      <style>{`
        @keyframes sealPulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </div>
  );
}

function LeftColumn({
  seats,
  activeSeatId,
  contentVisible,
  lang,
}: {
  seats: SeatData[];
  activeSeatId: string | null;
  contentVisible: boolean;
  lang: "zh" | "en";
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "16px",
        paddingTop: "20px",
      }}
    >
      {seats.map((seat, i) => (
        <SeatPanel
          key={seat.id}
          data={seat}
          visible={contentVisible}
          isActive={activeSeatId === seat.id}
          enterDelay={400 + i * 150}
          lang={lang}
        />
      ))}
    </div>
  );
}

function CenterColumn({
  caseCore,
  phase,
  contentVisible,
  focuses,
  isReady,
  onViewMemo,
  lang,
}: {
  caseCore: CaseCore;
  phase: DeliberationPhase;
  contentVisible: boolean;
  focuses: string[];
  isReady: boolean;
  onViewMemo: () => void;
  lang: "zh" | "en";
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "12px",
      }}
    >
      <CentralCaseCore
        caseCore={caseCore}
        phase={phase}
        visible={contentVisible}
        lang={lang}
      />
      <FocusStrip focuses={focuses} phase={phase} visible={contentVisible} lang={lang} />
      <FinalActions
        visible={isReady}
        onViewMemo={onViewMemo}
        onRequestReview={() => {}}
        lang={lang}
      />
    </div>
  );
}

function RightColumn({
  seats,
  delegateSeat,
  activeSeatId,
  contentVisible,
  lang,
}: {
  seats: SeatData[];
  delegateSeat: SeatData | undefined;
  activeSeatId: string | null;
  contentVisible: boolean;
  lang: "zh" | "en";
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "16px",
        paddingTop: "20px",
      }}
    >
      {seats.map((seat, i) => (
        <SeatPanel
          key={seat.id}
          data={seat}
          visible={contentVisible}
          isActive={activeSeatId === seat.id}
          enterDelay={500 + i * 150}
          lang={lang}
        />
      ))}
      {delegateSeat && (
        <SeatPanel
          data={delegateSeat}
          visible={contentVisible}
          isActive={activeSeatId === "delegate"}
          isDelegate
          enterDelay={900}
          lang={lang}
        />
      )}
    </div>
  );
}
