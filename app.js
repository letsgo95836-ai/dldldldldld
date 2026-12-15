const samples = window.samplePages;
const screens = ["home", "register", "list"];
function pageTile(page, preview = false) {
  const wrapper = document.createElement("div");
  const sheet = document.createElement("div");
  sheet.className = "sheet" + (!preview && page.candidate ? " candidate" : "");
  if (preview && !page.candidate) {
    const ink = document.createElement("div"); ink.className = "ink"; sheet.append(ink);
  }
  if (!preview && page.candidate) {
    const badge = document.createElement("span"); badge.className = "badge"; badge.textContent = "후보"; sheet.append(badge);
  }
  const caption = document.createElement("div"); caption.className = "page-label"; caption.textContent = page.number + "p";
  wrapper.append(sheet, caption);
  return wrapper;
}
for (const selector of ["#thumbnails", "#original", "#result"]) {
  document.querySelector(selector).replaceChildren(...samples.map(page => pageTile({...page, candidate: false}, selector !== "#thumbnails")));
}
document.querySelector("#page-list").replaceChildren(...samples.map(page => {
  const tile = pageTile(page);
  if (page.candidate) {
    const label = document.createElement("label");
    const checkbox = document.createElement("input"); checkbox.type = "checkbox";
    checkbox.addEventListener("change", () => {
      document.querySelector("#kept").textContent = checkbox.checked ? "1페이지" : "0페이지";
      document.querySelector("#removed").textContent = checkbox.checked ? "0페이지" : "1페이지";
    });
    label.append(checkbox, " 유지"); tile.querySelector(".page-label").append(label);
  }
  return tile;
}));
function navigate() {
  const target = location.hash.slice(1);
  const current = screens.includes(target) ? target : "home";
  screens.forEach(id => { document.getElementById(id).hidden = current !== id; });
  document.querySelectorAll("nav button").forEach(button => {
    if (button.dataset.page === current) button.setAttribute("aria-current", "step");
    else button.removeAttribute("aria-current");
  });
}
document.querySelectorAll("[data-page]").forEach(button => button.addEventListener("click", () => { location.hash = button.dataset.page; }));
window.addEventListener("hashchange", navigate);
navigate();
for (const id of ["scale", "margin"]) {
  document.getElementById(id).addEventListener("input", event => {
    document.getElementById(id + "-value").textContent = event.target.value + (id === "scale" ? "%" : "mm");
  });
}
document.querySelector("#range").addEventListener("input", event => {
  const value = event.target.value.trim();
  let error = "";
  if (value) {
    if (!/^\d+(?:\s*-\s*\d+)?(?:\s*,\s*\d+(?:\s*-\s*\d+)?)*$/.test(value)) {
      error = "페이지 범위를 올바르게 입력해 주세요. (예: 1-5, 8, 10-12)";
    } else {
      for (const part of value.split(",")) {
        const [start, end = start] = part.split("-").map(Number);
        if (start > end) { error = "시작 페이지는 끝 페이지보다 작거나 같아야 합니다."; break; }
        if (start < 1 || end > samples.length) { error = "전체 페이지 수를 확인하고 올바른 범위를 입력해 주세요."; break; }
      }
    }
  }
  document.querySelector("#range-error").textContent = error;
  document.querySelector("#range").setAttribute("aria-invalid", String(Boolean(error)));
  document.querySelector("#optimize").disabled = Boolean(error);
});
document.querySelector("#file").addEventListener("change", event => {
  const file = event.target.files[0];
  if (!file) return;
  const error = file.size > 20 * 1024 * 1024 ? "20MB 이하의 PDF 파일을 선택해 주세요." :
    !/\.pdf$/i.test(file.name) ? "파일을 읽을 수 없습니다. 정상적인 PDF 파일을 선택해 주세요." : "";
  document.querySelector("#file-error").textContent = error;
  document.querySelector("#file-status").textContent = error ? "샘플.pdf · 5페이지 · 화면 확인용 샘플" :
    file.name + " · 선택됨 (실제 파일 분석 미지원, 샘플 5페이지 표시 유지)";
});
for (const group of ["print", "billing"]) {
  document.querySelectorAll("[data-" + group + "]").forEach(button => button.addEventListener("click", () => {
    document.querySelectorAll("[data-" + group + "]").forEach(item => item.setAttribute("aria-pressed", String(item === button)));
    if (group === "print") document.querySelector("#original-count").textContent = button.dataset.print === "double" ? "3장" : "5장";
  }));
}
