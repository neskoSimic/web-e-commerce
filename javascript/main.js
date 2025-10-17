import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";

import "../css/style.css";

const dropdown = document.getElementById("departmensDropdown");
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
const poljePretrage = document.getElementById("poljePretrage");
const buttonPretraga = document.getElementById("buttonPretraga");

buttonPretraga.addEventListener("click", (e) => {
  e.preventDefault();
  const query = poljePretrage.value.trim();

  if (query === "") {
    return;
  }
  window.location.href = `departments.html?search=${encodeURIComponent(query)}`;
});
