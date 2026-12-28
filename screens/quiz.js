// screens/quiz.js: Modern Quiz & Exam Redesign based on pen.dev UI
import { QUESTIONS, TOPICS } from '../data.js';
import { state, showToast } from '../app.js';
import { audioPlayer } from './audio_player.js';
import { footnoteHtml } from './glossary.js';

let keyHandler = null;
let timerInterval = null;

// Acak urutan soal (Fisher-Yates) tanpa mengubah data aslinya, supaya
// tiap sesi Latihan per kategori mulai dengan urutan yang berbeda.
function shuffleQuestions(list) {
  const shuffled = [...list];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// Acak urutan pilihan jawaban satu soal (Fisher-Yates atas indeksnya),
// mengembalikan salinan soal dengan `jawaban` menunjuk posisi baru teks
// yang sama. Dipanggil sekali per soal di awal sesi, jadi urutan pilihan
// tidak berubah saat re-render (memilih jawaban, feedback, dsb).
function shuffleOptions(q) {
  const order = shuffleQuestions(q.pilihan.map((_, i) => i));
  return {
    ...q,
    pilihan: order.map(i => q.pilihan[i]),
    jawaban: order.indexOf(q.jawaban),
  };
}

export function renderQuiz(container, topicId) {
  let topic = TOPICS.find(t => t.id === topicId);
  let questions = [];

  if (topicId === 'custom') {
    const rawIds = sessionStorage.getItem('odoopro_custom_pool');
    if (rawIds) {
      try {
        const ids = JSON.parse(rawIds);
        questions = QUESTIONS.filter(q => ids.includes(q.id));
        topic = { id: 'custom', nama: 'Latihan Soal Terpilih' };
      } catch (e) {}
    }
  } else {
    // Diacak sekali di awal sesi; urutan tetap sama selama sesi berjalan.
    questions = shuffleQuestions(QUESTIONS.filter(q => q.topic === topicId));
  }

  // Urutan pilihan jawaban juga diacak sekali di awal sesi (termasuk
  // pool custom; urutan soalnya sendiri tidak diubah untuk custom).
  questions = questions.map(shuffleOptions);

  if (!topic || questions.length === 0) {
    container.innerHTML = `
      <div class="app-container empty-state">
        <p>Topik atau soal latihan tidak ditemukan.</p>
        <a href="#topics" class="btn btn-primary" style="margin-top:var(--space-4);">Kembali ke Daftar Topik</a>
      </div>
    `;
    return;
  }

  let idx = 0;
  let selected = null;
  let submitted = false;
  let score = 0; // jumlah benar
  let wrong = 0; // jumlah salah (dulu tidak dicatat, hasil menampilkan 0)
  const answers = [];
  let confidence = null;
  let isBookmarked = false;
  let audioUnsubs = [];
  const startedAt = Date.now();
  const total = questions.length;

  function render() {
    audioUnsubs.forEach(unsub => unsub());
    audioUnsubs = [];
    const q = questions[idx];
    const pct = Math.round(((idx + 1) / total) * 100);
    const answeredCount = idx + (submitted ? 1 : 0);

    // Generate 12-segment progress bar
    const segmentCount = 12;
    const activeSegment = Math.floor((idx / total) * segmentCount);
    let segmentsHtml = '';
    for (let s = 0; s < segmentCount; s++) {
      let cls = 'progress-segment';
      if (s < activeSegment) cls += ' done';
      else if (s === activeSegment) cls += ' current';
      segmentsHtml += `<div class="${cls}"></div>`;
    }


    container.innerHTML = `
      <div class="app-container quiz-app-container">
        <!-- Top Quiz Header -->
        <div class="quiz-pro-header">
          <a href="#topics" class="quiz-back-btn" aria-label="Kembali ke Topik">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="15 18 9 12 15 6"/></svg>
          </a>
          <div class="quiz-header-title-wrap">
            <div class="quiz-main-title">Ujian Sertifikasi Odoo 19</div>
            <div class="quiz-sub-title">${topic.nama}</div>
          </div>
          <div class="quiz-timer-pill" id="quiz-timer">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            <span id="quiz-timer-value">00:00</span>
          </div>
        </div>

        <!-- 12-Segment Progress Bar -->
        <div class="segmented-progress-wrap">
          <div class="segments-row">
            ${segmentsHtml}
          </div>
          <div class="progress-meta-row">
            <span class="pm-left">Soal ${idx + 1} dari ${total}</span>
            <span class="pm-right">${answeredCount} terjawab · ${pct}% selesai</span>
          </div>
        </div>

        <!-- Question Card -->
        <div class="question-pro-card">
          <div class="qc-tags-row">
            <div class="qc-tag-group">
              <span class="qc-chip qc-chip-type">${topic.nama}</span>
            </div>
            <button class="qc-bookmark-btn ${isBookmarked ? 'active' : ''}" id="btn-bookmark" aria-label="Tandai Soal">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="${isBookmarked ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="m19 21-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
            </button>
          </div>

          <h2 class="qc-question-text">${q.soal}</h2>
          ${footnoteHtml(q)}

        </div>

        <!-- Options List -->
        <div class="pro-option-list" role="radiogroup" aria-label="Pilihan Jawaban">
          ${q.pilihan.map((opt, i) => {
            let cls = 'pro-option-item';
            let stateLabel = '';
            let isUserPick = selected === i;
            let isCorrectPick = submitted && i === q.jawaban;

            if (isUserPick) cls += ' selected';
            if (submitted) {
              if (i === q.jawaban) {
                cls += ' correct';
                stateLabel = 'Jawaban benar';
              } else if (isUserPick && i !== q.jawaban) {
                cls += ' wrong';
                stateLabel = 'Jawaban kamu';
              }
            }
            const badge = String.fromCharCode(65 + i);

            return `
              <button class="${cls}" data-idx="${i}" ${submitted ? 'disabled' : ''} aria-label="Opsi ${badge}: ${opt}">
                <div class="pro-option-badge">${badge}</div>
                <div class="pro-option-text-wrap">
                  <div class="pro-option-text">${opt}</div>
                  ${stateLabel ? `<div class="pro-option-state-label">${stateLabel}</div>` : ''}
                </div>
                <div class="pro-option-indicator" aria-hidden="true">
                  ${isCorrectPick ? `
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                  ` : isUserPick ? `
                    <div class="radio-inner-dot"></div>
                  ` : ''}
                </div>
              </button>
            `;
          }).join('')}
        </div>

        <!-- Submitted Feedback & References -->
        ${submitted ? `
          <div class="pro-feedback-card ${selected === q.jawaban ? 'correct' : 'wrong'}">
            <div class="pf-title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 8 12 12 14 14"/></svg>
              <span>${selected === q.jawaban ? 'Jawaban Kamu Benar!' : 'Jawaban Kurang Tepat'}</span>
            </div>
            ${q.penjelasan ? `<div class="pf-text">${q.penjelasan}</div>` : ''}

            ${q.referensi ? `
              <div class="pf-ref-box">
                <div class="pf-ref-label">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
                  <span>Referensi: ${q.referensi.topikSpesifik}</span>
                </div>
                <div class="pf-ref-actions">
                  <a href="${q.referensi.docsUrl}" target="_blank" rel="noopener noreferrer" class="ref-link-btn">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                    Baca Docs Odoo 19
                  </a>
                  <a href="${q.referensi.videoUrl}" target="_blank" rel="noopener noreferrer" class="ref-link-btn video">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                    Tonton Video
                  </a>
                </div>
              </div>
            ` : ''}
          </div>

          <!-- Confidence Rating Selector -->
          ${!confidence ? `
            <div class="confidence-pro-wrap">
              <div class="conf-header">
                <div class="conf-title">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
                  <span>Seberapa yakin kamu?</span>
                </div>
                <span class="conf-meta">Opsional</span>
              </div>
              <div class="confidence-3grid">
                <button class="conf-card conf-yakin" data-conf="yakin">
                  <div class="conf-icon">●</div>
                  <div class="conf-name">Yakin</div>
                </button>
                <button class="conf-card conf-ragu" data-conf="ragu">
                  <div class="conf-icon">◐</div>
                  <div class="conf-name">Ragu</div>
                </button>
                <button class="conf-card conf-tebak" data-conf="tebak">
                  <div class="conf-icon">○</div>
                  <div class="conf-name">Tebakan</div>
                </button>
              </div>
            </div>
          ` : ''}
        ` : ''}

        <!-- Audio Explanation Bar: only after answering, so it does not compete with the question -->
        ${submitted ? `
        <div class="quiz-mentor-audio-bar" id="btn-quiz-audio" data-qid="${q.id}">
          <button class="qma-play-btn" aria-label="${audioPlayer.currentQuestionId === q.id && audioPlayer.isPlaying ? 'Jeda Pembahasan Audio' : 'Putar Pembahasan Audio'}">
            ${audioPlayer.currentQuestionId === q.id && audioPlayer.isPlaying ? `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="4" width="4" height="16" rx="1"></rect>
              <rect x="14" y="4" width="4" height="16" rx="1"></rect>
            </svg>` : `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="6 3 20 12 6 21 6 3"></polygon>
            </svg>`}
          </button>
          <div class="qma-info">
            <div class="qma-title">Dengar penjelasan mentor</div>
            <div class="qma-waveform" aria-hidden="true">
              <span class="qma-dot on"></span>
              <span class="qma-dot on"></span>
              <span class="qma-dot on"></span>
              <span class="qma-dot on"></span>
              <span class="qma-dot on"></span>
              <span class="qma-dot off"></span>
              <span class="qma-dot off"></span>
              <span class="qma-dot off"></span>
              <span class="qma-dot off"></span>
              <span class="qma-dot off"></span>
              <span class="qma-dot off"></span>
            </div>
          </div>
          <div class="qma-duration">Audio</div>
        </div>
        ` : ''}

        <!-- Sticky Floating Footer -->
        <div class="quiz-sticky-footer">
          <div class="qf-btn-row">
            <button id="btn-flag-toggle" class="qf-flag-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>
              <span>Tandai</span>
            </button>

            ${!submitted ? `
              <button id="btn-submit" class="qf-primary-btn" ${selected === null ? 'disabled' : ''}>
                <span>Periksa Jawaban</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>
              </button>
            ` : `
              <button id="btn-next" class="qf-primary-btn ${!confidence ? 'btn-has-conf' : ''}">
                <span>${idx + 1 < total ? `Lanjut ke Soal ${idx + 2}` : 'Lihat Hasil Ujian'}</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>
              </button>
            `}
          </div>
          <div class="qf-caption">Jawaban tersimpan otomatis</div>
        </div>
      </div>
    `;

    // Hook events
    container.querySelector('#btn-bookmark')?.addEventListener('click', () => {
      isBookmarked = !isBookmarked;
      render();
      showToast(isBookmarked ? 'Soal ditandai untuk review' : 'Tanda dihapus', 'info');
    });

    const quizAudioBar = container.querySelector('#btn-quiz-audio');
    if (quizAudioBar) {
      const syncQuizAudioIcon = () => {
        const playingThis = audioPlayer.currentQuestionId === q.id && audioPlayer.isPlaying;
        const btn = quizAudioBar.querySelector('.qma-play-btn');
        if (!btn || !quizAudioBar.isConnected) return;
        btn.setAttribute('aria-label', playingThis ? 'Jeda Pembahasan Audio' : 'Putar Pembahasan Audio');
        btn.innerHTML = playingThis
          ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"></rect><rect x="14" y="4" width="4" height="16" rx="1"></rect></svg>'
          : '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 3 20 12 6 21 6 3"></polygon></svg>';
      };
      audioUnsubs = [audioPlayer.on('play', syncQuizAudioIcon), audioPlayer.on('pause', syncQuizAudioIcon)];
      quizAudioBar.addEventListener('click', () => {
        audioPlayer.toggleQuestion(q.id);
      });
    }

    container.querySelectorAll('.pro-option-item').forEach(btn => {
      btn.addEventListener('click', () => {
        if (submitted) return;
        selected = parseInt(btn.dataset.idx, 10);
        render();
      });
    });

    container.querySelector('#btn-submit')?.addEventListener('click', () => {
      if (selected === null) return;
      submitted = true;
      const isCorrect = selected === q.jawaban;
      if (isCorrect) score++; else wrong++;
      answers.push({ qId: q.id, topic: q.topic, isCorrect, selected });
      // Save immediately on submit; confidence is optional and must not
      // gate whether progress is recorded.
      state.saveAnswer(q.id, isCorrect, 'yakin');
      state.recordActivity();
      state.updateHeader();
      render();
    });

    container.querySelectorAll('.conf-card').forEach(btn => {
      btn.addEventListener('click', () => {
        confidence = btn.dataset.conf;
        state.updateConfidence(q.id, confidence);
        state.recordActivity();
        render();
      });
    });

    container.querySelector('#btn-next')?.addEventListener('click', goNext);
  }

  function goNext() {
    if (idx + 1 < total) {
      idx++;
      selected = null;
      submitted = false;
      confidence = null;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // Semua soal Latihan wajib dijawab sebelum lanjut, jadi tidak ada
      // yang dilewati: benar + salah = total.
      const skipped = total - score - wrong;
      const points = score - 0.5 * wrong;
      const pct = total > 0 ? Math.round((points / total) * 1000) / 10 : 0;
      // Durasi aktual sesi: dari soal pertama tampil sampai hasil dibuka,
      // termasuk waktu membaca feedback. Pace = durasi / soal dikerjakan
      // (semua soal di Latihan dikerjakan).
      const durationSec = Math.max(0, Math.round((Date.now() - startedAt) / 1000));
      const attempted = score + wrong;
      const paceSec = attempted > 0 ? Math.round(durationSec / attempted) : null;
      const prev = state.getHistory().find(h => h.mode === topic.nama);
      const prevDiffPct = prev && typeof prev.pct === 'number'
        ? Math.round((pct - prev.pct) * 10) / 10 : null;
      const topicScores = {};
      answers.forEach(a => {
        if (!topicScores[a.topic]) topicScores[a.topic] = { correct: 0, wrong: 0, skipped: 0, total: 0 };
        topicScores[a.topic].total++;
        if (a.isCorrect) topicScores[a.topic].correct++; else topicScores[a.topic].wrong++;
      });
      const result = {
        mode: topic.nama, score, wrong, skipped, points, total, pct,
        passed: pct >= 70, durationSec, attempted, paceSec, prevDiffPct,
        topicScores, answers, date: new Date().toISOString(),
      };
      state.addHistory({ mode: topic.nama, score, wrong, skipped, points, total, pct, durationSec, paceSec });
      state.updateHeader();
      sessionStorage.setItem('odoopro_last_result', JSON.stringify(result));
      if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
      if (keyHandler) { window.removeEventListener('keydown', keyHandler); keyHandler = null; }
      window.location.hash = '#hasil';
    }
  }

  // Keyboard accessibility
  if (keyHandler) window.removeEventListener('keydown', keyHandler);
  keyHandler = (e) => {
    if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
    if (!submitted) {
      const num = parseInt(e.key, 10);
      if (num >= 1 && num <= questions[idx].pilihan.length) {
        selected = num - 1;
        render();
      } else if (e.key === 'Enter' && selected !== null) {
        container.querySelector('#btn-submit')?.click();
      }
    } else {
      if (e.key === 'Enter' || e.code === 'Space') {
        goNext();
      }
      if (e.key === '1') { confidence = 'yakin'; state.updateConfidence(questions[idx].id, confidence); state.recordActivity(); render(); }
      if (e.key === '2') { confidence = 'ragu'; state.updateConfidence(questions[idx].id, confidence); state.recordActivity(); render(); }
      if (e.key === '3') { confidence = 'tebak'; state.updateConfidence(questions[idx].id, confidence); state.recordActivity(); render(); }
    }
  };
  window.addEventListener('keydown', keyHandler);
  render();
  if (timerInterval) clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    const el = container.querySelector('#quiz-timer-value');
    if (!el) { clearInterval(timerInterval); timerInterval = null; return; }
    const sec = Math.floor((Date.now() - startedAt) / 1000);
    el.textContent = String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
  }, 500);
}
