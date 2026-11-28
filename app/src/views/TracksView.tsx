import { PageHeader, ProgressBar } from "../components/Bits";
import type { ProgressDoc, TrackId } from "../model/progress";
import { fmtMin, trackRollups } from "../model/selectors";

export function TracksView({ doc, onPick }: { doc: ProgressDoc; onPick: (t: TrackId) => void }) {
  const tracks = trackRollups(doc);
  return (
    <div className="view-scroll">
      <PageHeader
        eyebrow="FESTINA // TRACKS"
        title="Tracks"
        subtitle="Progress per topic, weighted by study minutes. Click a track to filter the roadmap."
      />
      <div className="fl-card-grid">
        {tracks.map((t, i) => (
          <button
            key={t.track}
            type="button"
            className="settings-card fl-track-card"
            style={{ animationDelay: `${Math.min(i * 25, 220)}ms` }}
            onClick={() => onPick(t.track)}
          >
            <h3 className="settings-card-title">{t.label}</h3>
            <p className="settings-card-desc">{t.description}</p>
            <ProgressBar pct={t.pct} />
            <div className="fl-kv">
              <span>Done</span>
              <span>
                {t.done} / {t.total} · {t.pct.toFixed(0)}%
              </span>
            </div>
            <div className="fl-kv">
              <span>Study time</span>
              <span>
                {fmtMin(t.doneMin)} / {fmtMin(t.studyMin)}
              </span>
            </div>
            <div className="fl-kv">
              <span>Sections</span>
              <span>{t.sections.map((s) => `S${s.number}`).join(" ")}</span>
            </div>
            {t.skipped > 0 && (
              <div className="fl-kv">
                <span>Skipped</span>
                <span>{t.skipped}</span>
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
