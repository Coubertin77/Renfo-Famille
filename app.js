import { defaultState, THEMES, SEED_EXERCISES } from './seed.js?v=12';
import { diagramSvg, DIAGRAMS } from './diagrams.js?v=12';
import { KNOWLEDGE } from './knowledge.js?v=12';
import { loadLocal, saveLocal, putMedia, getMedia, compressImage } from './storage.js?v=12';
import { fetchCloudData, pushCloudData, uploadMedia } from './cloud.js?v=12';
import { isCloudConfigured } from './supabase-config.js?v=12';
import {
  unlockAudio, playWorkBeep, playRestBeep, playEndBeep, playTick,
  startGeneratedMusic, startUserTrack, stopAllMusic, setUserVolume,
  pauseAllMusic, resumeAllMusic,
} from './audio.js?v=12';

const app = document.getElementById('app');
const toastEl = document.getElementById('toast');

let state = defaultState();
let view = { name: 'lock', theme: null, exerciseId: null };
let session = null;
let sessionTimer = null;
let cloudStatus = isCloudConfigured() ? 'sync' : 'local';
let unlocked = false;
let objectUrls = [];
let lastSessionPhase = null;

const MUSIC_STYLES = [
  ['energy', 'Énergie'],
  ['pulse', 'Pulse'],
  ['soft', 'Léger, pour les enfants'],
  ['custom', 'Mes fichiers'],
];

function toast(message) {
  toastEl.hidden = false;
  toastEl.textContent = message;
  clearTimeout(toastEl._t);
  toastEl._t = setTimeout(() => { toastEl.hidden = true; }, 2400);
}

function themeById(id) {
  return THEMES.find((t) => t.id === id) || THEMES[0];
}

function exercisesOf(theme) {
  return state.exercises.filter((ex) => ex.theme === theme);
}

function classifyRnpTheme(ex) {
  const text = `${ex.name || ''} ${ex.cues || ''} ${ex.note || ''}`.toLowerCase();
  if (/orteil|picot|pouce|pieds/.test(text)) return 'rnp-pieds';
  if (text.includes('balle')) return 'rnp-balles';
  if (/t[eê]te|regard|yeux|nuque|cervic/.test(text)) return 'rnp-tete';
  if (/anti[-\s]?rot|rotation/.test(text)) return 'rnp-anti';
  if (/hanche|charni/.test(text)) return 'rnp-hanches';
  return 'rnp-balles';
}

function themeCard(theme) {
  return `<button class="theme-card" data-theme="${theme.id}">
    <div class="emoji">${theme.emoji}</div>
    <h3>${theme.name}</h3>
    <p>${theme.blurb} · ${exercisesOf(theme.id).length} exercices</p>
  </button>`;
}

function syncCatalog() {
  let changed = false;
  state.exercises = state.exercises.map((ex) => {
    const known = THEMES.some((theme) => theme.id === ex.theme);
    if (ex.theme === 'rnp' || !known) {
      changed = true;
      return { ...ex, theme: classifyRnpTheme(ex) };
    }
    return ex;
  });
  for (const seed of SEED_EXERCISES) {
    const current = state.exercises.find((ex) => ex.id === seed.id);
    if (current && seed.theme === 'rnp-pieds' && current.theme !== 'rnp-pieds') {
      current.theme = 'rnp-pieds';
      changed = true;
    }
    if (current) continue;
    state.exercises.push({
      ...seed,
      photoUrl: '',
      videoUrl: '',
      videoFileUrl: '',
      custom: false,
    });
    if (Array.isArray(state.settings.tabataExerciseIds) && state.settings.tabataExerciseIds.length) {
      state.settings.tabataExerciseIds.push(seed.id);
    }
    changed = true;
  }
  if (changed) persist();
}

function exerciseById(id) {
  return state.exercises.find((ex) => ex.id === id);
}

function serializableState() {
  return {
    ...state,
    exercises: state.exercises.map((ex) => ({
      ...ex,
      photoUrl: ex.photoUrl?.startsWith('blob:') ? '' : (ex.photoUrl || ''),
      videoFileUrl: ex.videoFileUrl?.startsWith('blob:') ? '' : (ex.videoFileUrl || ''),
    })),
    tracks: state.tracks.map((track) => ({
      ...track,
      url: track.url?.startsWith('blob:') ? '' : (track.url || ''),
    })),
  };
}

function persist() {
  state.updatedAt = new Date().toISOString();
  const payload = serializableState();
  saveLocal(payload);
  if (isCloudConfigured()) {
    cloudStatus = 'sync';
    pushCloudData(payload).then(() => {
      cloudStatus = 'online';
      const badge = document.querySelector('[data-cloud]');
      if (badge) badge.textContent = cloudLabel();
    }).catch(() => {
      cloudStatus = 'error';
    });
  }
}

function cloudLabel() {
  if (!isCloudConfigured()) return 'Local';
  if (cloudStatus === 'online') return 'En ligne';
  if (cloudStatus === 'error') return 'Hors ligne';
  return 'Sync…';
}

function youtubeEmbed(url) {
  if (!url) return '';
  const match = url.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : '';
}

function showsPhoto(ex) {
  return Boolean(ex?.photoUrl) && ex.usePhoto !== false;
}

function mediaHtml(ex) {
  if (ex.videoUrl && youtubeEmbed(ex.videoUrl)) {
    return `<div class="media-box"><iframe src="${youtubeEmbed(ex.videoUrl)}" allowfullscreen title="Vidéo"></iframe></div>`;
  }
  if (ex.videoFileUrl) {
    return `<div class="media-box"><video src="${ex.videoFileUrl}" controls playsinline></video></div>`;
  }
  if (showsPhoto(ex)) {
    return `<div class="media-box"><img src="${ex.photoUrl}" alt="${ex.name}"></div>`;
  }
  return `<div class="media-box">${diagramSvg(ex.diagram)}</div>`;
}

function sessionMediaHtml(ex) {
  if (!ex) return '';
  if (showsPhoto(ex)) {
    return `<div class="session-visual"><img src="${ex.photoUrl}" alt="${ex.name}"></div>`;
  }
  return `<div class="session-visual">${diagramSvg(ex.diagram)}</div>`;
}

function selectedExerciseIds() {
  const saved = state.settings.tabataExerciseIds;
  if (Array.isArray(saved) && saved.length) {
    return saved.filter((id) => exerciseById(id));
  }
  return state.exercises.map((ex) => ex.id);
}

function thumbHtml(ex) {
  if (showsPhoto(ex)) return `<div class="thumb"><img src="${ex.photoUrl}" alt=""></div>`;
  return `<div class="thumb">${diagramSvg(ex.diagram)}</div>`;
}

function nav(active) {
  const items = [
    ['home', '🏠', 'Accueil'],
    ['session-setup', '▶️', 'Séance'],
    ['tabata', '⏱️', 'Tabata'],
    ['add', '➕', 'Ajouter'],
    ['more', '☰', 'Plus'],
  ];
  return `<nav class="nav">${items.map(([id, icon, label]) => `
    <button class="${active === id ? 'active' : ''}" data-go="${id}">
      <span>${icon}</span>${label}
    </button>`).join('')}</nav>`;
}

function topbar() {
  const profile = state.profiles.find((p) => p.id === state.activeProfileId);
  return `<header class="topbar">
    <div class="brand">
      <div class="brand-mark">RF</div>
      <div>
        <h1>Renfo Famille</h1>
        <p>${profile ? profile.name : 'Famille'} · <span data-cloud>${cloudLabel()}</span></p>
      </div>
    </div>
    <button class="chip" data-go="profiles">${profile ? profile.name : 'Profil'}</button>
  </header>`;
}

function renderLock() {
  app.innerHTML = `<div class="lock"><form class="card form" id="lock-form">
    <div class="brand"><div class="brand-mark">RF</div><div><h1>Renfo Famille</h1><p>Séances pour vous et vos enfants</p></div></div>
    <label>Code famille
      <input name="pin" inputmode="numeric" maxlength="8" placeholder="1234" autofocus>
    </label>
    <button class="btn btn-primary btn-block" type="submit">Entrer</button>
    <p class="muted">Code de départ : 1234. Vous pourrez le changer dans Plus.</p>
    <p class="muted">Version 12</p>
  </form></div>`;
}

function renderHome() {
  app.innerHTML = `<div class="shell">
    ${topbar()}
    <section class="hero">
      <p>Prêt pour bouger ?</p>
      <h2>Une séance claire,<br>sur ordi ou téléphone.</h2>
      <p>Choisissez un thème, lancez un Tabata 20-10 ou 30-10, et gardez vos fiches à jour.</p>
      <div class="hero-actions">
        <button class="btn" data-go="session-setup">Lancer une séance</button>
        <button class="btn btn-ghost" data-go="tabata">Tabata</button>
      </div>
    </section>
    <div class="grid-themes">
      ${THEMES.filter((theme) => theme.group !== 'rnp').map(themeCard).join('')}
    </div>
    <div class="section-title"><h3>Labo RNP</h3></div>
    <div class="grid-themes">
      ${THEMES.filter((theme) => theme.group === 'rnp').map(themeCard).join('')}
    </div>
    <div class="section-title"><h3>Raccourcis</h3></div>
    <div class="wrap">
      <button class="btn btn-soft" data-go="knowledge">Connaissances RNP</button>
      <button class="btn btn-soft" data-go="music">Musique</button>
      <button class="btn btn-soft" data-go="add">Ajouter un exercice</button>
    </div>
  </div>${nav('home')}`;
}

function renderTheme() {
  const theme = themeById(view.theme);
  const list = exercisesOf(view.theme);
  app.innerHTML = `<div class="shell">
    ${topbar()}
    <div class="page-head">
      <button class="btn btn-soft" data-go="home">← Retour</button>
      <h2>${theme.emoji} ${theme.name}</h2>
      <p class="muted">${theme.blurb}</p>
    </div>
    <div class="exercise-list">
      ${list.map((ex) => `
        <button class="exercise-card" data-exercise="${ex.id}">
          ${thumbHtml(ex)}
          <div>
            <h3>${ex.name}</h3>
            <p>${ex.cues}</p>
          </div>
        </button>`).join('') || '<p class="muted">Aucun exercice pour le moment.</p>'}
    </div>
    <div class="hero-actions">
      <button class="btn btn-primary" data-start-theme="${theme.id}">Séance ${theme.name}</button>
      <button class="btn btn-soft" data-go="add" data-theme-add="${theme.id}">Ajouter ici</button>
    </div>
  </div>${nav('home')}`;
}

function renderExercise() {
  const ex = exerciseById(view.exerciseId);
  if (!ex) return renderHome();
  const theme = themeById(ex.theme);
  app.innerHTML = `<div class="shell">
    ${topbar()}
    <button class="btn btn-soft" data-theme="${ex.theme}">← ${theme.name}</button>
    <div class="page-head"><h2>${ex.name}</h2><p class="muted">${theme.emoji} ${theme.name} · ${ex.tempo || ''}</p></div>
    ${mediaHtml(ex)}
    <div class="card" style="margin-top:0.8rem">
      <p class="detail-cues">${ex.cues}</p>
      ${ex.child ? `<p><strong>Enfants :</strong> ${ex.child.replace(/^Version enfant\s*:\s*/i, '')}</p>` : ''}
      ${ex.note ? `<p class="muted">${ex.note}</p>` : ''}
    </div>
    <div class="hero-actions">
      <button class="btn btn-primary" data-edit="${ex.id}">Modifier / ajouter un média</button>
      ${ex.custom ? `<button class="btn btn-danger" data-delete="${ex.id}">Supprimer</button>` : ''}
    </div>
  </div>${nav('home')}`;
}

function renderAdd(editId) {
  const ex = editId ? exerciseById(editId) : null;
  const theme = ex?.theme || view.theme || 'abdos';
  app.innerHTML = `<div class="shell">
    ${topbar()}
    <div class="page-head"><h2>${ex ? 'Modifier l’exercice' : 'Ajouter un exercice'}</h2>
    <p class="muted">Choisissez un picto, ou ajoutez une photo / une vidéo.</p></div>
    <form class="card form" id="exercise-form">
      <input type="hidden" name="exerciseId" value="${ex?.id || ''}">
      <label>Nom <input name="name" required value="${ex?.name || ''}" placeholder="Ex. Superman"></label>
      <label>Thème
        <select name="theme">${THEMES.map((t) => `<option value="${t.id}" ${t.id === theme ? 'selected' : ''}>${t.name}</option>`).join('')}</select>
      </label>
      <label>Consigne <textarea name="cues" rows="3" required placeholder="Comment faire le mouvement">${ex?.cues || ''}</textarea></label>
      <label>Version enfants <input name="child" value="${ex?.child || ''}" placeholder="Optionnel"></label>
      <div>
        <strong>Picto</strong>
        <p class="muted">Touchez un dessin. Le style reste le même pour tous les exercices.</p>
        <div class="picto-grid">
          ${DIAGRAMS.map((item) => `
            <label class="picto-item">
              <input type="radio" name="diagram" value="${item.id}" ${(ex?.diagram || 'default') === item.id ? 'checked' : ''}>
              ${diagramSvg(item.id)}
              <span>${item.label}</span>
            </label>`).join('')}
        </div>
      </div>
      ${ex?.photoUrl ? `<label class="check-row"><input type="checkbox" name="usePhoto" ${ex.usePhoto !== false ? 'checked' : ''}><span>Afficher la photo plutôt que le picto</span></label>` : ''}
      <label>Photo ou schéma <input name="photo" type="file" accept="image/*"></label>
      <label>Lien vidéo YouTube <input name="videoUrl" value="${ex?.videoUrl || ''}" placeholder="https://youtu.be/..."></label>
      <label>Ou fichier vidéo <input name="videoFile" type="file" accept="video/*"></label>
      <button class="btn btn-primary btn-block" type="submit">Enregistrer</button>
    </form>
  </div>${nav('add')}`;
}

function renderSessionSetup(preset) {
  const rounds = state.settings.rounds || 8;
  const selected = new Set(selectedExerciseIds());
  app.innerHTML = `<div class="shell">
    ${topbar()}
    <div class="page-head"><h2>${preset ? 'Tabata' : 'Préparer une séance'}</h2>
    <p class="muted">Cochez les exercices parmi toute la liste, puis lancez le chrono.</p></div>
    <form class="card form" id="session-form">
      <label>Mode
        <select name="mode">
          <option value="20-10" ${preset === '20-10' || !preset ? 'selected' : ''}>Tabata 20 s / 10 s</option>
          <option value="30-10" ${preset === '30-10' ? 'selected' : ''}>Tabata 30 s / 10 s</option>
          <option value="free">Libre, je passe à la main</option>
        </select>
      </label>
      <label>Tours <input name="rounds" type="number" min="1" max="30" value="${rounds}"></label>
      <label>Son
        <select name="soundMode">
          <option value="both" ${state.settings.soundMode === 'both' ? 'selected' : ''}>Musique + Go / Stop</option>
          <option value="music" ${state.settings.soundMode === 'music' ? 'selected' : ''}>Musique seulement</option>
          <option value="beeps" ${state.settings.soundMode === 'beeps' ? 'selected' : ''}>Go / Stop seulement</option>
          <option value="mute" ${state.settings.soundMode === 'mute' ? 'selected' : ''}>Silence</option>
        </select>
      </label>
      <label>Musique
        <select name="musicStyle">
          ${MUSIC_STYLES.map(([id, label]) => `<option value="${id}" ${state.settings.musicStyle === id ? 'selected' : ''}>${label}</option>`).join('')}
        </select>
      </label>
      <label class="check-row">
        <input type="checkbox" name="shuffle" ${state.settings.tabataShuffle ? 'checked' : ''}>
        <span>Ordre aléatoire</span>
      </label>
      <div class="pick-toolbar">
        <strong>Exercices</strong>
        <div class="wrap">
          <button class="btn btn-soft" type="button" data-select-all="1">Tout cocher</button>
          <button class="btn btn-soft" type="button" data-select-none="1">Tout décocher</button>
        </div>
      </div>
      ${THEMES.map((theme) => `
        <div class="pick-group">
          <div class="pick-group-head">
            <span>${theme.emoji} ${theme.name}</span>
            <button class="btn btn-soft" type="button" data-select-theme="${theme.id}">Ce thème</button>
          </div>
          ${exercisesOf(theme.id).map((ex) => `
            <label class="pick-item">
              <input type="checkbox" name="exerciseIds" value="${ex.id}" ${selected.has(ex.id) ? 'checked' : ''}>
              <span>${ex.name}</span>
            </label>`).join('') || '<p class="muted">Aucun exercice</p>'}
        </div>`).join('')}
      <button class="btn btn-coral btn-block" type="submit">C’est parti</button>
    </form>
  </div>${nav(preset ? 'tabata' : 'session-setup')}`;
}

function currentSessionExercise() {
  if (!session) return null;
  return session.list[session.index % session.list.length];
}

function sessionDisplayExercise() {
  if (!session) return null;
  if (session.phase === 'rest' && session.round < session.rounds) {
    return session.list[(session.index + 1) % session.list.length];
  }
  return currentSessionExercise();
}

function sessionCallLabel() {
  if (!session) return '';
  if (session.paused) return 'PAUSE';
  if (session.phase === 'work') return 'GO';
  if (session.phase === 'rest') return 'STOP';
  if (session.phase === 'done') return 'FIN';
  return 'PRÊT';
}

function renderSession() {
  const ex = sessionDisplayExercise();
  const phaseClass = session.paused
    ? 'paused'
    : session.phase === 'work' ? 'work' : session.phase === 'rest' ? 'rest' : 'ready';
  const phaseChanged = lastSessionPhase !== `${session.phase}-${session.paused ? 'p' : 'r'}`;
  lastSessionPhase = `${session.phase}-${session.paused ? 'p' : 'r'}`;
  const call = sessionCallLabel();
  const title = session.phase === 'done'
    ? 'Séance finie'
    : session.phase === 'rest' && session.round < session.rounds
      ? (ex ? ex.name : '')
      : (ex ? ex.name : 'Séance finie');
  const subtitle = session.paused
    ? 'La séance est en pause.'
    : session.phase === 'done'
      ? 'Bravo, la séance est enregistrée.'
      : session.phase === 'rest' && session.round < session.rounds
        ? 'STOP · Préparez le prochain exercice'
        : (ex ? ex.cues : '');
  app.innerHTML = `<div class="session ${phaseClass}${phaseChanged ? ' flash' : ''}">
    <div class="session-top">
      <button class="btn" data-stop-session="1">Quitter</button>
      <div class="session-meta">
        <span class="phase">${call}</span>
        <span class="session-time">${session.mode === 'free' && session.phase !== 'done' ? 'Libre' : session.remaining + ' s'}</span>
        <span>${session.round}/${session.rounds}</span>
      </div>
    </div>
    <div class="session-main">
      <div class="session-call">${call}</div>
      ${session.phase === 'done' ? '' : sessionMediaHtml(ex)}
      <div class="session-exercise">
        <h2>${title}</h2>
        <p>${subtitle}</p>
      </div>
    </div>
    <div class="session-actions">
      ${session.phase !== 'done' ? `<button class="btn btn-block" data-pause-session="1">${session.paused ? 'Reprendre' : 'Pause'}</button>` : ''}
      ${session.mode === 'free' && session.phase !== 'done' && !session.paused ? '<button class="btn btn-block" data-next-free="1">Exercice suivant</button>' : ''}
      ${session.phase === 'done' ? '<button class="btn btn-block" data-go="home">Retour à l’accueil</button>' : ''}
    </div>
  </div>`;
}

function renderKnowledge() {
  app.innerHTML = `<div class="shell">
    ${topbar()}
    <div class="page-head">
      <button class="btn btn-soft" data-go="more">← Plus</button>
      <h2>Connaissances RNP</h2>
      <p class="muted">Fiches rédigées à partir des pages publiques de LabO RNP, avec lien vers la source. Les exercices filmés de leur formation restent chez eux : ajoutez les vôtres dans les rubriques Labo RNP.</p>
    </div>
    <div class="stack">
      ${KNOWLEDGE.map((item) => `
        <article class="knowledge-card">
          <h3>${item.title}</h3>
          <p>${item.body}</p>
          <p><a href="${item.source}" target="_blank" rel="noopener">Lire la source</a></p>
        </article>`).join('')}
    </div>
    <form class="card form" id="note-form" style="margin-top:1rem">
      <label>Ma note de formation
        <textarea name="note" rows="3" placeholder="Ce que vous voulez retenir pour vos séances"></textarea>
      </label>
      <button class="btn btn-primary" type="submit">Enregistrer la note</button>
    </form>
    <div class="stack" style="margin-top:0.8rem">
      ${state.notes.map((n) => `<article class="card"><p>${n.text}</p><p class="muted">${n.date}</p></article>`).join('')}
    </div>
  </div>${nav('more')}`;
}

function renderMusic() {
  app.innerHTML = `<div class="shell">
    ${topbar()}
    <div class="page-head">
      <button class="btn btn-soft" data-go="more">← Plus</button>
      <h2>Musique Tabata</h2>
      <p class="muted">Choisissez un style intégré, ou ajoutez vos propres fichiers audio.</p>
    </div>
    <div class="card form">
      <label>Volume
        <input id="volume" type="range" min="0" max="1" step="0.05" value="${state.settings.volume}">
      </label>
      <label>Style intégré
        <select id="music-style">
          ${MUSIC_STYLES.filter(([id]) => id !== 'custom').map(([id, label]) => `<option value="${id}" ${state.settings.musicStyle === id ? 'selected' : ''}>${label}</option>`).join('')}
        </select>
      </label>
      <p class="muted">Les styles sont créés par l’application, sans chanson commerciale. Pour une vraie chanson, ajoutez un fichier dont vous avez le droit d’usage.</p>
      <div class="wrap">
        <button class="btn btn-soft" type="button" data-preview-style="energy">Écouter Énergie</button>
        <button class="btn btn-soft" type="button" data-preview-style="pulse">Écouter Pulse</button>
        <button class="btn btn-soft" type="button" data-preview-style="soft">Écouter Léger</button>
        <button class="btn btn-soft" type="button" data-stop-preview="1">Stop</button>
      </div>
      <label>Ajouter un fichier audio
        <input id="track-file" type="file" accept="audio/*">
      </label>
    </div>
    <div class="card" style="margin-top:0.8rem">
      <div class="track"><strong>Styles intégrés</strong><span class="muted">toujours dispo</span></div>
      ${state.tracks.map((t) => `
        <div class="track">
          <span>${t.name}</span>
          <button class="btn btn-soft" data-play-track="${t.id}">Écouter</button>
        </div>`).join('') || '<p class="muted">Aucun fichier perso pour le moment.</p>'}
    </div>
  </div>${nav('more')}`;
}

function renderProfiles() {
  app.innerHTML = `<div class="shell">
    ${topbar()}
    <div class="page-head"><h2>Profils</h2></div>
    <div class="stack">
      ${state.profiles.map((p) => `
        <button class="btn ${p.id === state.activeProfileId ? 'btn-primary' : 'btn-soft'} btn-block" data-profile="${p.id}">${p.name}</button>
      `).join('')}
    </div>
    <form class="card form" id="profile-form" style="margin-top:1rem">
      <label>Nouveau profil <input name="name" required placeholder="Prénom"></label>
      <button class="btn btn-primary" type="submit">Ajouter</button>
    </form>
  </div>${nav('more')}`;
}

function renderMore() {
  app.innerHTML = `<div class="shell">
    ${topbar()}
    <div class="page-head"><h2>Plus</h2></div>
    <div class="stack">
      <button class="btn btn-soft btn-block" data-go="knowledge">Connaissances Labo RNP</button>
      <button class="btn btn-soft btn-block" data-go="music">Musique et fichiers audio</button>
      <button class="btn btn-soft btn-block" data-go="profiles">Profils famille</button>
      <button class="btn btn-soft btn-block" data-go="settings">Réglages et code</button>
    </div>
    <div class="card" style="margin-top:1rem">
      <p><strong>Sauvegarde :</strong> ${isCloudConfigured() ? 'en ligne dès que Supabase est configuré.' : 'pour l’instant sur cet appareil. Suivez GUIDE-DEBUTANTE.txt pour la sauvegarde en ligne.'}</p>
    </div>
  </div>${nav('more')}`;
}

function renderSettings() {
  app.innerHTML = `<div class="shell">
    ${topbar()}
    <div class="page-head">
      <button class="btn btn-soft" data-go="more">← Plus</button>
      <h2>Réglages</h2>
    </div>
    <form class="card form" id="settings-form">
      <label>Nouveau code famille <input name="pin" value="${state.pin}" maxlength="8"></label>
      <label>Tours Tabata par défaut <input name="rounds" type="number" min="1" max="20" value="${state.settings.rounds}"></label>
      <button class="btn btn-primary" type="submit">Enregistrer</button>
    </form>
  </div>${nav('more')}`;
}

function render() {
  if (!unlocked) return renderLock();
  if (session) return renderSession();
  const map = {
    home: renderHome,
    theme: renderTheme,
    exercise: renderExercise,
    add: () => renderAdd(view.exerciseId),
    'session-setup': () => renderSessionSetup(),
    tabata: () => renderSessionSetup('20-10'),
    knowledge: renderKnowledge,
    music: renderMusic,
    profiles: renderProfiles,
    more: renderMore,
    settings: renderSettings,
  };
  (map[view.name] || renderHome)();
}

function go(name, extra = {}) {
  view = { name, theme: extra.theme || view.theme, exerciseId: extra.exerciseId || null };
  render();
}

function pickExercises(ids) {
  const wanted = new Set(ids);
  return state.exercises.filter((ex) => wanted.has(ex.id));
}

function shuffleList(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

async function resolveTrackUrl(track) {
  if (track.url) return track.url;
  if (track.mediaId) {
    const blob = await getMedia(track.mediaId);
    if (!blob) return '';
    const url = URL.createObjectURL(blob);
    objectUrls.push(url);
    return url;
  }
  return '';
}

async function startMusicForSession() {
  const mode = state.settings.soundMode;
  const volume = Number(state.settings.volume) || 0.8;
  stopAllMusic();
  if (mode === 'mute' || mode === 'beeps') return;
  const style = state.settings.musicStyle || 'energy';
  if (style === 'custom') {
    const custom = state.tracks[0];
    if (custom) {
      const url = await resolveTrackUrl(custom);
      if (url) {
        startUserTrack(url, volume);
        return;
      }
    }
  }
  startGeneratedMusic(volume, style === 'custom' ? 'energy' : style);
}

function beepForPhase() {
  const mode = state.settings.soundMode;
  if (mode === 'mute' || mode === 'music') return;
  const volume = Number(state.settings.volume) || 0.8;
  if (session.phase === 'work') playWorkBeep(volume);
  if (session.phase === 'rest') playRestBeep(volume);
}

function finishSession() {
  clearInterval(sessionTimer);
  sessionTimer = null;
  stopAllMusic();
  playEndBeep(Number(state.settings.volume) || 0.8);
  session.phase = 'done';
  session.paused = false;
  session.remaining = 0;
  lastSessionPhase = null;
  state.history.unshift({
    date: new Date().toLocaleString('fr-FR'),
    profileId: state.activeProfileId,
    theme: session.theme,
    mode: session.mode,
  });
  persist();
  render();
}

function tickSession() {
  if (!session || session.mode === 'free' || session.paused) return;
  session.remaining -= 1;
  if (session.remaining <= 3 && session.remaining > 0 && state.settings.soundMode !== 'mute' && state.settings.soundMode !== 'music') {
    playTick(Number(state.settings.volume) || 0.8);
  }
  if (session.remaining > 0) {
    render();
    return;
  }
  if (session.phase === 'ready') {
    session.phase = 'work';
    session.remaining = session.work;
    beepForPhase();
    render();
    return;
  }
  if (session.phase === 'work') {
    session.phase = 'rest';
    session.remaining = session.rest;
    beepForPhase();
    render();
    return;
  }
  if (session.phase === 'rest') {
    session.index += 1;
    session.round += 1;
    if (session.round > session.rounds) {
      finishSession();
      return;
    }
    session.phase = 'work';
    session.remaining = session.work;
    beepForPhase();
    render();
  }
}

async function startSession(form) {
  unlockAudio();
  const mode = form.mode.value;
  const rounds = Number(form.rounds.value) || 8;
  const ids = [...form.querySelectorAll('input[name="exerciseIds"]:checked')].map((input) => input.value);
  state.settings.soundMode = form.soundMode.value;
  state.settings.rounds = rounds;
  state.settings.tabataExerciseIds = ids;
  state.settings.tabataShuffle = Boolean(form.shuffle?.checked);
  state.settings.musicStyle = form.musicStyle.value;
  persist();
  let list = pickExercises(ids);
  if (state.settings.tabataShuffle) list = shuffleList(list);
  if (!list.length) {
    toast('Cochez au moins un exercice.');
    return;
  }
  const work = mode === '30-10' ? 30 : 20;
  session = {
    theme: 'custom',
    mode,
    rounds,
    list,
    index: 0,
    round: 1,
    work,
    rest: 10,
    phase: mode === 'free' ? 'work' : 'ready',
    remaining: mode === 'free' ? 0 : 5,
    paused: false,
  };
  lastSessionPhase = null;
  await startMusicForSession();
  if (mode !== 'free') {
    sessionTimer = setInterval(tickSession, 1000);
  }
  render();
}

function stopSession() {
  clearInterval(sessionTimer);
  sessionTimer = null;
  stopAllMusic();
  session = null;
  lastSessionPhase = null;
  go('home');
}

function pauseSession() {
  if (!session || session.paused || session.phase === 'done') return;
  session.paused = true;
  clearInterval(sessionTimer);
  sessionTimer = null;
  pauseAllMusic();
  render();
}

function resumeSession() {
  if (!session || !session.paused) return;
  session.paused = false;
  resumeAllMusic();
  if (session.mode !== 'free') sessionTimer = setInterval(tickSession, 1000);
  render();
}

async function fileToStoredUrl(file, folder) {
  if (isCloudConfigured()) {
    try {
      const url = await uploadMedia(file, folder);
      if (url) return { url };
    } catch {
      toast('Envoi en ligne impossible, fichier gardé sur cet appareil.');
    }
  }
  const mediaId = `${folder}-${Date.now()}`;
  await putMedia(mediaId, file);
  const url = URL.createObjectURL(file);
  objectUrls.push(url);
  return { url, mediaId };
}

async function hydrateMedia() {
  for (const ex of state.exercises) {
    if (ex.photoMediaId && !ex.photoUrl?.startsWith('http')) {
      const blob = await getMedia(ex.photoMediaId);
      if (blob) ex.photoUrl = URL.createObjectURL(blob);
    }
    if (ex.videoMediaId && !ex.videoFileUrl?.startsWith('http')) {
      const blob = await getMedia(ex.videoMediaId);
      if (blob) ex.videoFileUrl = URL.createObjectURL(blob);
    }
  }
}

async function saveExercise(form) {
  const id = form.exerciseId.value || `ex-${Date.now()}`;
  const existing = exerciseById(id);
  const payload = {
    id,
    theme: form.theme.value,
    name: form.name.value.trim(),
    cues: form.cues.value.trim(),
    child: form.child.value.trim(),
    tempo: existing?.tempo || 'Libre',
    diagram: form.diagram?.value || existing?.diagram || 'default',
    photoUrl: existing?.photoUrl || '',
    photoMediaId: existing?.photoMediaId || '',
    usePhoto: existing?.photoUrl ? Boolean(form.usePhoto?.checked) : false,
    videoUrl: form.videoUrl.value.trim(),
    videoFileUrl: existing?.videoFileUrl || '',
    videoMediaId: existing?.videoMediaId || '',
    custom: existing ? existing.custom : true,
    note: existing?.note || '',
  };

  const photo = form.photo.files[0];
  if (photo) {
    const compressed = await compressImage(photo);
    const stored = await fileToStoredUrl(compressed, 'photos');
    payload.photoUrl = stored.url;
    payload.photoMediaId = stored.mediaId || '';
    payload.usePhoto = true;
  }

  const videoFile = form.videoFile.files[0];
  if (videoFile) {
    if (videoFile.size > 25 * 1024 * 1024) {
      toast('Vidéo trop lourde : utilisez plutôt un lien YouTube.');
    } else {
      const stored = await fileToStoredUrl(videoFile, 'videos');
      payload.videoFileUrl = stored.url;
      payload.videoMediaId = stored.mediaId || '';
    }
  }

  if (existing) {
    state.exercises = state.exercises.map((ex) => (ex.id === id ? { ...ex, ...payload } : ex));
  } else {
    state.exercises.push(payload);
  }
  persist();
  toast('Exercice enregistré');
  go('exercise', { exerciseId: id, theme: payload.theme });
}

async function addTrack(file) {
  const stored = await fileToStoredUrl(file, 'audio');
  state.tracks.unshift({
    id: `trk-${Date.now()}`,
    name: file.name,
    url: stored.url.startsWith('http') ? stored.url : '',
    mediaId: stored.mediaId || '',
  });
  persist();
  toast('Musique ajoutée');
  renderMusic();
}

async function boot() {
  const local = loadLocal();
  if (local?.exercises?.length) state = { ...defaultState(), ...local, settings: { ...defaultState().settings, ...local.settings } };

  if (isCloudConfigured()) {
    try {
      const cloud = await fetchCloudData();
      if (cloud?.exercises?.length) {
        const localTime = Date.parse(state.updatedAt || 0);
        const cloudTime = Date.parse(cloud.updatedAt || 0);
        if (cloudTime >= localTime) state = { ...defaultState(), ...cloud, settings: { ...defaultState().settings, ...cloud.settings } };
      } else {
        await pushCloudData(state);
      }
      cloudStatus = 'online';
    } catch {
      cloudStatus = 'error';
    }
  }

  syncCatalog();
  await hydrateMedia();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js?v=12', { updateViaCache: 'none' }).then((reg) => reg.update()).catch(() => {});
  }
  render();
}

app.addEventListener('click', async (event) => {
  const btn = event.target.closest('button');
  if (!btn) return;
  if (btn.dataset.themeAdd) view.theme = btn.dataset.themeAdd;
  if (btn.dataset.go) go(btn.dataset.go);
  if (btn.dataset.theme) go('theme', { theme: btn.dataset.theme });
  if (btn.dataset.exercise) go('exercise', { exerciseId: btn.dataset.exercise });
  if (btn.dataset.edit) go('add', { exerciseId: btn.dataset.edit });
  if (btn.dataset.startTheme) {
    go('session-setup');
    document.querySelectorAll('#session-form input[name="exerciseIds"]').forEach((input) => {
      const ex = exerciseById(input.value);
      input.checked = Boolean(ex && ex.theme === btn.dataset.startTheme);
    });
  }
  if ('selectAll' in btn.dataset) {
    document.querySelectorAll('#session-form input[name="exerciseIds"]').forEach((input) => {
      input.checked = true;
    });
  }
  if ('selectNone' in btn.dataset) {
    document.querySelectorAll('#session-form input[name="exerciseIds"]').forEach((input) => {
      input.checked = false;
    });
  }
  if (btn.dataset.selectTheme) {
    document.querySelectorAll('#session-form input[name="exerciseIds"]').forEach((input) => {
      const ex = exerciseById(input.value);
      input.checked = Boolean(ex && ex.theme === btn.dataset.selectTheme);
    });
  }
  if (btn.dataset.delete) {
    state.exercises = state.exercises.filter((ex) => ex.id !== btn.dataset.delete);
    persist();
    go('theme', { theme: view.theme });
  }
  if (btn.dataset.profile) {
    state.activeProfileId = btn.dataset.profile;
    persist();
    go('home');
  }
  if ('stopSession' in btn.dataset) stopSession();
  if ('pauseSession' in btn.dataset) {
    if (session?.paused) resumeSession();
    else pauseSession();
  }
  if ('nextFree' in btn.dataset && session) {
    session.index += 1;
    session.round += 1;
    if (session.round > session.rounds) finishSession();
    else render();
  }
  if (btn.dataset.playTrack) {
    unlockAudio();
    const track = state.tracks.find((t) => t.id === btn.dataset.playTrack);
    const url = await resolveTrackUrl(track);
    startUserTrack(url, Number(state.settings.volume) || 0.8);
  }
  if (btn.dataset.previewStyle) {
    unlockAudio();
    startGeneratedMusic(Number(state.settings.volume) || 0.8, btn.dataset.previewStyle);
  }
  if ('stopPreview' in btn.dataset) stopAllMusic();
});

app.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.target;
  const formId = form.getAttribute('id');
  if (formId === 'lock-form') {
    if (form.pin.value === state.pin) {
      unlocked = true;
      unlockAudio();
      go('home');
    } else {
      toast('Code incorrect');
    }
  }
  if (formId === 'exercise-form') await saveExercise(form);
  if (formId === 'session-form') await startSession(form);
  if (formId === 'note-form') {
    const text = form.note.value.trim();
    if (!text) return;
    state.notes.unshift({ text, date: new Date().toLocaleString('fr-FR') });
    persist();
    renderKnowledge();
  }
  if (formId === 'profile-form') {
    const name = form.name.value.trim();
    if (!name) return;
    const id = `p-${Date.now()}`;
    state.profiles.push({ id, name });
    state.activeProfileId = id;
    persist();
    go('home');
  }
  if (formId === 'settings-form') {
    state.pin = form.pin.value.trim() || '1234';
    state.settings.rounds = Number(form.rounds.value) || 8;
    persist();
    toast('Réglages enregistrés');
  }
});

app.addEventListener('change', async (event) => {
  if (event.target.id === 'volume') {
    state.settings.volume = Number(event.target.value);
    setUserVolume(state.settings.volume);
    persist();
  }
  if (event.target.id === 'music-style') {
    state.settings.musicStyle = event.target.value;
    persist();
  }
  if (event.target.id === 'track-file' && event.target.files[0]) {
    await addTrack(event.target.files[0]);
  }
});

boot();
