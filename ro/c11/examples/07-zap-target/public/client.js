// OBIECTIV: încărcați resursa REST publică; ruta separată de previzualizare conține intenționat XSS.
document.querySelector("#load").onclick = async () => {
  try {
    const response = await fetch("/api/cats");
    if (!response.ok) throw new Error("request_failed");
    const cats = await response.json();
    document.querySelector("#cats").replaceChildren(
      ...cats.map((cat) => {
        const item = document.createElement("li");
        item.textContent = cat.name;
        return item;
      }),
    );
    document.querySelector("#status").textContent = "Răspuns REST încărcat";
  } catch {
    document.querySelector("#status").textContent = "Cererea locală a eșuat";
  }
};
