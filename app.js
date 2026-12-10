
const imageInput = document.getElementById("imageInput");
const preview = document.getElementById("preview");
const emptyState = document.getElementById("emptyState");
const analyzeBtn = document.getElementById("analyzeBtn");
const downloadBtn = document.getElementById("downloadBtn");
const canvas = document.getElementById("analysisCanvas");
const ctx = canvas.getContext("2d", { willReadFrequently: true });

let currentImage = null;
let latestResult = null;

// LOAD IMAGE
function setImage(src, name) {
  const img = new Image();

  img.onload = () => {
    currentImage = img;
    preview.src = src;
    preview.hidden = false;
    emptyState.hidden = true;
    analyzeBtn.disabled = false;
    downloadBtn.disabled = true;
    latestResult = null;

    document.getElementById("fileName").textContent = name;
    document.getElementById("resultPlaceholder").hidden = false;
    document.getElementById("resultContent").hidden = true;
  };

  img.onerror = () => alert("Unable to load image.");
  img.src = src;
}

// IMAGE UPLOAD
imageInput.addEventListener("change", () => {
  const file = imageInput.files[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("Please upload an image.");
    return;
  }

  const reader = new FileReader();

  reader.onload = e => {
    setImage(e.target.result, file.name);
  };

  reader.readAsDataURL(file);
});

// DEMO IMAGE GENERATOR
function makeDemo(type) {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 400;

  const g = c.getContext("2d");
  g.fillStyle = "#f5e9ef";
  g.fillRect(0, 0, 640, 400);

  for (let i = 0; i < 240; i++) {
    const x = Math.random() * 640;
    const y = Math.random() * 400;

    g.save();
    g.translate(x, y);
    g.rotate(Math.random() * Math.PI);

    if (type === "positive") {
      g.fillStyle = "#7041a8";
      g.beginPath();
      g.ellipse(0, 0, 5, 9, 0, 0, Math.PI * 2);
      g.fill();
    } else {
      g.fillStyle = "#df5d89";
      g.beginPath();
      g.roundRect(-8, -3, 16, 6, 3);
      g.fill();
    }

    g.restore();
  }

  setImage(
    c.toDataURL("image/png"),
    type === "positive"
      ? "Purple Gram-positive example"
      : "Pink Gram-negative example"
  );
}

document.getElementById("demoPositive")
  .addEventListener("click", () => makeDemo("positive"));

document.getElementById("demoNegative")
  .addEventListener("click", () => makeDemo("negative"));

// CLEAR IMAGE
document.getElementById("clearBtn").addEventListener("click", () => {
  currentImage = null;
  latestResult = null;
  imageInput.value = "";

  preview.hidden = true;
  preview.removeAttribute("src");
  emptyState.hidden = false;

  analyzeBtn.disabled = true;
  downloadBtn.disabled = true;

  document.getElementById("fileName").textContent =
    "No image selected.";

  document.getElementById("resultPlaceholder").hidden = false;
  document.getElementById("resultContent").hidden = true;
});

// COLOUR CLASSIFICATION
function classifyPixel(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const saturation = max === 0 ? 0 : (max - min) / max;

  const purple =
    b > 65 &&
    r > 45 &&
    b > g * 1.12 &&
    r > g * 1.08 &&
    Math.abs(r - b) < 115 &&
    saturation > 0.20;

  const pink =
    r > 115 &&
    r > b * 1.08 &&
    b > g * 1.05 &&
    saturation > 0.16;

  if (purple) return "purple";
  if (pink) return "pink";

  return "other";
}

// ANALYSE IMAGE
analyzeBtn.addEventListener("click", () => {
  if (!currentImage) return;

  const scale = Math.min(
    1,
    900 / Math.max(
      currentImage.naturalWidth,
      currentImage.naturalHeight
    )
  );

  canvas.width = Math.round(currentImage.naturalWidth * scale);
  canvas.height = Math.round(currentImage.naturalHeight * scale);

  ctx.drawImage(currentImage, 0, 0, canvas.width, canvas.height);

  const pixels = ctx.getImageData(
    0, 0, canvas.width, canvas.height
  ).data;

  let purple = 0;
  let pink = 0;

  for (let i = 0; i < pixels.length; i += 8) {
    if (pixels[i + 3] < 80) continue;

    const result = classifyPixel(
      pixels[i],
      pixels[i + 1],
      pixels[i + 2]
    );

    if (result === "purple") purple++;
    if (result === "pink") pink++;
  }

  const total = purple + pink;

  const purplePct = total ? purple / total * 100 : 0;
  const pinkPct = total ? pink / total * 100 : 0;

  let title;
  let description;
  let colour;

  if (total < 10 || Math.max(purplePct, pinkPct) < 55) {
    title = "Mixed / Unclear Result";
    description = "No strong purple or pink colour pattern detected.";
    colour = "#999999";
  } else if (purplePct > pinkPct) {
    title = "GRAM POSITIVE";
    description =
      "Purple / Violet colour detected. This is the typical Gram-positive staining pattern.";
    colour = "#7043aa";
  } else {
    title = "GRAM NEGATIVE";
    description =
      "Pink / Red colour detected. This is the typical Gram-negative staining pattern.";
    colour = "#df648c";
  }

  latestResult = {
    title,
    description,
    purplePct,
    pinkPct,
    total
  };

  document.getElementById("resultPlaceholder").hidden = true;
  document.getElementById("resultContent").hidden = false;

  document.getElementById("resultTitle").textContent = title;
  document.getElementById("resultDescription").textContent = description;

  document.getElementById("resultSwatch").style.background = colour;

  document.getElementById("purplePct").textContent =
    purplePct.toFixed(1) + "%";

  document.getElementById("pinkPct").textContent =
    pinkPct.toFixed(1) + "%";

  document.getElementById("purpleBar").style.width =
    purplePct + "%";

  document.getElementById("pinkBar").style.width =
    pinkPct + "%";

  document.getElementById("confidenceText").textContent =
    total + " coloured pixels detected.";

  downloadBtn.disabled = false;
});

// DOWNLOAD RESULT
downloadBtn.addEventListener("click", () => {
  if (!latestResult) return;

  const report = `
GRAM STAIN ANALYSIS REPORT

Result: ${latestResult.title}

Purple pixels: ${latestResult.purplePct.toFixed(1)}%

Pink pixels: ${latestResult.pinkPct.toFixed(1)}%

${latestResult.description}

Educational estimate only. Not a clinical diagnosis.
`;

  const blob = new Blob([report], {
    type: "text/plain"
  });

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");

  a.href = url;
  a.download = "gram-stain-result.txt";
  a.click();

  URL.revokeObjectURL(url);
});

// OFFLINE SUPPORT
if ("serviceWorker" in navigator &&
    location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js")
      .catch(error => console.log("Service worker error:", error));
  });
}
