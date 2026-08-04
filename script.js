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

function formatHeight(decimeters) {
  return `${(decimeters / 10).toFixed(1)} m`;
}

function formatWeight(hectograms) {
  return `${(hectograms / 10).toFixed(1)} kg`;
}

function renderTypes(types) {
  if (!types.length) {
    return `<span class="emptyItem">Sin tipos</span>`;
  }

  return types
    .map((entry) => {
      const typeName = entry.type.name;
      return `<span class="typeBadge typeBadge--${typeName}">${capitalize(
        typeName
      )}</span>`;
    })
    .join("");
}

function getArtwork(data) {
  return (
    data.sprites?.other?.["official-artwork"]?.front_default ||
    data.sprites?.other?.home?.front_default ||
    data.sprites?.front_default ||
    ""
  );
}

function getSprite(data) {
  return data.sprites?.front_default || getArtwork(data);
}

function renderPokemon(data) {
  const nombre = data.name.toUpperCase();
  const artwork = getArtwork(data);
  const sprite = getSprite(data);
  const moves = (data.moves || []).slice(0, 6).map((entry) => entry.move.name);
  const abilities = (data.abilities || []).map((entry) => entry.ability.name);
  const types = data.types || [];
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
        <div class="nombreMain">
          <p>#${data.id}</p>
          <h2>${nombre}</h2>
        </div>
        <div class="meta">
          <div class="types" aria-label="Tipos">${renderTypes(types)}</div>
          <p class="measures">
            <span>Altura: ${formatHeight(data.height)}</span>
            <span>Peso: ${formatWeight(data.weight)}</span>
          </p>
        </div>
      </div>
      <div class="img">
        ${
          artwork
            ? `<img src="${artwork}" alt="Artwork de ${nombre}" />`
            : `<p class="emptyItem">Sin imagen</p>`
        }
      </div>
      <div class="moves">
        <h3>Moves</h3>
        <div class="listas">
          <ul>${renderListItems(movesLeft, "Sin moves")}</ul>
          ${
            movesRight.length
              ? `<ul>${renderListItems(movesRight, "")}</ul>`
              : ""
          }
        </div>
      </div>
      <div class="abilities">
        <h3>Abilities</h3>
        <ul>${renderListItems(abilities, "Sin abilities")}</ul>
      </div>
      <div class="stats">
        <h3>Stats</h3>
        <ul>
          ${(data.stats || [])
            .map(
              (stat) =>
                `<li><span>${capitalize(stat.stat.name)}</span><strong>${
                  stat.base_stat
                }</strong></li>`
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
