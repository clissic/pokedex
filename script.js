const form = document.getElementById("input");
const boton = document.getElementById("buscar");
const dataContainer = document.getElementById("pokedex");
const inputName = document.getElementById("inputName");
const statusMessage = document.getElementById("statusMessage");

function capitalize(text) {
  return text
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function setStatus(message, type = "") {
  statusMessage.textContent = message;
  statusMessage.className = type ? `status status--${type}` : "status";
}

function clearStatus() {
  statusMessage.textContent = "";
  statusMessage.className = "status";
}

function showLoading() {
  setStatus("Buscando Pokémon...", "loading");
  dataContainer.innerHTML = `
    <div class="loadingOverlay" aria-hidden="true">
      <div class="loadingSpinner"></div>
    </div>
  `;
}

function showError(message) {
  setStatus(message, "error");
  dataContainer.innerHTML = `
    <div class="errorState" role="alert">
      <p>${message}</p>
    </div>
  `;
}

function renderListItems(items, emptyText) {
  if (!items.length) {
    return `<li class="emptyItem">${emptyText}</li>`;
  }

  return items.map((item) => `<li>${capitalize(item)}</li>`).join("");
}

function renderPokemon(data) {
  const nombre = data.name.toUpperCase();
  const sprite =
    data.sprites.front_default ||
    data.sprites.other?.["official-artwork"]?.front_default ||
    "";
  const moves = (data.moves || []).slice(0, 6).map((entry) => entry.move.name);
  const abilities = (data.abilities || []).map((entry) => entry.ability.name);
  const mid = Math.ceil(moves.length / 2) || 0;
  const movesLeft = moves.slice(0, mid);
  const movesRight = moves.slice(mid);

  dataContainer.innerHTML = `
    <div class="pokemonLejos">
      ${
        sprite
          ? `<img src="${sprite}" alt="${nombre}" />`
          : `<p class="emptyItem">Sin imagen</p>`
      }
    </div>
    <div class="dataContainer">
      <div class="nombre">
        <p>#${data.id}</p>
        <h1>${nombre}</h1>
      </div>
      <div class="img">
        ${
          sprite
            ? `<img src="${sprite}" alt="${nombre}" />`
            : `<p class="emptyItem">Sin imagen</p>`
        }
      </div>
      <div class="moves">
        <h2>Moves:</h2>
        <div class="listas">
          <ul>${renderListItems(movesLeft, "Sin moves")}</ul>
          ${movesRight.length ? `<ul>${renderListItems(movesRight, "")}</ul>` : ""}
        </div>
      </div>
      <div class="abilities">
        <h2>Abilities:</h2>
        <ul>${renderListItems(abilities, "Sin abilities")}</ul>
      </div>
      <div class="stats">
        <h2>Stats:</h2>
        <ul>
          ${(data.stats || [])
            .map(
              (stat) =>
                `<li>${capitalize(stat.stat.name)}: ${stat.base_stat}</li>`
            )
            .join("") || `<li class="emptyItem">Sin stats</li>`}
        </ul>
      </div>
    </div>
  `;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const pokemon = inputName.value.trim().toLowerCase();

  if (!pokemon) {
    showError("Escribí el nombre o número de un Pokémon.");
    return;
  }

  boton.disabled = true;
  showLoading();

  try {
    const response = await fetch(
      `https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(pokemon)}`
    );

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error(
          `No se encontró "${pokemon}". Probá otro nombre o número.`
        );
      }
      throw new Error("No se pudo consultar la PokéAPI. Intentá de nuevo.");
    }

    const data = await response.json();
    clearStatus();
    renderPokemon(data);
  } catch (error) {
    const message =
      error instanceof TypeError
        ? "Error de red. Revisá tu conexión e intentá de nuevo."
        : error.message || "Ocurrió un error inesperado.";
    showError(message);
  } finally {
    boton.disabled = false;
  }
});
