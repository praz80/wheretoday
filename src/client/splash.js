/* WhereToday? — splash (inline post view).
 * Shows today's round at a glance and expands into the full game.
 * Mirrors the official template: requestExpandedMode(event, 'game') from
 * @devvit/web/client does the expansion inside Reddit.
 */
import { requestExpandedMode } from '@devvit/web/client';

const $ = (id) => document.getElementById(id);

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

async function loadToday() {
  const date = todayStr();
  try {
    const res = await fetch('/api/state?date=' + encodeURIComponent(date));
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    if (data.type !== 'state') throw new Error('unexpected response');
    $('todayLine').textContent =
      'Today · ' + data.date + ' — ' + data.mode.label +
      (data.community && data.community.players
        ? ' · ' + data.community.players + ' played so far'
        : '');
    if (data.played) {
      $('streakLine').textContent =
        '✅ You already played today: ' + data.played.points + ' pts, ' +
        data.played.distanceKm + ' km away. Tap to see the map.';
    } else if (data.username && data.username !== 'anonymous' && data.streak > 0) {
      $('streakLine').textContent = '🔥 Your streak: ' + data.streak + ' day' + (data.streak === 1 ? '' : 's') + ' — keep it alive!';
    }
  } catch (e) {
    $('todayLine').textContent = 'Today · ' + date + ' — a new mystery place is waiting.';
  }
}

$('playBtn').addEventListener('click', (ev) => {
  try {
    requestExpandedMode(ev, 'game');
  } catch (e) {
    /* Outside Reddit (e.g. a static preview) just navigate to the game page. */
    window.location.href = 'game.html';
  }
});

loadToday();
