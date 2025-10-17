import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";

import "../css/style.css";

const dropdown = document.getElementById("departmentsDropdown");
const div = document.getElementById("odjeljenjaIliPretraga");
const params = new URLSearchParams(location.search);
let sviObjekti = [];
let filtriranaLista = [];
let trenutnaStranica = 0;
const brojStranica = 10;

const poljePretrage = document.getElementById("poljePretrage");
const buttonPretraga = document.getElementById("buttonPretraga");

buttonPretraga.addEventListener("click", (e) => {
  e.preventDefault();
  const query = poljePretrage.value.trim();
  console.log("Pretraga za:", query);

  if (query === "") {
    return;
  }
  pretraziEksponate(query);
});

try {
  const response = await fetch(
    "https://collectionapi.metmuseum.org/public/collection/v1/departments"
  );
  const data = await response.json();
  const departments = data.departments;
  departments.forEach((odjeljenje) => {
    const li = document.createElement("li");
    li.innerHTML = `<a class="dropdown-item" href="departments.html?departmentId=${
      odjeljenje.departmentId
    }&displayName=${encodeURIComponent(odjeljenje.displayName)}">${
      odjeljenje.displayName
    }</a>`;
    dropdown.appendChild(li);
  });
} catch (error) {
  console.error("Greška prilikom učitavanja odjeljenja:", error);
}

const naslov = params.get("displayName") || "Pretraga";
const h1 = document.createElement("h1");
h1.textContent = naslov;
div.appendChild(h1);

const departmentId = params.get("departmentId");

async function fetchEksponati() {
  const response = await fetch(
    `https://collectionapi.metmuseum.org/public/collection/v1/objects?departmentIds=${departmentId}`
  );
  const data = await response.json();
  sviObjekti = data.objectIDs;

  //prikaziEksponate();
  ucitajJos();
}
async function pretraziEksponate(searchQuery) {
  const response = await fetch(
    `https://collectionapi.metmuseum.org/public/collection/v1/search?q=${encodeURIComponent(
      searchQuery
    )}`
  );
  const data = await response.json();
  sviObjekti = data.objectIDs;
  ucitajJos();
}

async function ucitajJos() {
  const start = trenutnaStranica;
  const end = start + brojStranica;
  const sledeci = sviObjekti.slice(start, end);

  if (sledeci.length === 0) {
    document.getElementById("loadMoreBtn").disabled = true;
    document.getElementById("loadMoreBtn").textContent = "Nema više eksponata";
    return;
  }

  await prikaziEksponate(sledeci);

  trenutnaStranica = end;
}

document.getElementById("loadMoreBtn").addEventListener("click", ucitajJos);

async function prikaziEksponate(objektiZaPrikaz) {
  /*const start = (trenutnaStranica - 1) * brojStranica;
  const end = start + brojStranica;
  const objektiZaPrikaz = sviObjekti.slice(start, end);*/

  const listaEksponata = document.getElementById("listaEksponata");
  listaEksponata.innerHTML = "";

  for (const objectId of objektiZaPrikaz) {
    const response = await fetch(
      `https://collectionapi.metmuseum.org/public/collection/v1/objects/${objectId}`
    );

    const eksponati = await response.json();

    const kartica = document.createElement("div");
    const href = `details.html?id=${eksponati.objectID}`;
    kartica.className = "col-md-4 mb-4";
    kartica.innerHTML = `
      <div class="card h-100">
        <img src="${
          eksponati.primaryImageSmall ||
          eksponati.primaryImage ||
          "./assets/nemaslike.png"
        }" class="card-img-top" alt="${eksponati.title}">      
        <div class="card-body d-flex flex-column"> 
            <h5 class="card-title">${eksponati.title}</h5>
            <a href="${href}" class="btn btn-primary">Pogledaj detalje</a>

`;
    listaEksponata.appendChild(kartica);
  }
  //kreirajPaginaciju();
}
/*async function kreirajPaginaciju() {
  const ukupnoStranica = Math.ceil(sviObjekti.length / brojStranica);
  const paginacija = document.getElementById("paginacija");
  paginacija.innerHTML = "";
  for (let i = 1; i <= ukupnoStranica; i++) {
    const button = document.createElement("button");
    button.className = `btn btn-sm ${
      i === trenutnaStranica ? "btn-primary" : "btn-outline-primary"
    } mx-1`;
    button.textContent = i;
    button.addEventListener("click", () => {
      trenutnaStranica = i;
      prikaziEksponate();
    });
    paginacija.appendChild(button);
  }
}*/

//fetchEksponati();

const searchQuery = params.get("search");
if (searchQuery) {
  pretraziEksponate(searchQuery);
} else {
  fetchEksponati();
}
