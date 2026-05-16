// ===============================
// TMDB CONFIG
// ===============================

const API_KEY = "a292b78723b84dbc50fad525a14b82e0";
const BASE_URL = "https://api.themoviedb.org/3";

let movies = [];
let isLoading = false;

// ===============================
// DOM ELEMENTS
// ===============================

const searchInput = document.getElementById("search-input");
const form = document.getElementById("search-form");
const sortSelect = document.getElementById("sort-select");

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ===============================
// DEFAULT LOAD
// ===============================

window.addEventListener("load", () => {
  fetchMovies("batman");
});

// ===============================
// SEARCH
// ===============================

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const query = searchInput.value.trim();

  if (query) fetchMovies(query);
});

// ===============================
// FETCH MOVIES (FIXED)
// ===============================

async function fetchMovies(query) {
  try {
    isLoading = true;
    renderMovies();

    // FORCE browser paint (VERY IMPORTANT)
    await new Promise(requestAnimationFrame);
    await new Promise(resolve => setTimeout(resolve, 1000)); // visible delay

    const res = await fetch(
      `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${query}`
    );

    const data = await res.json();

    movies = (data.results || []).map(movie => ({
      title: movie.title,
      rating: movie.vote_average ?? 0,
      year: movie.release_date ? Number(movie.release_date.split("-")[0]) : 0,
      poster: movie.poster_path
        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
        : ""
    }));

  } finally {
    isLoading = false;
    renderMovies();
  }
}

// ===============================
// SORTING
// ===============================

sortSelect.addEventListener("change", () => {
  sortMovies(sortSelect.value);
  renderMovies();
});

function sortMovies(type) {
  switch (type) {
    case "rating-desc":
      movies.sort((a, b) => b.rating - a.rating);
      break;

    case "rating-asc":
      movies.sort((a, b) => a.rating - b.rating);
      break;

    case "year-desc":
      movies.sort((a, b) => b.year - a.year);
      break;

    case "year-asc":
      movies.sort((a, b) => a.year - b.year);
      break;
  }
}

// ===============================
// RENDER
// ===============================

function renderMovies() {
  const container = document.getElementById("movies");
  container.innerHTML = "";

  // LOADING STATE
  if (isLoading) {
    container.innerHTML = `
      <div class="loading">
        <div class="loading__spinner1">
        <i class="fa-solid fa-spinner loading__spinner"></i></div>
        <p class="loading__text">Loading movies...</p>
      </div>
    `;
    return;
  }

  // EMPTY STATE
  if (!movies.length) {
    container.innerHTML = `
      <p style="color:white;text-align:center;">
        No movies found
      </p>
    `;
    return;
  }

  // MOVIE CARDS
  movies.forEach(movie => {
    const card = document.createElement("div");
    card.className = "movie-card";

    card.innerHTML = `
      <div class="movie-card__poster">
        <img src="${movie.poster}" alt="${movie.title}">
      </div>

      <div class="movie-card__info">
        <h3 class="movie-card__title">${movie.title}</h3>
        <p class="movie-card__rating">⭐ ${movie.rating}</p>
        <p class="movie-card__year">${movie.year}</p>
      </div>
    `;

    container.appendChild(card);
  });
}