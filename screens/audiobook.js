// screens/audiobook.js: Redesigned Audio Box Studio with Natural Explainer Vocals
import { QUESTIONS, TOPICS } from '../data.js';
import { audioPlayer } from './audio_player.js';

let cleanupFn = null;

export function renderAudiobook(container, initialTopicId = 'all', initialQuestionId = null) {
  if (cleanupFn) {
    cleanupFn();
    cleanupFn = null;
  }

  let searchQuery = '';
  let selectedTopicId = initialTopicId || 'all';

  // Initialize playlist
  if (initialTopicId && initialTopicId !== audioPlayer.currentTopicId) {
    audioPlayer.setPlaylist(initialTopicId, initialQuestionId ? parseInt(initialQuestionId, 10) : null);
  } else if (initialQuestionId) {
    audioPlayer.playQuestion(parseInt(initialQuestionId, 10));
  } else if (!audioPlayer.currentQuestionId) {
    audioPlayer.setPlaylist('all', 1);
  }

  function getFilteredQuestions() {
    let list = QUESTIONS;
    if (selectedTopicId && selectedTopicId !== 'all') {
      list = list.filter(q => q.topic === selectedTopicId);
    }
    if (searchQuery.trim()) {
      const qLower = searchQuery.toLowerCase().trim();
      list = list.filter(q => 
        q.id.toString() === qLower ||
        q.soal.toLowerCase().includes(qLower) ||
        (q.penjelasan && q.penjelasan.toLowerCase().includes(qLower)) ||
        (q.pilihan && q.pilihan.some(p => p.toLowerCase().includes(qLower)))
      );
    }
    return list;
  }

  function render() {
    const s = audioPlayer.getState();
    const q = s.currentQuestion || QUESTIONS[0];
    const isPlaying = s.isPlaying;
    const filteredQuestions = getFilteredQuestions();
    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];

    // Topic counts for all categories
    const topicCounts = {
      all: QUESTIONS.length,
    };
    TOPICS.forEach(t => {
      topicCounts[t.id] = QUESTIONS.filter(q => q.topic === t.id).length;
    });

    container.innerHTML = `
      <div class="app-container mp3-studio-container">
        <!-- 1. Top Bar Navigation -->
        <header class="mp3-top-nav">
          <div class="mp3-nav-left">
            <a href="#dashboard" class="mp3-back-btn" aria-label="Kembali ke Beranda">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
              <span>Beranda</span>
            </a>
            <div class="mp3-header-meta">
              <span class="mp3-meta-tag">AUDIOBOOK STUDIO · LIVE TRANSCRIPT</span>
              <h1 class="mp3-page-title">Pustaka Audio Fungsional Odoo 19</h1>
            </div>
          </div>
          <div class="mp3-nav-right">
            <div class="vocal-explainer-badge" title="Vokal Penjelasan Alami & Jernih">
              <span class="vocal-icon">🎙️</span>
              <span class="vocal-text">Vokal: Gadis Neural (Natural Explainer) ✓</span>
            </div>
            <div class="mp3-hifi-pill">
              <span class="bitrate-dot"></span> 192kbps Hi-Fi
            </div>
          </div>
        </header>

        <!-- 2. Main Split Layout (Transcript & Playlist — Playback controlled via Floating Player) -->
        <div class="mp3-player-layout">
          
          <!-- LEFT COLUMN: Synchronized Transcript & Business Logic Lyrics Card -->
          <div class="mp3-player-deck">
            <div class="mp3-lyrics-card" data-qid="${q.id}">
              <div class="lyrics-card-head">
                <div class="lyrics-head-title">
                  <span class="lyrics-icon">📝</span>
                  <div>
                    <h3 class="lyrics-title">Live Transcript & Penjelasan Alur Bisnis Odoo 19</h3>
                    <div class="lyrics-sub">Narasi terjemahan dan logika akuntansi otomatis disinkronkan dengan floating audio player</div>
                  </div>
                </div>
                <a href="#quiz-${q.topic}" class="mp3-quiz-cta-link" title="Kerjakan soal ini di quiz interaktif">
                  ⚡ Uji Soal Ini di Quiz →
                </a>
              </div>

              <div class="lyrics-content-body">
                <div class="lyrics-question-box">
                  <span class="q-label">PERTANYAAN UJIAN RESMI:</span>
                  <p class="q-text">Soal #${q.id}: ${q.soal}</p>
                </div>

                <div class="lyrics-options-list">
                  <span class="opt-label">PILIHAN JAWABAN:</span>
                  ${q.pilihan.map((p, idx) => {
                    const isCorrect = idx === q.jawaban;
                    return `
                      <div class="lyrics-opt-item ${isCorrect ? 'correct-choice' : ''}">
                        <span class="lyrics-opt-badge">${letters[idx] || idx + 1}</span>
                        <span class="lyrics-opt-text">${p}</span>
                        ${isCorrect ? '<span class="lyrics-correct-tag">✓ KUNCI JAWABAN RESMI</span>' : ''}
                      </div>
                    `;
                  }).join('')}
                </div>

                <div class="lyrics-explanation-box">
                  <div class="exp-title">
                    <span>💡 PEMBAHASAN MENDALAM (VOKAL GADIS NEURAL):</span>
                  </div>
                  <p class="exp-text">${q.penjelasan}</p>
                </div>
              </div>
            </div>

          </div>

          <!-- RIGHT COLUMN: Interactive Playlist & Course Chapters Drawer -->
          <div class="mp3-playlist-deck">
            <div class="mp3-playlist-card">
              <div class="playlist-header">
                <div>
                  <h3 class="playlist-title">Daftar Putar MP3 Audio</h3>
                  <div class="playlist-sub">${filteredQuestions.length} pembahasan audio · 4.8 jam durasi vokal jernih</div>
                </div>
              </div>

              <!-- Quick Topic Filter Pills -->
              <div class="mp3-filter-pills-row">
                <button class="mp3-pill-btn ${selectedTopicId === 'all' ? 'active' : ''}" data-tid="all">
                  Semua (${topicCounts.all})
                </button>
                ${TOPICS.map(t => `
                  <button class="mp3-pill-btn ${selectedTopicId === t.id ? 'active' : ''}" data-tid="${t.id}">
                    ${t.nama} (${topicCounts[t.id] || 0})
                  </button>
                `).join('')}
              </div>

              <!-- Search Box -->
              <div class="mp3-search-bar">
                <span class="search-ico">🔍</span>
                <input type="text" id="mp3-search-input" class="mp3-search-input" placeholder="Cari materi atau nomor soal..." value="${searchQuery}">
                ${searchQuery ? '<button id="btn-clear-search" class="btn-clear">✕</button>' : ''}
              </div>

              <!-- Tracklist -->
              <div class="mp3-tracklist-scroll">
                ${filteredQuestions.length === 0 ? `
                  <div class="playlist-empty-state">
                    Tidak ada soal yang cocok dengan pencarian "<strong>${searchQuery}</strong>".
                  </div>
                ` : filteredQuestions.map((item, idx) => {
                  const isCurrent = item.id === q.id;
                  return `
                    <div class="mp3-track-row ${isCurrent ? 'active-track' : ''}" data-qid="${item.id}">
                      <div class="track-row-left">
                        ${isCurrent && isPlaying ? `
                          <div class="mini-eq-anim">
                            <span></span><span></span><span></span>
                          </div>
                        ` : isCurrent ? `
                          <span class="mini-play-icon">▶</span>
                        ` : `
                          <span class="track-num-txt">${(idx + 1).toString().padStart(2, '0')}</span>
                        `}
                      </div>
                      <div class="track-row-middle">
                        <div class="track-row-name">${item.soal}</div>
                        <div class="track-row-tags">
                          <span class="track-badge-topic">${item.topic}</span>
                          <span class="track-badge-id">#${item.id}</span>
                          ${isCurrent ? '<span class="now-playing-tag">SEDANG PUTAR</span>' : ''}
                        </div>
                      </div>
                      <div class="track-row-right">
                        <button class="track-play-btn" title="Putar Soal #${item.id}">
                          ${isCurrent && isPlaying ? '⏸' : '▶'}
                        </button>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>

              <!-- Key Takeaways Box at bottom of playlist -->
              <div class="mp3-takeaways-box">
                <div class="takeaways-title">💡 Cheat Sheet Vokal Penjelasan</div>
                <ul class="takeaways-points">
                  <li>Vokal <strong>Gadis Neural</strong> menjelaskan alur konsep bahasa Indonesia natural & ramah.</li>
                  <li>Vokal <strong>Jenny Neural</strong> membacakan soal latihan bahasa Inggris bergaya ujian sertifikasi.</li>
                  <li>Lakukan simulasi kuis segera setelah mendengarkan untuk retensi 3.2x lipat.</li>
                </ul>
              </div>
            </div>
          </div>

        </div>
      </div>
    `;

    // ===== BIND EVENT LISTENERS =====

    // Topic Pills
    container.querySelectorAll('.mp3-pill-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedTopicId = btn.dataset.tid;
        audioPlayer.setPlaylist(selectedTopicId);
        render();
      });
    });

    const pillsRow = container.querySelector('.mp3-filter-pills-row');
    const activePill = container.querySelector('.mp3-pill-btn.active');
    if (pillsRow && activePill && pillsRow.scrollWidth > pillsRow.clientWidth) {
      setTimeout(() => {
        const targetLeft = activePill.offsetLeft - pillsRow.offsetLeft - (pillsRow.clientWidth / 2) + (activePill.clientWidth / 2);
        pillsRow.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
      }, 50);
    }

    // Search Input
    const searchInput = container.querySelector('#mp3-search-input');
    searchInput?.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      updateTracklistOnly();
    });

    container.querySelector('#btn-clear-search')?.addEventListener('click', () => {
      searchQuery = '';
      if (searchInput) searchInput.value = '';
      updateTracklistOnly();
    });

    bindTracklistEvents();
  }

  function bindTracklistEvents() {
    container.querySelectorAll('.mp3-track-row').forEach(row => {
      row.addEventListener('click', () => {
        const qid = parseInt(row.dataset.qid, 10);
        audioPlayer.toggleQuestion(qid);
        render();
      });
    });

    const listEl = container.querySelector('.mp3-tracklist-scroll');
    const activeEl = container.querySelector('.mp3-track-row.active-track');
    // Only scroll the internal playlist container on desktop; never auto-scroll the page on mobile
    if (window.innerWidth > 1080 && listEl && activeEl && listEl.scrollHeight > listEl.clientHeight) {
      setTimeout(() => {
        const targetTop = activeEl.offsetTop - listEl.offsetTop - (listEl.clientHeight / 2) + (activeEl.clientHeight / 2);
        listEl.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
      }, 50);
    }
  }

  function updateTracklistOnly() {
    const listEl = container.querySelector('.mp3-tracklist-scroll');
    if (!listEl) return;
    const s = audioPlayer.getState();
    const curQid = s.currentQuestionId;
    const isPlaying = s.isPlaying;
    const filtered = getFilteredQuestions();

    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div class="playlist-empty-state">
          Tidak ada soal yang cocok dengan pencarian "<strong>${searchQuery}</strong>".
        </div>
      `;
      return;
    }

    listEl.innerHTML = filtered.map((item, idx) => {
      const isCurrent = item.id === curQid;
      return `
        <div class="mp3-track-row ${isCurrent ? 'active-track' : ''}" data-qid="${item.id}">
          <div class="track-row-left">
            ${isCurrent && isPlaying ? `
              <div class="mini-eq-anim">
                <span></span><span></span><span></span>
              </div>
            ` : isCurrent ? `
              <span class="mini-play-icon">▶</span>
            ` : `
              <span class="track-num-txt">${(idx + 1).toString().padStart(2, '0')}</span>
            `}
          </div>
          <div class="track-row-middle">
            <div class="track-row-name">${item.soal}</div>
            <div class="track-row-tags">
              <span class="track-badge-topic">${item.topic}</span>
              <span class="track-badge-id">#${item.id}</span>
              ${isCurrent ? '<span class="now-playing-tag">SEDANG PUTAR</span>' : ''}
            </div>
          </div>
          <div class="track-row-right">
            <button class="track-play-btn" title="Putar Soal #${item.id}">
              ${isCurrent && isPlaying ? '⏸' : '▶'}
            </button>
          </div>
        </div>
      `;
    }).join('');

    bindTracklistEvents();
  }

  // Subscribe to audio engine events
  const unsubPlay = audioPlayer.on('play', updateTracklistOnly);
  const unsubPause = audioPlayer.on('pause', updateTracklistOnly);
  const unsubChange = audioPlayer.on('change', () => {
    const s = audioPlayer.getState();
    const currentDisplayedId = parseInt(container.querySelector('.mp3-lyrics-card')?.dataset?.qid || '0', 10);
    if (s.currentQuestionId && s.currentQuestionId !== currentDisplayedId) {
      render();
    } else {
      updateTracklistOnly();
    }
  });

  cleanupFn = () => {
    unsubPlay();
    unsubPause();
    unsubChange();
  };

  render();
}
