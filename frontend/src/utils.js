export function youTubeId(url) {
  const match = url?.match(/(?:youtu\.be\/|embed\/|[?&]v=)([A-Za-z0-9_-]{11})/);
  return match ? match[1] : null;
}

export const year = (movie) => movie.releaseDate?.slice(0, 4) || '';

export const STATUS_LABELS = { NONE: 'Not tracked', WATCHLIST: 'Watchlist', WATCHING: 'Watching', WATCHED: 'Watched' };
