// GOAL: load the public REST resource; the separate preview route is the intentional XSS sink.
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
    document.querySelector("#status").textContent = "REST response loaded";
  } catch {
    document.querySelector("#status").textContent = "Local request failed";
  }
};
