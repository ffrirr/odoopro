// screens/progress.js: Detailed Progres Statistik, 12-Week Heatmap & Question Bank Explorer
import { QUESTIONS, TOPICS } from '../data.js';
import { state, showToast } from '../app.js';

export function renderProgress(container) {
  let activeFilter = 'ragu'; // 'all', 'yakin', 'ragu', 'salah', 'belum'
  let activeTopic = 'all';
  let searchQuery = '';
  let expandedId = null;

  function updateView() {
    const allState = state.getAll();
    const history = state.getHistory();
    const dueReviews = state.getDueReviews();

    let masteredCount = 0;
    let raguCount = 0;
    let salahCount = 0;
    let unattemptedCount = 0;

    QUESTIONS.forEach(q => {
      const s = allState[q.id];
      if (!s || s.attempts === 0) {
        unattemptedCount++;
      } else if (s.status === 'correct' && s.confidence === 'yakin') {
        masteredCount++;
      } else if (s.confidence === 'ragu') {
        raguCount++;
      } else {
        salahCount++;
      }
    });

    const attemptedCount = QUESTIONS.length - unattemptedCount;
    const correctCount = QUESTIONS.filter(q => allState[q.id]?.status === 'correct').length;
    const accuracyPct = attemptedCount > 0 ? Math.round((correctCount / attemptedCount) * 100) : 0;
    const streakDays = state.getStreak();

    // Filter questions list
    const filteredQuestions = QUESTIONS.filter(q => {
      const s = allState[q.id];
      
      if (activeFilter === 'yakin') {
        if (!s || s.attempts === 0 || s.status !== 'correct' || s.confidence !== 'yakin') return false;
      } else if (activeFilter === 'ragu') {
        if (!s || s.attempts === 0 || s.confidence !== 'ragu') return false;
      } else if (activeFilter === 'salah') {
        if (!s || s.attempts === 0 || (s.status === 'correct' && s.confidence === 'yakin') || s.confidence === 'ragu') return false;
      } else if (activeFilter === 'belum') {
        if (s && s.attempts > 0) return false;
      }

      if (activeTopic !== 'all' && q.topic !== activeTopic) return false;

      if (searchQuery.trim()) {
        const qText = (q.soal + ' ' + q.pilihan.join(' ') + ' ' + (q.referensi?.topikSpesifik || '')).toLowerCase();
        if (!qText.includes(searchQuery.toLowerCase())) return false;
      }

      return true;
    });


    container.innerHTML = `
      <div class="app-container progress-desktop-wrapper">
        <!-- Statistik Header -->
        <div class="analytics-header">
          <div class="analytics-title-group">
            <h1 class="analytics-main-title">Statistik & Kesiapan</h1>
            <p class="analytics-subtitle">Progres latihan dan kesiapanmu</p>
          </div>
          <div class="analytics-header-actions">
            <select class="analytics-select-range" aria-label="Rentang Waktu">
              <option>30 Hari Terakhir</option>
              <option>90 Hari Terakhir</option>
              <option>Sepanjang Masa</option>
            </select>
            <button class="btn-export-analytics" id="btn-export-analytics">
              📥 Export Laporan
            </button>
          </div>
        </div>

        <!-- Top 4 KPI Metric Cards -->
        <div class="analytics-kpi-grid">
          <div class="kpi-panel">
            <div class="kpi-panel-top">
              <span class="kpi-panel-label">Dikuasai</span>
              <span class="kpi-icon-trend" style="color:#10B981;">↗</span>
            </div>
            <div class="kpi-panel-val">${masteredCount}/${QUESTIONS.length}</div>
            <div class="kpi-panel-tag pass-prob">Benar dengan yakin</div>
          </div>

          <div class="kpi-panel">
            <div class="kpi-panel-top">
              <span class="kpi-panel-label">Hari Beruntun</span>
              <span class="kpi-icon-trend" style="color:#F59E0B;">🔥</span>
            </div>
            <div class="kpi-panel-val">${streakDays} Hari</div>
            <div class="kpi-panel-tag streak-tag">Dari aktivitasmu</div>
          </div>

          <div class="kpi-panel">
            <div class="kpi-panel-top">
              <span class="kpi-panel-label">Sudah Dikerjakan</span>
              <span class="kpi-icon-trend" style="color:#00D2D3;">✓</span>
            </div>
            <div class="kpi-panel-val">${attemptedCount}/${QUESTIONS.length}</div>
            <div class="kpi-panel-tag acc-tag">Akurasi: ${accuracyPct}%</div>
          </div>

          <div class="kpi-panel">
            <div class="kpi-panel-top">
              <span class="kpi-panel-label">Perlu Review</span>
              <span class="kpi-icon-trend" style="color:#A855F7;">⏱️</span>
            </div>
            <div class="kpi-panel-val">${dueReviews.length} soal</div>
            <div class="kpi-panel-tag time-tag">Jatuh tempo hari ini</div>
          </div>
        </div>

        <div class="analytics-split-layout">
          <div class="analytics-left-col">
            <div class="analytics-card">
              <h2 class="chart-box-title">Riwayat Simulasi Ujian</h2>
              <div class="chart-box-sub">Skor poin resmi: benar +1, salah -0,5, dilewati 0</div>
              ${history.length === 0 ? '<p style="margin-top:12px;color:var(--color-ink-3);">Belum ada simulasi selesai.</p>' :
                history.slice(0, 10).map(h => `<div style="display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--color-border);"><span>${h.mode}</span><strong>${h.pct}%</strong></div>`).join('')}
            </div>
          </div>
          <div class="analytics-right-col">
            <div class="analytics-card">
              <h2 class="chart-box-title">Progres per Topik</h2>
              <div class="chart-box-sub" style="margin-bottom:16px;">Soal dikerjakan dan akurasi aslimu</div>
              ${TOPICS.map(t => { const m = state.getTopicMastery(t.id); return `
                <div class="srs-domain-item">
                  <div class="srs-head"><span class="srs-name">${t.nama}</span><span class="srs-badge">${m.attempted}/${m.total}</span></div>
                  <div class="progress-track" style="height:6px;background:var(--color-paper-3);margin-top:6px;">
                    <div class="progress-fill" style="width:${m.completion}%;"></div>
                  </div>
                  <div class="srs-pct-label">${m.completion}% selesai · akurasi ${m.pct}%</div>
                </div>`; }).join('')}
            </div>
          </div>
        </div>

        <!-- Question Explorer & Bank Section -->
        <div class="analytics-card" style="margin-top:24px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:12px;">
            <div>
              <h2 class="chart-box-title">Bank Soal & Pengelompokan Penguasaan</h2>
              <div class="chart-box-sub">Telusuri seluruh ${QUESTIONS.length} soal sertifikasi Odoo 19</div>
            </div>
            ${filteredQuestions.length > 0 ? `
              <a href="#exam-play?mode=review" class="btn btn-primary" style="font-size:12px;padding:6px 14px;text-decoration:none;">
                ▶ Latih ${filteredQuestions.length} Soal Ini
              </a>
            ` : ''}
          </div>

          <!-- Filter Pills -->
          <div class="filter-pills" style="margin-bottom:16px;">
            <button class="filter-pill ${activeFilter === 'all' ? 'active' : ''}" data-filter="all">Semua (${QUESTIONS.length})</button>
            <button class="filter-pill pill-yakin ${activeFilter === 'yakin' ? 'active' : ''}" data-filter="yakin">🟢 Dikuasai (${masteredCount})</button>
            <button class="filter-pill pill-ragu ${activeFilter === 'ragu' ? 'active' : ''}" data-filter="ragu">🟡 Ragu (${raguCount})</button>
            <button class="filter-pill pill-salah ${activeFilter === 'salah' ? 'active' : ''}" data-filter="salah">🔴 Salah (${salahCount})</button>
            <button class="filter-pill ${activeFilter === 'belum' ? 'active' : ''}" data-filter="belum">⚪ Belum (${unattemptedCount})</button>
          </div>

          <!-- Questions List -->
          <div class="questions-explorer-list">
            ${filteredQuestions.slice(0, 15).map(q => {
              const s = allState[q.id];
              const isExpanded = expandedId === q.id;
              const topicObj = TOPICS.find(t => t.id === q.topic);
              const topicName = topicObj ? topicObj.nama : q.topic;
              const statusPill = s?.status === 'correct' && s?.confidence === 'yakin'
                ? '<span class="status-dot green"></span>'
                : s?.confidence === 'ragu'
                ? '<span class="status-dot yellow"></span>'
                : s?.attempts > 0
                ? '<span class="status-dot red"></span>'
                : '<span class="status-dot grey"></span>';

              return `
                <div class="q-explorer-item ${isExpanded ? 'expanded' : ''}" data-qid="${q.id}">
                  <div class="q-item-header">
                    ${statusPill}
                    <span class="q-item-num">#${q.id}</span>
                    <span class="q-item-title">${q.soal}</span>
                    <span class="q-item-topic">${topicName}</span>
                    <span class="q-expand-arrow">${isExpanded ? '▲' : '▼'}</span>
                  </div>
                  ${isExpanded ? `
                    <div class="q-item-body">
                      <div class="q-options-list">
                        ${q.pilihan.map((p, i) => `
                          <div class="q-opt ${i === q.jawaban ? 'correct' : ''}">
                            <span class="q-opt-key">${String.fromCharCode(65 + i)}.</span>
                            <span>${p}</span>
                            ${i === q.jawaban ? '<span class="correct-badge">✓ Kunci</span>' : ''}
                          </div>
                        `).join('')}
                      </div>
                      ${q.penjelasan ? `
                        <div class="q-explanation-box">
                          <strong>💡 Pembahasan:</strong> ${q.penjelasan}
                        </div>
                      ` : ''}
                    </div>
                  ` : ''}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    // Bind event listeners
    container.querySelectorAll('.filter-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        activeFilter = btn.dataset.filter;
        updateView();
      });
    });

    container.querySelectorAll('.q-item-header').forEach(header => {
      header.addEventListener('click', () => {
        const item = header.closest('.q-explorer-item');
        const qid = parseInt(item.dataset.qid, 10);
        expandedId = expandedId === qid ? null : qid;
        updateView();
      });
    });

    container.querySelector('#btn-export-analytics')?.addEventListener('click', () => {
      window.print();
    });
  }

  updateView();
}
