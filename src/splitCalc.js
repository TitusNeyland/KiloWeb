// Homepage split calculator: a monthly bill divided equally between people.
// The HTML already shows the result for the default values, so the page reads
// correctly before (or without) this script.
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function initSplitCalc() {
  const form = document.getElementById("splitCalc");
  if (!form) return;
  const bill = form.querySelector("#bill");
  const people = form.querySelector("#people");
  const result = form.querySelector("#result");

  const update = () => {
    const valid = bill.value !== "" && bill.validity.valid;
    result.textContent = valid ? money.format(bill.valueAsNumber / Number(people.value)) : "Enter a valid amount";
    result.classList.toggle("invalid", !valid);
  };

  form.addEventListener("input", update);
  form.addEventListener("change", update);
  form.addEventListener("submit", (e) => e.preventDefault());
  update();
}
