import { useState, useMemo, useEffect } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

// ── DATA ───────────────────────────────────────────────────────────────────
const MUSCLE_GROUPS = {
  back:      { label: "背中",       color: "#E8572A" },
  chest:     { label: "胸",         color: "#E84E2A" },
  shoulder:  { label: "肩",         color: "#E8A02A" },
  leg:       { label: "脚",         color: "#2AE87B" },
  bicep:     { label: "上腕二頭筋", color: "#2A7BE8" },
  tricep:    { label: "上腕三頭筋", color: "#7B2AE8" },
  core:      { label: "体幹",       color: "#E82AA0" },
  glute:     { label: "臀部",       color: "#2AE8D4" },
  hamstring: { label: "ハムスト",   color: "#8AE82A" },
};

const PRESETS = [
  { name: "バーベル・デッドリフト",            muscles: ["back","glute","hamstring"], bilateral: false, targetReps: 5,  targetSets: 3 },
  { name: "ワンアーム・ダンベルロウ",          muscles: ["back","bicep"],             bilateral: true,  targetReps: 12, targetSets: 3 },
  { name: "ダンベル・ベントオーバーロウ",      muscles: ["back","bicep"],             bilateral: false, targetReps: 12, targetSets: 3 },
  { name: "シングルレッグ・デッドリフト",      muscles: ["back","glute","hamstring"], bilateral: true,  targetReps: 10, targetSets: 3 },
  { name: "チンアップ",                        muscles: ["back","bicep"],             bilateral: false, targetReps: 8,  targetSets: 3 },
  { name: "ラットプルダウン",                  muscles: ["back","bicep"],             bilateral: false, targetReps: 10, targetSets: 3 },
  { name: "シーテッドロウ",                    muscles: ["back","bicep"],             bilateral: false, targetReps: 10, targetSets: 3 },
  { name: "フェイスプル",                      muscles: ["back","shoulder"],          bilateral: false, targetReps: 15, targetSets: 3 },
  { name: "ワンアーム・ダンベルプレス",        muscles: ["chest","shoulder","tricep"],bilateral: true,  targetReps: 10, targetSets: 3 },
  { name: "アーノルド・プレス",                muscles: ["shoulder"],                 bilateral: false, targetReps: 12, targetSets: 3 },
  { name: "ダンベル・ショルダープレス",        muscles: ["shoulder","tricep"],        bilateral: false, targetReps: 10, targetSets: 3 },
  { name: "ダンベル・フライ",                  muscles: ["chest"],                    bilateral: false, targetReps: 12, targetSets: 3 },
  { name: "ダンベル・ベンチプレス",            muscles: ["chest","shoulder","tricep"],bilateral: false, targetReps: 10, targetSets: 3 },
  { name: "ラテラルレイズ",                    muscles: ["shoulder"],                 bilateral: false, targetReps: 15, targetSets: 3 },
  { name: "フロントレイズ",                    muscles: ["shoulder"],                 bilateral: false, targetReps: 12, targetSets: 3 },
  { name: "ゴブレット・スクワット",            muscles: ["leg","glute"],              bilateral: false, targetReps: 12, targetSets: 3 },
  { name: "ダンベル・ステップアップ",          muscles: ["leg","glute"],              bilateral: true,  targetReps: 10, targetSets: 3 },
  { name: "ブルガリアン・スプリットスクワット",muscles: ["leg","glute"],              bilateral: true,  targetReps: 10, targetSets: 3 },
  { name: "ルーマニアン・デッドリフト",        muscles: ["hamstring","glute","back"], bilateral: false, targetReps: 10, targetSets: 3 },
  { name: "ダンベル・ランジ",                  muscles: ["leg","glute"],              bilateral: true,  targetReps: 10, targetSets: 3 },
  { name: "カーフレイズ",                      muscles: ["leg"],                      bilateral: false, targetReps: 15, targetSets: 3 },
  { name: "ワンアーム・ダンベルスナッチ",      muscles: ["back","shoulder","leg"],    bilateral: true,  targetReps: 8,  targetSets: 3 },
  { name: "ケトルベル・スイング",              muscles: ["glute","hamstring","back"], bilateral: false, targetReps: 15, targetSets: 3 },
  { name: "プランク",                          muscles: ["core"],                     bilateral: false, targetReps: 30, targetSets: 3 },
  { name: "デッドバグ",                        muscles: ["core"],                     bilateral: false, targetReps: 10, targetSets: 3 },
];

const ALTERNATIVES = {
  back:      [{ name: "チンアップ", reason: "広背筋への縦引き刺激" }, { name: "シーテッドロウ", reason: "中背部への水平引き" }, { name: "フェイスプル", reason: "後三角筋・ローテーターカフ" }, { name: "ラットプルダウン", reason: "広背筋の伸張刺激" }],
  chest:     [{ name: "ダンベル・フライ", reason: "胸筋の伸張刺激を強化" }, { name: "ダンベル・ベンチプレス", reason: "可動域を広げた複合刺激" }],
  shoulder:  [{ name: "ラテラルレイズ", reason: "側面三角筋の単関節刺激" }, { name: "フロントレイズ", reason: "前面三角筋の孤立刺激" }, { name: "アーノルド・プレス", reason: "全三角筋の回旋刺激" }],
  leg:       [{ name: "ブルガリアン・スプリットスクワット", reason: "片脚ずつの高強度刺激" }, { name: "ルーマニアン・デッドリフト", reason: "ハムストリングへのシフト" }, { name: "ダンベル・ランジ", reason: "歩行動作で安定性向上" }],
  glute:     [{ name: "ルーマニアン・デッドリフト", reason: "股関節伸展の強化" }, { name: "ダンベル・ステップアップ", reason: "片脚の臀部収縮" }, { name: "ケトルベル・スイング", reason: "爆発的な股関節伸展" }],
  hamstring: [{ name: "ルーマニアン・デッドリフト", reason: "伸張刺激を最大化" }, { name: "シングルレッグ・デッドリフト", reason: "バランスと片側強化" }],
};

const TAG_COLORS = { A: "#E8572A", B: "#2A7BE8", C: "#2AE87B" };
const TAG_THEMES = { A: "厚みと連動", B: "出力と瞬発", C: "軸と調整" };

const DEFAULT_EXERCISES = [
  { id: "a1", name: "バーベル・デッドリフト",       muscles: ["back","glute","hamstring"], tags: ["A"], targetReps: 10, targetSets: 3, bilateral: false },
  { id: "a2", name: "ワンアーム・ダンベルプレス",   muscles: ["chest","shoulder","tricep"], tags: ["A"], targetReps: 10, targetSets: 3, bilateral: true },
  { id: "a3", name: "ワンアーム・ダンベルロウ",     muscles: ["back","bicep"],              tags: ["A"], targetReps: 12, targetSets: 3, bilateral: true },
  { id: "b1", name: "ゴブレット・スクワット",        muscles: ["leg","glute"],               tags: ["B"], targetReps: 12, targetSets: 3, bilateral: false },
  { id: "b2", name: "ワンアーム・ダンベルスナッチ", muscles: ["back","shoulder","leg"],     tags: ["B"], targetReps: 8,  targetSets: 3, bilateral: true },
  { id: "b3", name: "ダンベル・ベントオーバーロウ", muscles: ["back","bicep"],              tags: ["B"], targetReps: 12, targetSets: 3, bilateral: false },
  { id: "c1", name: "シングルレッグ・デッドリフト", muscles: ["back","glute","hamstring"],  tags: ["C"], targetReps: 10, targetSets: 3, bilateral: true },
  { id: "c2", name: "アーノルド・プレス",           muscles: ["shoulder"],                  tags: ["C"], targetReps: 12, targetSets: 3, bilateral: false },
  { id: "c3", name: "ダンベル・ステップアップ",     muscles: ["leg","glute"],               tags: ["C"], targetReps: 10, targetSets: 3, bilateral: true },
];

function ld(key, fb) { try { return JSON.parse(localStorage.getItem(key)) ?? fb; } catch { return fb; } }
function sv(key, val) { localStorage.setItem(key, JSON.stringify(val)); }
function todayStr() { return new Date().toISOString().slice(0, 10); }
function daysBetween(a, b) {
  return Math.round((new Date(b) - new Date(a)) / 86400000);
}

// ── SHARED COMPONENTS ──────────────────────────────────────────────────────
function MuscleTags({ muscles }) {
  if (!muscles?.length) return null;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 4 }}>
      {muscles.map(m => {
        const mg = MUSCLE_GROUPS[m];
        if (!mg) return null;
        return <span key={m} style={{ fontSize: 9, padding: "2px 6px", borderRadius: 10, background: mg.color + "22", border: `1px solid ${mg.color}55`, color: mg.color }}>{mg.label}</span>;
      })}
    </div>
  );
}

function SetRow({ setNum, set, prev, onChange, accent }) {
  return (
    <div className={`set-row ${set.done ? "done" : ""}`} style={{ "--accent": accent }}>
      <div className="set-row-top">
        <span className="set-num">SET {setNum}</span>
        {prev && <span className="prev-hint">前回 {prev.weight ? `${prev.weight}kg × ${prev.reps}` : `${prev.reps}rep`}</span>}
      </div>
      <div className="set-inputs">
        <div className="input-group">
          <input type="number" inputMode="decimal" className="set-input" value={set.weight} onChange={e => onChange("weight", e.target.value)} placeholder="—" />
          <span className="input-unit">kg</span>
        </div>
        <span className="input-sep">×</span>
        <div className="input-group">
          <input type="number" inputMode="numeric" className="set-input" value={set.reps} onChange={e => onChange("reps", e.target.value)} />
          <span className="input-unit">rep</span>
        </div>
        <button className={`done-btn ${set.done ? "active" : ""}`} onClick={() => onChange("done", !set.done)}>✓</button>
      </div>
    </div>
  );
}

// ── PLATEAU POPUP ──────────────────────────────────────────────────────────
function PlateauPopup({ alerts, exercises, onClose }) {
  if (!alerts.length) return null;
  return (
    <div className="popup-overlay" onClick={onClose}>
      <div className="popup-card" onClick={e => e.stopPropagation()}>
        <div className="popup-header">
          <span className="popup-icon">⚡</span>
          <div>
            <div className="popup-title">停滞アラート</div>
            <div className="popup-sub">{alerts.length}種目で重量の伸びが鈍化しています</div>
          </div>
          <button className="popup-close" onClick={onClose}>✕</button>
        </div>
        <div className="popup-body">
          {alerts.map((a, i) => {
            const ex = exercises.find(e => e.id === a.exId);
            return (
              <div key={i} className="popup-alert-item">
                <div className="popup-ex-name">{a.exName}</div>
                <MuscleTags muscles={ex?.muscles} />
                <div className="popup-alts">
                  {a.alts.slice(0, 2).map((alt, j) => (
                    <div key={j} className="popup-alt">
                      <span className="popup-alt-arrow">→</span>
                      <div>
                        <div className="popup-alt-name">{alt.name}</div>
                        <div className="popup-alt-reason">{alt.reason}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <button className="popup-dismiss" onClick={onClose}>閉じる</button>
      </div>
    </div>
  );
}

// ── STATS HELPERS ──────────────────────────────────────────────────────────
function computeStats(exercises, logs) {
  const maxWeights = {};
  const lastDates = {};
  logs.forEach(log => {
    log.exercises?.forEach(le => {
      let max = 0;
      if (exercises.find(e => e.id === le.id)?.bilateral) {
        le.sides?.forEach(s => s.sets?.forEach(st => { const w = parseFloat(st.weight)||0; if (w > max) max = w; }));
      } else {
        le.sets?.forEach(st => { const w = parseFloat(st.weight)||0; if (w > max) max = w; });
      }
      if (max > (maxWeights[le.id] || 0)) maxWeights[le.id] = max;
      if (!lastDates[le.id] || log.date > lastDates[le.id]) lastDates[le.id] = log.date;
    });
  });

  const sessionDates = [...new Set(logs.map(l => l.date))].sort();
  let streak = 0;
  if (sessionDates.length) {
    const today = todayStr();
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0,10);
    const lastSession = sessionDates[sessionDates.length - 1];
    if (lastSession === today || lastSession === yesterday) {
      streak = 1;
      for (let i = sessionDates.length - 2; i >= 0; i--) {
        const diff = daysBetween(sessionDates[i], sessionDates[i+1]);
        if (diff <= 2) streak++;
        else break;
      }
    }
  }

  const totalSessions = logs.length;
  const firstDate = sessionDates[0];
  const daysSinceStart = firstDate ? daysBetween(firstDate, todayStr()) + 1 : 0;
  const fourWeeksAgo = new Date(Date.now() - 28 * 86400000).toISOString().slice(0,10);
  const recentSessions = logs.filter(l => l.date >= fourWeeksAgo).length;
  const weeklyAvg = (recentSessions / 4).toFixed(1);

  const plateauAlerts = [];
  exercises.forEach(ex => {
    const exLogs = logs
      .map(log => {
        const le = log.exercises?.find(e => e.id === ex.id);
        if (!le) return null;
        let max = 0;
        if (ex.bilateral) le.sides?.forEach(s => s.sets?.forEach(st => { const w = parseFloat(st.weight)||0; if (w > max) max = w; }));
        else le.sets?.forEach(st => { const w = parseFloat(st.weight)||0; if (w > max) max = w; });
        return { date: log.date, max };
      })
      .filter(Boolean);

    if (exLogs.length >= 3) {
      const last3 = exLogs.slice(-3).map(d => d.max);
      const allPositive = last3.every(w => w > 0);
      const range = Math.max(...last3) - Math.min(...last3);
      if (allPositive && range <= 1) {
        const alts = [];
        const seen = new Set();
        ex.muscles?.forEach(m => {
          (ALTERNATIVES[m] || []).forEach(alt => {
            if (!seen.has(alt.name)) { seen.add(alt.name); alts.push({ ...alt, muscle: m }); }
          });
        });
        plateauAlerts.push({ exId: ex.id, exName: ex.name, alts: alts.slice(0, 3) });
      }
    }
  });

  return { maxWeights, lastDates, streak, totalSessions, daysSinceStart, weeklyAvg, plateauAlerts };
}

// ── MYPAGE SCREEN ──────────────────────────────────────────────────────────
function MyPageScreen({ exercises, logs, goals, onSaveGoals, onBack, onShowPlateauAlert }) {
  const stats = useMemo(() => computeStats(exercises, logs), [exercises, logs]);
  const [localGoals, setLocalGoals] = useState({ ...goals });
  const [editingId, setEditingId] = useState(null);

  const handleGoalChange = (id, val) => {
    const next = { ...localGoals, [id]: val };
    setLocalGoals(next);
    onSaveGoals(next);
  };

  return (
    <div className="screen">
      <div className="view-header">
        <button className="icon-btn" onClick={onBack}>←</button>
        <h1 className="view-title">マイページ</h1>
      </div>

      <div style={{ padding: "12px 16px 4px" }}>
        <div className="section-label">アクティビティ</div>
        <div className="stats-grid">
          <div className="stat-card stat-accent">
            <div className="stat-value">{stats.streak}</div>
            <div className="stat-label">継続日数 🔥</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.totalSessions}</div>
            <div className="stat-label">総セッション</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.weeklyAvg}</div>
            <div className="stat-label">週平均回数</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.daysSinceStart || "—"}</div>
            <div className="stat-label">開始からの日数</div>
          </div>
        </div>
      </div>

      {stats.plateauAlerts.length > 0 && (
        <div className="plateau-banner" onClick={onShowPlateauAlert}>
          <span className="plateau-banner-icon">⚡</span>
          <div className="plateau-banner-text">
            <div className="plateau-banner-title">{stats.plateauAlerts.length}種目で停滞を検知</div>
            <div className="plateau-banner-sub">タップして代替種目を確認</div>
          </div>
          <span className="plateau-banner-arrow">→</span>
        </div>
      )}

      <div style={{ padding: "12px 16px 4px" }}>
        <div className="section-label">種目別 最高重量 / 目標</div>
      </div>

      <div style={{ padding: "0 16px", display: "flex", flexDirection: "column", gap: 8, paddingBottom: 32 }}>
        {exercises.map(ex => {
          const maxW = stats.maxWeights[ex.id] || 0;
          const goal = parseFloat(localGoals[ex.id]) || 0;
          const progress = goal > 0 ? Math.min((maxW / goal) * 100, 100) : 0;
          const accent = TAG_COLORS[ex.tags?.[0]] || "#888";
          const isEditing = editingId === ex.id;

          return (
            <div key={ex.id} className="goal-card" style={{ "--accent": accent }}>
              <div className="goal-card-top">
                <div className="goal-card-left">
                  <div className="goal-ex-name">{ex.name}</div>
                  <MuscleTags muscles={ex.muscles} />
                </div>
                <button className="goal-edit-btn" onClick={() => setEditingId(isEditing ? null : ex.id)}>
                  {isEditing ? "完了" : "目標設定"}
                </button>
              </div>

              <div className="goal-weights">
                <div className="goal-weight-item">
                  <div className="goal-weight-val">{maxW > 0 ? `${maxW}kg` : "—"}</div>
                  <div className="goal-weight-label">最高重量</div>
                </div>
                <div className="goal-arrow">→</div>
                <div className="goal-weight-item">
                  {isEditing ? (
                    <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
                      <input
                        type="number" inputMode="decimal"
                        className="goal-input"
                        value={localGoals[ex.id] || ""}
                        onChange={e => handleGoalChange(ex.id, e.target.value)}
                        placeholder="0"
                        autoFocus
                      />
                      <span style={{ fontSize: 12, color: "#888" }}>kg</span>
                    </div>
                  ) : (
                    <div className="goal-weight-val" style={{ color: goal > 0 ? accent : "#333" }}>
                      {goal > 0 ? `${goal}kg` : "未設定"}
                    </div>
                  )}
                  <div className="goal-weight-label">目標</div>
                </div>
              </div>

              {goal > 0 && (
                <div style={{ marginTop: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                    <span style={{ fontSize: 10, color: "#555" }}>達成率</span>
                    <span style={{ fontSize: 10, color: progress >= 100 ? accent : "#888" }}>
                      {progress >= 100 ? "🎉 達成！" : `${Math.round(progress)}%`}
                    </span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${progress}%`, background: accent }} />
                  </div>
                  {progress >= 100 && (
                    <div style={{ fontSize: 10, color: accent, marginTop: 4 }}>目標達成！新しい目標を設定しましょう</div>
                  )}
                </div>
              )}

              {stats.lastDates[ex.id] && (
                <div style={{ fontSize: 10, color: "#444", marginTop: 8 }}>
                  最終記録: {stats.lastDates[ex.id]}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── WORKOUT SCREEN ─────────────────────────────────────────────────────────
function WorkoutScreen({ exercises, sessionExIds, logs, onFinish, onBack }) {
  const sessionExercises = sessionExIds.map(id => exercises.find(e => e.id === id)).filter(Boolean);
  const [activeIdx, setActiveIdx] = useState(0);

  const buildSets = (ex) => {
    const lastLog = [...logs].reverse().find(l => l.exercises?.some(e => e.id === ex.id));
    const lastEx = lastLog?.exercises?.find(e => e.id === ex.id);
    if (ex.bilateral) {
      return ["L","R"].map(side => {
        const lastSide = lastEx?.sides?.find(s => s.side === side);
        return { side, sets: Array.from({ length: ex.targetSets }, (_, i) => ({ weight: lastSide?.sets?.[i]?.weight ?? "", reps: lastSide?.sets?.[i]?.reps ?? ex.targetReps, done: false })) };
      });
    }
    const lastSets = lastEx?.sets || [];
    return Array.from({ length: ex.targetSets }, (_, i) => ({ weight: lastSets[i]?.weight ?? "", reps: lastSets[i]?.reps ?? ex.targetReps, done: false }));
  };

  const [state, setState] = useState(() => sessionExercises.map(ex => ({ id: ex.id, data: ex.bilateral ? { sides: buildSets(ex) } : { sets: buildSets(ex) } })));

  const getPrevData = (ex) => {
    const lastLog = [...logs].reverse().find(l => l.exercises?.some(e => e.id === ex.id));
    return lastLog?.exercises?.find(e => e.id === ex.id);
  };

  const updateSet = (exIdx, field, value, setIdx, side = null) => {
    setState(prev => prev.map((es, i) => {
      if (i !== exIdx) return es;
      if (side !== null) return { ...es, data: { sides: es.data.sides.map(s => s.side !== side ? s : { ...s, sets: s.sets.map((st, si) => si !== setIdx ? st : { ...st, [field]: value }) }) }};
      return { ...es, data: { sets: es.data.sets.map((st, si) => si !== setIdx ? st : { ...st, [field]: value }) }};
    }));
  };

  const addSet = (exIdx, side = null) => {
    setState(prev => prev.map((es, i) => {
      if (i !== exIdx) return es;
      const ex = sessionExercises[i];
      const newSet = { weight: "", reps: ex.targetReps, done: false };
      if (side !== null) return { ...es, data: { sides: es.data.sides.map(s => s.side !== side ? s : { ...s, sets: [...s.sets, newSet] }) }};
      return { ...es, data: { sets: [...es.data.sets, newSet] } };
    }));
  };

  const handleSave = () => {
    onFinish({ id: Date.now(), date: todayStr(), exercises: state.map((es, i) => {
      const ex = sessionExercises[i];
      return ex.bilateral ? { id: ex.id, name: ex.name, sides: es.data.sides } : { id: ex.id, name: ex.name, sets: es.data.sets };
    })});
  };

  const ex = sessionExercises[activeIdx];
  const exState = state[activeIdx];
  const prevData = getPrevData(ex);
  const accent = TAG_COLORS[ex.tags?.[0]] || "#888";
  const isLast = activeIdx === sessionExercises.length - 1;

  return (
    <div className="screen" style={{ "--accent": accent }}>
      <div className="workout-header">
        <button className="icon-btn" onClick={onBack}>←</button>
        <div className="workout-header-center">
          <div className="workout-title">{ex.name}</div>
          <MuscleTags muscles={ex.muscles} />
          <div className="workout-sub">{activeIdx + 1} / {sessionExercises.length}</div>
        </div>
        <button className="icon-btn" style={{ opacity: 0, pointerEvents: "none" }}>·</button>
      </div>
      <div className="progress-bar-wrap"><div className="progress-bar-fill" style={{ width: `${((activeIdx+1)/sessionExercises.length)*100}%` }} /></div>
      <div className="ex-nav">
        {sessionExercises.map((e, i) => {
          const c = TAG_COLORS[e.tags?.[0]] || "#888";
          return <button key={e.id} className={`ex-dot ${i === activeIdx ? "active" : ""}`} style={i === activeIdx ? { background: c, borderColor: c } : {}} onClick={() => setActiveIdx(i)}><span className="ex-dot-name">{e.name.split("・").pop()}</span></button>;
        })}
      </div>
      <div className="sets-area">
        <div className="sets-meta"><span className="sets-target">目安 {ex.targetReps}rep × {ex.targetSets}set</span></div>
        {ex.bilateral ? (
          <div className="bilateral-grid">
            {exState.data.sides.map(side => (
              <div key={side.side} className="side-col">
                <div className="side-head" style={{ color: accent }}>{side.side === "L" ? "左" : "右"}</div>
                {side.sets.map((st, si) => <SetRow key={si} setNum={si+1} set={st} prev={prevData?.sides?.find(s => s.side === side.side)?.sets?.[si]} onChange={(f,v) => updateSet(activeIdx, f, v, si, side.side)} accent={accent} />)}
                <button className="add-set-btn" onClick={() => addSet(activeIdx, side.side)}>+ set</button>
              </div>
            ))}
          </div>
        ) : (
          <div className="sets-list">
            {exState.data.sets.map((st, si) => <SetRow key={si} setNum={si+1} set={st} prev={prevData?.sets?.[si]} onChange={(f,v) => updateSet(activeIdx, f, v, si)} accent={accent} />)}
            <button className="add-set-btn" onClick={() => addSet(activeIdx)}>+ セット追加</button>
          </div>
        )}
      </div>
      <div className="workout-footer">
        {!isLast ? <button className="next-btn" onClick={() => setActiveIdx(i => i+1)}>次の種目へ →</button>
          : <button className="save-btn" onClick={handleSave}>記録を保存 ✓</button>}
      </div>
    </div>
  );
}

// ── HOME SCREEN ────────────────────────────────────────────────────────────
function HomeScreen({ exercises, logs, goals, onStartSession, onHistory, onGraph, onMyPage, onEdit }) {
  const [activeTag, setActiveTag] = useState("A");
  const filtered = exercises.filter(ex => ex.tags?.includes(activeTag));
  const lastByEx = {};
  [...logs].reverse().forEach(log => { log.exercises?.forEach(le => { if (!lastByEx[le.id]) lastByEx[le.id] = { date: log.date, ex: le }; }); });
  const stats = useMemo(() => computeStats(exercises, logs), [exercises, logs]);

  return (
    <div className="screen">
      <header className="home-header">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div className="logo">LIFT</div>
            <p className="logo-sub">記録が、力になる。</p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6, paddingTop: 8 }}>
            <div className="streak-badge">{stats.streak > 0 ? `🔥 ${stats.streak}日継続中` : "さあ始めよう"}</div>
            <button className="mypage-btn" onClick={onMyPage}>マイページ →</button>
          </div>
        </div>
      </header>

      {stats.plateauAlerts.length > 0 && (
        <div className="plateau-mini-banner" onClick={onMyPage}>
          <span>⚡</span>
          <span>{stats.plateauAlerts.length}種目で停滞を検知 — マイページで確認</span>
          <span>→</span>
        </div>
      )}

      <div className="tag-tabs">
        {["A","B","C"].map(t => (
          <button key={t} className={`tag-tab ${activeTag === t ? "active" : ""}`} style={activeTag === t ? { "--tc": TAG_COLORS[t] } : {}} onClick={() => setActiveTag(t)}>
            <span className="tag-tab-label">Day {t}</span>
            <span className="tag-tab-theme">{TAG_THEMES[t]}</span>
          </button>
        ))}
      </div>

      <div className="ex-cards">
        {filtered.map(ex => {
          const last = lastByEx[ex.id];
          const accent = TAG_COLORS[activeTag];
          const maxW = stats.maxWeights[ex.id];
          const goal = parseFloat(goals[ex.id]) || 0;
          return (
            <div key={ex.id} className="ex-card" style={{ "--accent": accent }}>
              <div className="ex-card-accent-bar" />
              <div className="ex-card-left">
                <div className="ex-card-name">{ex.name}</div>
                <MuscleTags muscles={ex.muscles} />
                <div className="ex-card-meta" style={{ marginTop: 6 }}>
                  {ex.targetReps}rep × {ex.targetSets}set
                  {ex.bilateral && <span className="bilateral-tag"> 両側</span>}
                </div>
                <div style={{ display: "flex", gap: 12, marginTop: 4, alignItems: "center" }}>
                  {maxW > 0 && <span style={{ fontSize: 11, color: accent }}>MAX {maxW}kg</span>}
                  {goal > 0 && <span style={{ fontSize: 11, color: "#555" }}>目標 {goal}kg</span>}
                </div>
                {last && <div className="ex-card-last">前回 {last.date}</div>}
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && <p className="empty-msg">種目がありません</p>}
      </div>

      {filtered.length > 0 && (
        <div className="start-wrap">
          <button className="start-btn" style={{ "--accent": TAG_COLORS[activeTag] }} onClick={() => onStartSession(filtered.map(e => e.id))}>
            Day {activeTag} を開始 →
          </button>
        </div>
      )}

      <nav className="bottom-nav">
        <button className="nav-btn" onClick={onHistory}>📋 履歴</button>
        <button className="nav-btn" onClick={onGraph}>📈 グラフ</button>
        <button className="nav-btn" onClick={onMyPage}>👤 マイページ</button>
        <button className="nav-btn" onClick={onEdit}>⚙️ 編集</button>
      </nav>
    </div>
  );
}

// ── GRAPH SCREEN ───────────────────────────────────────────────────────────
function GraphScreen({ exercises, logs, onBack }) {
  const [selectedId, setSelectedId] = useState(exercises[0]?.id || "");
  const ex = exercises.find(e => e.id === selectedId);

  const chartData = useMemo(() => {
    if (!ex) return [];
    return logs.map(log => {
      const le = log.exercises?.find(e => e.id === selectedId);
      if (!le) return null;
      let maxWeight = 0, totalVol = 0;
      if (ex.bilateral) le.sides?.forEach(s => s.sets?.forEach(st => { const w = parseFloat(st.weight)||0, r = parseFloat(st.reps)||0; if (w > maxWeight) maxWeight = w; totalVol += w*r; }));
      else le.sets?.forEach(st => { const w = parseFloat(st.weight)||0, r = parseFloat(st.reps)||0; if (w > maxWeight) maxWeight = w; totalVol += w*r; });
      return { date: log.date, maxWeight, volume: Math.round(totalVol) };
    }).filter(Boolean);
  }, [selectedId, logs, ex]);

  const accent = ex ? (TAG_COLORS[ex.tags?.[0]] || "#888") : "#888";
  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return <div style={{ background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: 8, padding: "8px 12px", fontSize: 11 }}>
      <div style={{ color: "#666", marginBottom: 4 }}>{label}</div>
      {payload.map(p => <div key={p.dataKey} style={{ color: p.color }}>{p.dataKey === "maxWeight" ? `最大重量 ${p.value}kg` : `ボリューム ${p.value}kg`}</div>)}
    </div>;
  };

  return (
    <div className="screen">
      <div className="view-header">
        <button className="icon-btn" onClick={onBack}>←</button>
        <h1 className="view-title">グラフ</h1>
      </div>
      <div style={{ padding: "0 16px 12px" }}>
        <select className="ex-select" value={selectedId} onChange={e => setSelectedId(e.target.value)}>
          {exercises.map(ex => <option key={ex.id} value={ex.id}>{ex.name}</option>)}
        </select>
        {ex && <MuscleTags muscles={ex.muscles} />}
      </div>
      {chartData.length === 0 ? <div className="empty-msg">記録がまだありません</div> : (
        <div style={{ padding: "0 8px" }}>
          <div className="chart-card">
            <div className="chart-title">最大重量 (kg)</div>
            <ResponsiveContainer width="100%" height={160}>
              <LineChart data={chartData} margin={{ top: 8, right: 16, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e1e1e" />
                <XAxis dataKey="date" tick={{ fontSize: 9, fill: "#555" }} tickLine={false} tickFormatter={v => v.slice(5)} />
                <YAxis tick={{ fontSize: 9, fill: "#555" }} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="maxWeight" stroke={accent} strokeWidth={2} dot={{ fill: accent, r: 3 }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-card">
            <div className="chart-title">総ボリューム (kg)</div>
            <ResponsiveContainer width="100%" height={140}>
              <LineChart data={chartData} margin={{ top: 8, right: 16, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e1e1e" />
                <XAxis dataKey="date" tick={{ fontSize: 9, fill: "#555" }} tickLine={false} tickFormatter={v => v.slice(5)} />
                <YAxis tick={{ fontSize: 9, fill: "#555" }} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="volume" stroke="#555" strokeWidth={2} dot={{ fill: "#555", r: 3 }} strokeDasharray="4 2" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}

// ── HISTORY SCREEN ─────────────────────────────────────────────────────────
function HistoryScreen({ logs, exercises, onBack }) {
  const [filter, setFilter] = useState("all");
  const sorted = [...logs].reverse();
  const filtered = filter === "all" ? sorted : sorted.filter(l => l.exercises?.some(le => exercises.find(e => e.id === le.id)?.tags?.includes(filter)));
  return (
    <div className="screen">
      <div className="view-header">
        <button className="icon-btn" onClick={onBack}>←</button>
        <h1 className="view-title">履歴</h1>
      </div>
      <div className="tag-tabs small">
        {["all","A","B","C"].map(f => (
          <button key={f} className={`tag-tab ${filter === f ? "active" : ""}`} style={filter === f && f !== "all" ? { "--tc": TAG_COLORS[f] } : {}} onClick={() => setFilter(f)}>
            <span className="tag-tab-label">{f === "all" ? "すべて" : `Day ${f}`}</span>
          </button>
        ))}
      </div>
      <div className="log-list">
        {filtered.length === 0 && <p className="empty-msg">記録がありません</p>}
        {filtered.map(log => (
          <div key={log.id} className="log-card">
            <div className="log-date-row">{log.date}</div>
            {log.exercises?.map(le => {
              const ex = exercises.find(e => e.id === le.id);
              const accent = TAG_COLORS[ex?.tags?.[0]] || "#888";
              return (
                <div key={le.id} className="log-ex" style={{ "--accent": accent }}>
                  <div className="log-ex-name">{le.name}</div>
                  {ex?.muscles && <MuscleTags muscles={ex.muscles} />}
                  <div style={{ marginTop: 5 }}>
                    {le.bilateral ? (
                      <div className="log-sides">{le.sides?.map(s => <div key={s.side} className="log-side-row"><span className="log-side-label">{s.side === "L" ? "左" : "右"}</span>{s.sets?.map((st, i) => <span key={i} className="log-chip">{st.weight ? `${st.weight}kg×${st.reps}` : `${st.reps}rep`}</span>)}</div>)}</div>
                    ) : (
                      <div className="log-sets-row">{le.sets?.map((st, i) => <span key={i} className="log-chip">{st.weight ? `${st.weight}kg×${st.reps}` : `${st.reps}rep`}</span>)}</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── EDIT SCREEN ────────────────────────────────────────────────────────────
function EditScreen({ exercises, onSave, onBack }) {
  const [local, setLocal] = useState(JSON.parse(JSON.stringify(exercises)));
  const [activeTag, setActiveTag] = useState("A");
  const [showPreset, setShowPreset] = useState(null);
  const filtered = local.filter(ex => ex.tags?.includes(activeTag));
  const update = (id, field, value) => setLocal(prev => prev.map(ex => ex.id !== id ? ex : { ...ex, [field]: value }));
  const remove = (id) => setLocal(prev => prev.filter(ex => ex.id !== id));
  const addEx = () => setLocal(prev => [...prev, { id: `custom_${Date.now()}`, name: "", muscles: [], tags: [activeTag], targetReps: 10, targetSets: 3, bilateral: false }]);
  const applyPreset = (exId, preset) => { setLocal(prev => prev.map(ex => ex.id !== exId ? ex : { ...ex, name: preset.name, muscles: preset.muscles, targetReps: preset.targetReps, targetSets: preset.targetSets, bilateral: preset.bilateral })); setShowPreset(null); };
  const toggleTag = (id, tag) => setLocal(prev => prev.map(ex => { if (ex.id !== id) return ex; const has = ex.tags?.includes(tag); return { ...ex, tags: has ? ex.tags.filter(t => t !== tag) : [...(ex.tags||[]), tag] }; }));
  const toggleMuscle = (id, muscle) => setLocal(prev => prev.map(ex => { if (ex.id !== id) return ex; const has = ex.muscles?.includes(muscle); return { ...ex, muscles: has ? (ex.muscles||[]).filter(m => m !== muscle) : [...(ex.muscles||[]), muscle] }; }));

  return (
    <div className="screen">
      <div className="view-header">
        <button className="icon-btn" onClick={onBack}>←</button>
        <h1 className="view-title">種目編集</h1>
        <button className="save-small-btn" onClick={() => onSave(local)}>保存</button>
      </div>
      <div className="tag-tabs small">
        {["A","B","C"].map(t => <button key={t} className={`tag-tab ${activeTag === t ? "active" : ""}`} style={activeTag === t ? { "--tc": TAG_COLORS[t] } : {}} onClick={() => setActiveTag(t)}><span className="tag-tab-label">Day {t}</span></button>)}
      </div>
      <div className="edit-list">
        {filtered.map(ex => (
          <div key={ex.id} className="edit-card">
            <div className="edit-row">
              <input className="edit-name-input" placeholder="種目名" value={ex.name} onChange={e => update(ex.id, "name", e.target.value)} />
              <button className="preset-btn" onClick={() => setShowPreset(showPreset === ex.id ? null : ex.id)}>プリセット</button>
              <button className="remove-btn" onClick={() => remove(ex.id)}>✕</button>
            </div>
            {showPreset === ex.id && (
              <div className="preset-list">
                {PRESETS.map((p, i) => (
                  <button key={i} className="preset-item" onClick={() => applyPreset(ex.id, p)}>
                    <div className="preset-item-name">{p.name}</div>
                    <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: 3 }}>
                      {p.muscles.map(m => { const mg = MUSCLE_GROUPS[m]; return mg ? <span key={m} style={{ fontSize: 8, padding: "1px 5px", borderRadius: 8, background: mg.color+"22", color: mg.color, border: `1px solid ${mg.color}44` }}>{mg.label}</span> : null; })}
                    </div>
                  </button>
                ))}
              </div>
            )}
            <div style={{ marginBottom: 10 }}>
              <div className="edit-label" style={{ marginBottom: 6 }}>効く部位</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {Object.entries(MUSCLE_GROUPS).map(([key, mg]) => {
                  const on = ex.muscles?.includes(key);
                  return <button key={key} onClick={() => toggleMuscle(ex.id, key)} style={{ fontSize: 10, padding: "3px 8px", borderRadius: 10, cursor: "pointer", background: on ? mg.color+"22" : "#1a1a1a", border: `1px solid ${on ? mg.color : "#2a2a2a"}`, color: on ? mg.color : "#555", transition: "all 0.15s" }}>{mg.label}</button>;
                })}
              </div>
            </div>
            <div className="edit-row edit-meta-row">
              <div className="edit-field"><label className="edit-label">rep</label><input type="number" inputMode="numeric" className="edit-num" value={ex.targetReps} onChange={e => update(ex.id, "targetReps", +e.target.value)} /></div>
              <div className="edit-field"><label className="edit-label">set</label><input type="number" inputMode="numeric" className="edit-num" value={ex.targetSets} onChange={e => update(ex.id, "targetSets", +e.target.value)} /></div>
              <div className="edit-field"><label className="edit-label">両側</label><input type="checkbox" checked={ex.bilateral} onChange={e => update(ex.id, "bilateral", e.target.checked)} /></div>
              <div className="edit-field"><label className="edit-label">タグ</label><div className="tag-checks">{["A","B","C"].map(t => <button key={t} className={`tag-check ${ex.tags?.includes(t) ? "on" : ""}`} style={ex.tags?.includes(t) ? { background: TAG_COLORS[t], borderColor: TAG_COLORS[t], color: "#000" } : {}} onClick={() => toggleTag(ex.id, t)}>{t}</button>)}</div></div>
            </div>
          </div>
        ))}
        <button className="add-ex-btn" onClick={addEx}>+ 種目を追加</button>
      </div>
    </div>
  );
}

// ── ROOT ───────────────────────────────────────────────────────────────────
export default function App() {
  const [exercises, setExercises] = useState(() => ld("wt_ex4", DEFAULT_EXERCISES));
  const [logs, setLogs] = useState(() => ld("wt_logs4", []));
  const [goals, setGoals] = useState(() => ld("wt_goals4", {}));
  const [screen, setScreen] = useState("home");
  const [sessionExIds, setSessionExIds] = useState([]);
  const [toast, setToast] = useState(null);
  const [showPlateauPopup, setShowPlateauPopup] = useState(false);

  const showToast = msg => { setToast(msg); setTimeout(() => setToast(null), 2500); };

  const handleFinish = (log) => {
    const next = [...logs, log]; setLogs(next); sv("wt_logs4", next);
    showToast("記録しました 💪"); setScreen("home");
  };
  const handleSaveExercises = (exs) => { setExercises(exs); sv("wt_ex4", exs); showToast("種目を更新しました ✓"); setScreen("home"); };
  const handleSaveGoals = (g) => { setGoals(g); sv("wt_goals4", g); };

  const stats = useMemo(() => computeStats(exercises, logs), [exercises, logs]);

  return (
    <div className="app">
      <style>{CSS}</style>
      {toast && <div className="toast">{toast}</div>}
      {showPlateauPopup && (
        <PlateauPopup
          alerts={stats.plateauAlerts}
          exercises={exercises}
          onClose={() => setShowPlateauPopup(false)}
        />
      )}
      {screen === "home" && <HomeScreen exercises={exercises} logs={logs} goals={goals} onStartSession={ids => { setSessionExIds(ids); setScreen("workout"); }} onHistory={() => setScreen("history")} onGraph={() => setScreen("graph")} onMyPage={() => setScreen("mypage")} onEdit={() => setScreen("edit")} />}
      {screen === "workout" && <WorkoutScreen exercises={exercises} sessionExIds={sessionExIds} logs={logs} onFinish={handleFinish} onBack={() => setScreen("home")} />}
      {screen === "history" && <HistoryScreen logs={logs} exercises={exercises} onBack={() => setScreen("home")} />}
      {screen === "graph" && <GraphScreen exercises={exercises} logs={logs} onBack={() => setScreen("home")} />}
      {screen === "mypage" && <MyPageScreen exercises={exercises} logs={logs} goals={goals} onSaveGoals={handleSaveGoals} onBack={() => setScreen("home")} onShowPlateauAlert={() => setShowPlateauPopup(true)} />}
      {screen === "edit" && <EditScreen exercises={exercises} onSave={handleSaveExercises} onBack={() => setScreen("home")} />}
    </div>
  );
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Noto+Sans+JP:wght@400;500;700&display=swap');
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
.app { font-family: 'Noto Sans JP', sans-serif; background: #0a0a0a; color: #f0f0f0; min-height: 100vh; max-width: 430px; margin: 0 auto; }
.screen { min-height: 100vh; padding-bottom: 88px; }
.home-header { padding: 40px 20px 16px; }
.logo { font-family: 'Bebas Neue', cursive; font-size: 52px; letter-spacing: 10px; line-height: 1; }
.logo-sub { font-size: 11px; color: #444; letter-spacing: 2px; margin-top: 2px; }
.streak-badge { font-size: 12px; color: #E8A02A; background: #1a1400; border: 1px solid #3a2a00; padding: 4px 10px; border-radius: 20px; white-space: nowrap; }
.mypage-btn { font-size: 11px; color: #888; background: none; border: 1px solid #2a2a2a; padding: 4px 10px; border-radius: 8px; cursor: pointer; font-family: 'Noto Sans JP', sans-serif; }

.plateau-mini-banner { margin: 0 16px 4px; background: #110d00; border: 1px solid #3a2a00; border-radius: 10px; padding: 10px 14px; display: flex; align-items: center; gap: 10px; cursor: pointer; font-size: 12px; color: #E8A02A; }

.tag-tabs { display: flex; gap: 8px; padding: 12px 16px; }
.tag-tabs.small { padding: 8px 16px; }
.tag-tab { flex: 1; background: #111; border: 1px solid #1e1e1e; color: #555; padding: 12px 8px 10px; border-radius: 10px; cursor: pointer; transition: all 0.15s; display: flex; flex-direction: column; align-items: center; gap: 3px; }
.tag-tab.active { background: color-mix(in srgb, var(--tc) 12%, #111); border-color: var(--tc); color: var(--tc); }
.tag-tab-label { font-family: 'Bebas Neue', cursive; font-size: 20px; letter-spacing: 2px; line-height: 1; }
.tag-tabs.small .tag-tab-label { font-size: 16px; }
.tag-tab-theme { font-size: 9px; letter-spacing: 0.5px; opacity: 0.8; }

.ex-cards { padding: 8px 16px; display: flex; flex-direction: column; gap: 8px; }
.ex-card { background: #111; border: 1px solid #1e1e1e; border-radius: 10px; padding: 16px 16px 16px 20px; display: flex; align-items: stretch; position: relative; overflow: hidden; }
.ex-card-accent-bar { position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: var(--accent); border-radius: 3px 0 0 3px; }
.ex-card-left { flex: 1; }
.ex-card-name { font-size: 15px; font-weight: 500; color: #e8e8e8; line-height: 1.3; }
.ex-card-meta { font-size: 11px; color: #555; }
.bilateral-tag { font-size: 10px; background: #1a1a1a; border: 1px solid #2a2a2a; color: #666; padding: 1px 6px; border-radius: 10px; margin-left: 6px; }
.ex-card-last { font-size: 11px; color: #444; margin-top: 3px; }

.start-wrap { padding: 12px 16px 0; }
.start-btn { width: 100%; background: color-mix(in srgb, var(--accent) 15%, #111); border: 1px solid var(--accent); color: var(--accent); padding: 16px; border-radius: 12px; font-size: 15px; font-weight: 700; font-family: 'Noto Sans JP', sans-serif; cursor: pointer; letter-spacing: 1px; transition: all 0.15s; }

.bottom-nav { position: fixed; bottom: 0; left: 50%; transform: translateX(-50%); width: 100%; max-width: 430px; background: #0d0d0d; border-top: 1px solid #1a1a1a; display: flex; padding: 10px 12px 24px; gap: 6px; }
.nav-btn { flex: 1; background: #111; border: 1px solid #1e1e1e; color: #777; padding: 10px 4px; border-radius: 10px; font-size: 10px; font-family: 'Noto Sans JP', sans-serif; cursor: pointer; }

.workout-header { display: flex; align-items: flex-start; justify-content: space-between; padding: 20px 16px 12px; }
.workout-header-center { flex: 1; text-align: center; }
.workout-title { font-size: 15px; font-weight: 700; color: #f0f0f0; line-height: 1.3; }
.workout-sub { font-size: 11px; color: #555; margin-top: 6px; }
.progress-bar-wrap { height: 2px; background: #1a1a1a; margin: 0 16px; }
.progress-bar-fill { height: 100%; background: var(--accent); transition: width 0.3s ease; }
.ex-nav { display: flex; gap: 6px; padding: 12px 16px; overflow-x: auto; scrollbar-width: none; }
.ex-nav::-webkit-scrollbar { display: none; }
.ex-dot { flex-shrink: 0; background: #111; border: 1px solid #2a2a2a; color: #666; padding: 6px 12px; border-radius: 20px; font-size: 10px; font-family: 'Noto Sans JP', sans-serif; cursor: pointer; white-space: nowrap; }
.ex-dot.active { color: #000; }
.sets-area { padding: 0 16px; }
.sets-meta { display: flex; align-items: center; gap: 8px; margin-bottom: 14px; }
.sets-target { font-size: 11px; color: #555; }
.sets-list { display: flex; flex-direction: column; gap: 8px; }
.bilateral-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.side-head { font-family: 'Bebas Neue', cursive; font-size: 20px; letter-spacing: 2px; margin-bottom: 8px; }
.set-row { background: #111; border: 1px solid #1e1e1e; border-radius: 10px; padding: 10px 12px; margin-bottom: 6px; transition: all 0.15s; }
.set-row.done { border-color: color-mix(in srgb, var(--accent) 30%, transparent); background: color-mix(in srgb, var(--accent) 6%, #111); }
.set-row-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.set-num { font-family: 'Bebas Neue', cursive; font-size: 12px; color: #444; letter-spacing: 1px; }
.prev-hint { font-size: 10px; color: #3a6a3a; }
.set-inputs { display: flex; align-items: center; gap: 6px; }
.input-group { display: flex; align-items: baseline; gap: 3px; }
.set-input { width: 54px; background: #1a1a1a; border: 1px solid #2a2a2a; color: #f0f0f0; padding: 8px 4px; border-radius: 6px; font-size: 17px; text-align: center; font-family: 'Noto Sans JP', sans-serif; -moz-appearance: textfield; }
.set-input::-webkit-outer-spin-button, .set-input::-webkit-inner-spin-button { -webkit-appearance: none; }
.set-input:focus { outline: none; border-color: var(--accent); }
.input-unit { font-size: 10px; color: #555; }
.input-sep { font-size: 14px; color: #333; }
.done-btn { width: 36px; height: 36px; border-radius: 8px; border: 1px solid #2a2a2a; background: #1a1a1a; color: #333; font-size: 15px; cursor: pointer; transition: all 0.15s; margin-left: auto; }
.done-btn.active { background: color-mix(in srgb, var(--accent) 20%, #111); border-color: var(--accent); color: var(--accent); }
.add-set-btn { width: 100%; background: none; border: 1px dashed #222; color: #444; padding: 7px; border-radius: 8px; font-size: 11px; font-family: 'Noto Sans JP', sans-serif; cursor: pointer; margin-top: 2px; }
.workout-footer { position: fixed; bottom: 0; left: 50%; transform: translateX(-50%); width: 100%; max-width: 430px; background: #0d0d0d; border-top: 1px solid #1a1a1a; padding: 12px 16px 28px; }
.next-btn { width: 100%; background: #1a1a1a; border: 1px solid #2a2a2a; color: #f0f0f0; padding: 15px; border-radius: 12px; font-size: 15px; font-weight: 700; font-family: 'Noto Sans JP', sans-serif; cursor: pointer; }
.save-btn { width: 100%; background: var(--accent); border: none; color: #000; padding: 15px; border-radius: 12px; font-size: 15px; font-weight: 700; font-family: 'Noto Sans JP', sans-serif; cursor: pointer; }

.view-header { display: flex; align-items: center; gap: 12px; padding: 20px 16px; border-bottom: 1px solid #1a1a1a; }
.view-title { font-family: 'Bebas Neue', cursive; font-size: 28px; letter-spacing: 4px; flex: 1; }
.icon-btn { background: none; border: 1px solid #2a2a2a; color: #aaa; width: 36px; height: 36px; border-radius: 8px; font-size: 16px; cursor: pointer; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }

.section-label { font-size: 10px; color: #555; letter-spacing: 2px; text-transform: uppercase; margin-bottom: 10px; }
.stats-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 16px; }
.stat-card { background: #111; border: 1px solid #1e1e1e; border-radius: 12px; padding: 16px; }
.stat-card.stat-accent { border-color: #3a2a00; background: #110d00; }
.stat-value { font-family: 'Bebas Neue', cursive; font-size: 36px; color: #f0f0f0; line-height: 1; }
.stat-card.stat-accent .stat-value { color: #E8A02A; }
.stat-label { font-size: 10px; color: #555; margin-top: 4px; }

.plateau-banner { margin: 0 16px 12px; background: #110d00; border: 1px solid #3a2a00; border-radius: 12px; padding: 14px 16px; display: flex; align-items: center; gap: 12px; cursor: pointer; }
.plateau-banner-icon { font-size: 20px; }
.plateau-banner-text { flex: 1; }
.plateau-banner-title { font-size: 13px; font-weight: 700; color: #E8A02A; }
.plateau-banner-sub { font-size: 11px; color: #666; margin-top: 2px; }
.plateau-banner-arrow { color: #E8A02A; font-size: 16px; }

.goal-card { background: #111; border: 1px solid #1e1e1e; border-radius: 12px; padding: 16px; border-left: 3px solid var(--accent); }
.goal-card-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; }
.goal-card-left { flex: 1; }
.goal-ex-name { font-size: 14px; font-weight: 500; color: #e8e8e8; line-height: 1.3; }
.goal-edit-btn { font-size: 10px; color: #888; background: #1a1a1a; border: 1px solid #2a2a2a; padding: 5px 10px; border-radius: 8px; cursor: pointer; font-family: 'Noto Sans JP', sans-serif; white-space: nowrap; flex-shrink: 0; margin-left: 10px; }
.goal-weights { display: flex; align-items: center; gap: 12px; }
.goal-weight-item { text-align: center; }
.goal-weight-val { font-family: 'Bebas Neue', cursive; font-size: 26px; color: #f0f0f0; line-height: 1; }
.goal-weight-label { font-size: 10px; color: #555; margin-top: 2px; }
.goal-arrow { color: #333; font-size: 18px; flex: 1; text-align: center; }
.goal-input { width: 70px; background: #1a1a1a; border: 1px solid var(--accent); color: #f0f0f0; padding: 6px 8px; border-radius: 6px; font-size: 20px; text-align: center; font-family: 'Bebas Neue', cursive; -moz-appearance: textfield; }
.goal-input::-webkit-outer-spin-button, .goal-input::-webkit-inner-spin-button { -webkit-appearance: none; }
.goal-input:focus { outline: none; }
.progress-track { height: 4px; background: #1e1e1e; border-radius: 4px; overflow: hidden; }
.progress-fill { height: 100%; border-radius: 4px; transition: width 0.5s ease; }

.popup-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.8); z-index: 100; display: flex; align-items: flex-end; justify-content: center; }
.popup-card { background: #111; border: 1px solid #2a2a2a; border-radius: 20px 20px 0 0; width: 100%; max-width: 430px; max-height: 80vh; overflow-y: auto; padding: 0 0 32px; }
.popup-header { display: flex; align-items: flex-start; gap: 12px; padding: 20px 20px 16px; border-bottom: 1px solid #1e1e1e; position: sticky; top: 0; background: #111; }
.popup-icon { font-size: 22px; }
.popup-title { font-size: 16px; font-weight: 700; color: #E8A02A; }
.popup-sub { font-size: 11px; color: #666; margin-top: 3px; }
.popup-close { margin-left: auto; background: none; border: 1px solid #2a2a2a; color: #888; width: 30px; height: 30px; border-radius: 8px; cursor: pointer; font-size: 12px; flex-shrink: 0; }
.popup-body { padding: 16px 20px; display: flex; flex-direction: column; gap: 16px; }
.popup-alert-item { border-bottom: 1px solid #1a1a1a; padding-bottom: 16px; }
.popup-alert-item:last-child { border-bottom: none; padding-bottom: 0; }
.popup-ex-name { font-size: 14px; font-weight: 500; color: #e0e0e0; margin-bottom: 6px; }
.popup-alts { display: flex; flex-direction: column; gap: 8px; margin-top: 10px; }
.popup-alt { display: flex; gap: 10px; background: #1a1a1a; border-radius: 8px; padding: 10px 12px; }
.popup-alt-arrow { color: #E8A02A; font-size: 14px; flex-shrink: 0; margin-top: 1px; }
.popup-alt-name { font-size: 12px; font-weight: 500; color: #e0e0e0; margin-bottom: 2px; }
.popup-alt-reason { font-size: 10px; color: #666; }
.popup-dismiss { width: calc(100% - 40px); margin: 0 20px; background: #1a1a1a; border: 1px solid #2a2a2a; color: #aaa; padding: 14px; border-radius: 12px; font-size: 14px; font-family: 'Noto Sans JP', sans-serif; cursor: pointer; }

.chart-card { background: #111; border: 1px solid #1e1e1e; border-radius: 12px; padding: 16px 8px 12px; margin-bottom: 10px; }
.chart-title { font-size: 11px; color: #666; margin-bottom: 8px; padding-left: 12px; letter-spacing: 1px; }
.ex-select { width: 100%; background: #111; border: 1px solid #2a2a2a; color: #f0f0f0; padding: 10px 12px; border-radius: 8px; font-size: 13px; font-family: 'Noto Sans JP', sans-serif; margin-bottom: 8px; appearance: none; cursor: pointer; }

.log-list { padding: 12px 16px; display: flex; flex-direction: column; gap: 12px; }
.log-card { background: #111; border: 1px solid #1e1e1e; border-radius: 10px; padding: 16px; }
.log-date-row { font-size: 11px; color: #555; margin-bottom: 12px; letter-spacing: 1px; }
.log-ex { margin-bottom: 10px; padding-left: 10px; border-left: 2px solid var(--accent); }
.log-ex-name { font-size: 12px; font-weight: 500; color: #aaa; margin-bottom: 4px; }
.log-sets-row, .log-side-row { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; }
.log-sides { display: flex; flex-direction: column; gap: 4px; }
.log-side-label { font-size: 10px; color: #555; min-width: 18px; }
.log-chip { font-size: 10px; background: #1a1a1a; border: 1px solid #2a2a2a; color: #777; padding: 2px 8px; border-radius: 10px; }

.edit-list { padding: 8px 16px; }
.edit-card { background: #111; border: 1px solid #1e1e1e; border-radius: 10px; padding: 14px; margin-bottom: 8px; }
.edit-row { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
.edit-row:last-child { margin-bottom: 0; }
.edit-meta-row { flex-wrap: wrap; gap: 12px; }
.edit-name-input { flex: 1; background: #1a1a1a; border: 1px solid #2a2a2a; color: #f0f0f0; padding: 9px 12px; border-radius: 8px; font-size: 14px; font-family: 'Noto Sans JP', sans-serif; min-width: 0; }
.edit-name-input:focus { outline: none; border-color: #444; }
.preset-btn { background: #1a1a1a; border: 1px solid #2a2a2a; color: #aaa; padding: 8px 10px; border-radius: 8px; font-size: 10px; font-family: 'Noto Sans JP', sans-serif; cursor: pointer; white-space: nowrap; flex-shrink: 0; }
.preset-list { background: #0d0d0d; border: 1px solid #2a2a2a; border-radius: 10px; margin-bottom: 10px; max-height: 200px; overflow-y: auto; }
.preset-item { width: 100%; background: none; border: none; border-bottom: 1px solid #1a1a1a; color: #e0e0e0; padding: 10px 14px; text-align: left; cursor: pointer; font-family: 'Noto Sans JP', sans-serif; }
.preset-item:last-child { border-bottom: none; }
.preset-item-name { font-size: 12px; font-weight: 500; }
.edit-field { display: flex; flex-direction: column; gap: 4px; align-items: center; }
.edit-label { font-size: 10px; color: #555; }
.edit-num { width: 52px; background: #1a1a1a; border: 1px solid #2a2a2a; color: #f0f0f0; padding: 7px 6px; border-radius: 6px; font-size: 14px; text-align: center; font-family: 'Noto Sans JP', sans-serif; -moz-appearance: textfield; }
.edit-num::-webkit-outer-spin-button, .edit-num::-webkit-inner-spin-button { -webkit-appearance: none; }
.remove-btn { background: none; border: 1px solid #3a1a1a; color: #7a4a4a; width: 32px; height: 32px; border-radius: 6px; cursor: pointer; font-size: 11px; flex-shrink: 0; }
.tag-checks { display: flex; gap: 4px; }
.tag-check { width: 24px; height: 24px; border-radius: 4px; border: 1px solid #2a2a2a; background: #1a1a1a; color: #555; font-size: 10px; font-weight: 700; cursor: pointer; }
.add-ex-btn { width: 100%; background: none; border: 1px dashed #2a2a2a; color: #555; padding: 13px; border-radius: 10px; font-size: 13px; font-family: 'Noto Sans JP', sans-serif; cursor: pointer; margin-top: 4px; }
.save-small-btn { background: #f0f0f0; border: none; color: #000; padding: 8px 16px; border-radius: 8px; font-size: 12px; font-family: 'Noto Sans JP', sans-serif; font-weight: 700; cursor: pointer; }

.empty-msg { color: #444; font-size: 13px; text-align: center; padding: 40px 0; }
.toast { position: fixed; bottom: 100px; left: 50%; transform: translateX(-50%); background: #1a1a1a; border: 1px solid #333; color: #f0f0f0; padding: 10px 20px; border-radius: 20px; font-size: 13px; z-index: 200; white-space: nowrap; animation: fadeUp 2.5s ease forwards; }
@keyframes fadeUp { 0% { opacity: 0; transform: translateX(-50%) translateY(8px); } 15% { opacity: 1; transform: translateX(-50%) translateY(0); } 70% { opacity: 1; } 100% { opacity: 0; } }
`;
