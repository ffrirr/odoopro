// screens/hasil.js: Exam & Quiz Diagnostic Report (Mobile & Desktop Widescreen)
// Semua angka di halaman ini dihitung dari hasil sesi aktual yang disimpan
// produsernya (screens/quiz.js untuk Latihan, screens/exam.js untuk
// simulasi) di sessionStorage 'odoopro_last_result'. Tidak ada angka contoh.
import { TOPICS, QUESTIONS } from '../data.js';

function fmtNum(n) {
  // 28 -> "28", 27.5 -> "27,5"
  return Number.isInteger(n) ? String(n) : String(n).replace('.', ',');
}

function fmtDuration(sec) {
  if (sec == null || !isFinite(sec)) return '—';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

export function renderHasil(container, params) {
  let last = null;
  try { last = JSON.parse(sessionStorage.getItem('odoopro_last_result') || 'null'); } catch (e) {}

  // Link lama membawa score/total di URL. Bila tidak cocok dengan hasil
  // tersimpan, hasil tersimpan itu milik sesi lain — jangan dicampur.
  const paramScore = params.get('score');
  const paramTotal = params.get('total');
  if (last && paramScore !== null && paramTotal !== null &&
      (parseInt(paramScore, 10) !== last.score || parseInt(paramTotal, 10) !== last.total)) {
    last = null;
  }

  const mode = params.get('mode') || last?.mode || 'Hasil';
  const total = last?.total ?? parseInt(paramTotal ?? '0', 10);
  const score = last?.score ?? parseInt(paramScore ?? '0', 10); // benar
  let wrong = last?.wrong ?? null;
  let skipped = last?.skipped ?? null;
  if (wrong === null && skipped === null) {
    // Hasil lama tanpa rincian: selisih total-benar adalah soal yang
    // tidak benar; tanpa data lain tidak bisa dipisah salah vs dilewati.
    wrong = Math.max(0, total - score);
    skipped = 0;
  } else {
    wrong = wrong ?? 0;
    // Soal yang tidak terhitung di mana pun = dilewati, supaya
    // benar + salah + dilewati selalu sama dengan total soal sesi.
    skipped = Math.max(0, total - score - wrong);
  }
  // Poin dan persen selalu dihitung ulang dari rincian, bukan dipercaya
  // dari nilai tersimpan: poin = benar - 0,5 × salah.
  const points = score - 0.5 * wrong;
  const pct = total > 0 ? Math.round((points / total) * 1000) / 10 : 0;

  const durationSec = last?.durationSec ?? null;
  const attempted = last?.attempted ?? null;
  const paceSec = last?.paceSec ??
    (durationSec != null && attempted > 0 ? Math.round(durationSec / attempted) : null);
  const prevDiffPct = last?.prevDiffPct ?? null;

  const answered = score + wrong;
  const accuracyPct = answered > 0 ? Math.round((score / answered) * 100) : null;

  const breakdown = last?.topicScores || {};
  const breakdownEntries = Object.entries(breakdown)
    .filter(([, stat]) => stat && stat.total > 0)
    .sort((a, b) => (a[1].correct / a[1].total) - (b[1].correct / b[1].total));
  const breakdownTotal = breakdownEntries.reduce((sum, [, s]) => sum + s.total, 0);
  const weakest = breakdownEntries.length > 0 ? breakdownEntries[0] : null;
  const weakestName = weakest
    ? (weakest[1].name || TOPICS.find(t => t.id === weakest[0])?.nama || weakest[0]) : null;
  const weakestPct = weakest ? Math.round((weakest[1].correct / weakest[1].total) * 100) : null;

  const answers = Array.isArray(last?.answers) ? last.answers : [];
  const mistakes = answers.filter(a => !a.isCorrect);
  const topMistakes = mistakes.slice(0, 3);
  const weakTopicNames = breakdownEntries
    .filter(([, s]) => (s.correct / s.total) < 0.7)
    .map(([tId, s]) => s.name || TOPICS.find(t => t.id === tId)?.nama || tId);

  const isPassed = pct >= 70;
  const statusColor = isPassed ? '#10B981' : '#EF4444';
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (Math.max(0, Math.min(100, pct)) / 100) * circumference;
  const resultDate = last?.date ? new Date(last.date) : new Date();

  const diffHtml = prevDiffPct === null
    ? '<div class="hasil-score-diff" style="color:var(--color-ink-3);">Belum ada hasil sebelumnya untuk mode ini</div>'
    : `<div class="hasil-score-diff" style="color:${prevDiffPct >= 0 ? '#10B981' : '#EF4444'};">
         ${prevDiffPct >= 0 ? '↗ +' : '↘ '}${fmtNum(prevDiffPct)}% vs hasil ${mode} sebelumnya
       </div>`;

  container.innerHTML = `
    <div class="app-container hasil-desktop-wrapper">
      <!-- Breadcrumb & Top Action Header -->
      <div class="hasil-header">
        <div class="hasil-breadcrumb">
          <span>Hasil</span>
          <span class="sep">›</span>
          <span class="curr">${mode}</span>
        </div>
        <div class="hasil-title-row">
          <div>
            <h1 class="hasil-main-title">Hasil ${mode}: Odoo 19 Functional</h1>
            <div class="hasil-meta-sub">
              <span>📅 ${resultDate.toLocaleDateString('id-ID', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              <span>•</span>
              <span>⏱️ Durasi: ${fmtDuration(durationSec)}</span>
              <span>•</span>
              <span>${total} soal</span>
            </div>
          </div>
          <div class="hasil-header-actions">
            <a href="#exam" class="btn-hasil-action">
              <span>🔄 Ulangi Ujian</span>
            </a>
            <button class="btn-hasil-action btn-pdf" id="btn-export-pdf">
              <span>📥 Export PDF</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Top Hero Row: Score Radial Gauge + 3 KPI Stat Cards -->
      <div class="hasil-hero-grid">
        <!-- Main Score Donut Card -->
        <div class="hasil-hero-score-card">
          <div class="hasil-donut-wrap">
            <svg class="hasil-donut-svg" viewBox="0 0 100 100">
              <circle class="donut-bg" cx="50" cy="50" r="45"></circle>
              <circle class="donut-fill" cx="50" cy="50" r="45" style="stroke-dasharray:${circumference};stroke-dashoffset:${strokeDashoffset};stroke:${statusColor};"></circle>
            </svg>
            <div class="donut-content">
              <div class="donut-pct">${fmtNum(pct)}%</div>
              <div class="donut-label">OVERALL SCORE</div>
            </div>
          </div>
          <div class="hasil-score-details">
            <div class="hasil-badge-pass ${isPassed ? 'passed' : 'failed'}">
              ${isPassed ? '✓ PASSED' : '✕ NEEDS PRACTICE'}
            </div>
            <div class="hasil-score-counts">
              ${fmtNum(points)} poin dari ${total} · ${score} benar · ${wrong} salah · ${skipped} dilewati
            </div>
            ${diffHtml}
            <div class="hasil-score-note">
              Aturan poin resmi: benar +1, salah -0,5, dilewati 0. Lulus minimal 70%.
            </div>
          </div>
        </div>

        <!-- 3 KPI Cards -->
        <div class="hasil-kpi-card">
          <div class="kpi-icon-wrap" style="color:#00D2D3;">⏱️</div>
          <div class="kpi-label">Avg Pace</div>
          <div class="kpi-val">${paceSec != null ? `${paceSec}s` : '—'} <span class="kpi-unit">/soal</span></div>
          <div class="kpi-sub">${paceSec != null
            ? `Durasi sesi ${fmtDuration(durationSec)} ÷ ${attempted} soal dikerjakan`
            : 'Durasi sesi tidak tercatat'}</div>
        </div>

        <div class="hasil-kpi-card">
          <div class="kpi-icon-wrap" style="color:#10B981;">🛡️</div>
          <div class="kpi-label">Akurasi Terjawab</div>
          <div class="kpi-val">${accuracyPct != null ? `${accuracyPct}%` : '—'}</div>
          <div class="kpi-sub">${answered > 0 ? `${score} benar dari ${answered} soal dijawab` : 'Tidak ada soal dijawab'}</div>
        </div>

        <div class="hasil-kpi-card">
          <div class="kpi-icon-wrap" style="color:#F59E0B;">⚠️</div>
          <div class="kpi-label">Weakest Domain</div>
          <div class="kpi-val" style="color:#F59E0B;font-size:1.15rem;">${weakest ? `${weakestName} ${weakestPct}%` : '—'}</div>
          <div class="kpi-sub">${weakest ? `${weakest[1].correct}/${weakest[1].total} benar di modul ini` : 'Tidak ada rincian per modul'}</div>
        </div>
      </div>

      <!-- Main Two-Column Body: Domain Progres + Mistake Recovery -->
      <div class="hasil-body-split">
        <!-- Left: Domain Progres Breakdown -->
        <div class="hasil-col-breakdown">
          <div class="hasil-card-container">
            <div class="hasil-card-header">
              <div>
                <h2 class="hasil-card-title">Domain Progres Breakdown</h2>
                <div class="hasil-card-sub">Benar per modul fungsional · ${breakdownTotal} soal</div>
              </div>
            </div>

            <div class="hasil-domain-list">
              ${breakdownEntries.length === 0
                ? '<p style="color:var(--color-ink-3);font-size:var(--text-sm);">Rincian per modul tidak tercatat untuk sesi ini.</p>'
                : breakdownEntries.map(([tId, stat]) => {
                const topicObj = TOPICS.find(t => t.id === tId);
                const name = stat.name || (topicObj ? topicObj.nama : tId);
                const topicPct = Math.round((stat.correct / stat.total) * 100);
                const isWeak = topicPct < 70;
                const color = topicPct >= 80 ? '#10B981' : topicPct >= 70 ? '#00D2D3' : '#F59E0B';

                return `
                  <div class="hasil-domain-row">
                    <div class="domain-info-row">
                      <div class="domain-title-wrap">
                        <span class="domain-dot" style="background:${color};"></span>
                        <span class="domain-name">${name}</span>
                        <span class="domain-fraction">${stat.correct}/${stat.total}</span>
                        ${isWeak ? '<span class="domain-weak-pill">Needs review</span>' : ''}
                      </div>
                      <div class="domain-score-wrap">
                        <span class="domain-pct">${topicPct}%</span>
                      </div>
                    </div>
                    <div class="progress-track" style="height:7px;background:rgba(255,255,255,0.06);">
                      <div class="progress-fill" style="width:${topicPct}%;background:${color};"></div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            ${weakest ? `
            <div class="hasil-pro-insight">
              <span class="insight-star">✨</span>
              <span>${mistakes.length === 0
                ? `Semua ${total} soal benar. Pertahankan dengan simulasi modul lain.`
                : `Modul terlemah sesi ini <strong>${weakestName}</strong> (${weakest[1].correct}/${weakest[1].total} benar) dari total ${mistakes.length} soal tidak benar — prioritaskan latihan modul itu.`}</span>
            </div>` : ''}
          </div>
        </div>

        <!-- Right: Mistake Analysis & Smart Recovery CTA -->
        <div class="hasil-col-recovery">
          <div class="hasil-card-container">
            <div class="hasil-card-header">
              <div>
                <h2 class="hasil-card-title">Mistake Analysis & Smart Recovery</h2>
                <div class="hasil-card-sub">${mistakes.length > 0
                  ? `${mistakes.length} soal tidak benar · menampilkan ${topMistakes.length} pertama`
                  : 'Tidak ada kesalahan di sesi ini'}</div>
              </div>
            </div>

            <div class="hasil-mistake-list">
              ${topMistakes.map(a => {
                const q = QUESTIONS.find(item => item.id === a.qId);
                const topicName = TOPICS.find(t => t.id === a.topic)?.nama || a.topic;
                const title = q ? q.soal : `Soal ${a.qId}`;
                const desc = a.skipped
                  ? 'Soal ini dilewati (0 poin).'
                  : (q?.penjelasan || 'Jawaban kurang tepat (-0,5 poin).');
                return `
              <div class="hasil-mistake-item">
                <div class="mistake-head">
                  <span class="mistake-id">${a.qId}</span>
                  <span class="mistake-title">${title.length > 90 ? title.slice(0, 90) + '…' : title}</span>
                  <span class="mistake-tag">${topicName}</span>
                </div>
                <div class="mistake-desc">${desc.length > 220 ? desc.slice(0, 220) + '…' : desc}</div>
                <div class="mistake-actions">
                  <a href="#quiz-${a.topic}" class="btn-mistake-tool">👁️ Latihan Modul Ini</a>
                  <a href="#audiobook" class="btn-mistake-tool">🎧 Audio Recap</a>
                </div>
              </div>`;
              }).join('')}
            </div>

            ${mistakes.length > 0 ? `
            <div class="hasil-recovery-cta-card">
              <div class="cta-badge">⚡ SMART RECOVERY</div>
              <div class="cta-title">Latihan Soal yang Salah / Ragu</div>
              <div class="cta-meta">Fokus: ${weakTopicNames.length > 0 ? weakTopicNames.join(' · ') : weakestName || mode}</div>
              <a href="#exam-play?mode=review" class="btn-start-recovery">
                Mulai Recovery Quiz Sekarang →
              </a>
            </div>` : ''}
          </div>
        </div>
      </div>
    </div>
  `;

  container.querySelector('#btn-export-pdf')?.addEventListener('click', () => {
    window.print();
  });
}
