const templates = {
  story: {
    width: 1080,
    height: 1920,
    content: { x: 0, y: 0, w: 1080, h: 1920 },
    frame: { x: 120, y: 210, w: 840, h: 1320 },
    title: "STORY MODE",
    subtitle: "Vertical 9:16",
    frameSrc: "assets/molduras/story.png",
  },
  feed: {
    width: 1080,
    height: 1350,
    content: { x: 0, y: 135, w: 1080, h: 1080 },
    frame: { x: 110, y: 165, w: 860, h: 1020 },
    title: "FEED MODE",
    subtitle: "Instagram 4:5",
    frameSrc: "assets/molduras/feed.png",
  },
};

const state = {
  template: "story",
  image: null,
  imageUrl: null,
  scale: 1,
  offsetX: 0,
  offsetY: 0,
  dragging: false,
  dragStartX: 0,
  dragStartY: 0,
  frameImages: {},
};

const canvas = document.getElementById("previewCanvas");
const ctx = canvas.getContext("2d");
const photoInput = document.getElementById("photoInput");
const zoomInput = document.getElementById("zoomInput");
const downloadBtn = document.getElementById("downloadBtn");
const resetBtn = document.getElementById("resetBtn");
const heroCta = document.getElementById("heroCta");
const previewPanel = document.querySelector(".preview-panel");
const frameButtons = document.querySelectorAll(".frame-card");

function resizeCanvas() {
  const template = templates[state.template];
  const shell = canvas.parentElement;
  const maxWidth = Math.max(280, shell.clientWidth - 24);
  const maxHeight = Math.max(280, shell.clientHeight - 24);
  const widthFromHeight = maxHeight / (template.height / template.width);
  canvas.width = template.width;
  canvas.height = template.height;
  canvas.style.aspectRatio = `${template.width} / ${template.height}`;
  canvas.style.maxWidth = `${Math.min(maxWidth, widthFromHeight)}px`;
  canvas.style.height = "auto";
  render();
}

function fitImage() {
  if (!state.image) return;

  const template = templates[state.template];
  const area = template.content;
  const scaleX = area.w / state.image.width;
  const scaleY = area.h / state.image.height;
  const coverScale = Math.max(scaleX, scaleY);

  state.scale = coverScale;
  state.offsetX = 0;
  state.offsetY = 0;
  zoomInput.min = String(Math.max(0.1, coverScale * 0.25));
  zoomInput.max = String(Math.max(4, coverScale * 2.5));
  zoomInput.value = coverScale.toFixed(2);
}

function drawBackground(template) {
  const { width, height } = template;

  const background = ctx.createLinearGradient(0, 0, width, height);
  background.addColorStop(0, "#060913");
  background.addColorStop(0.5, "#0b1022");
  background.addColorStop(1, "#05060b");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = "rgba(66, 245, 245, 0.08)";
  ctx.fillRect(0, 0, width, 18);
  ctx.fillStyle = "rgba(255, 79, 216, 0.06)";
  ctx.fillRect(width * 0.65, 0, width * 0.35, height);
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = 0.12;
  ctx.strokeStyle = "rgba(255,255,255,0.5)";
  ctx.lineWidth = 2;
  for (let y = 80; y < height; y += 84) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFrame(template) {
  const { frame, width, height } = template;
  const radius = 42;

  const frameImage = state.frameImages[state.template];
  if (frameImage) {
    const imageRatio = frameImage.width / frameImage.height;
    const canvasRatio = width / height;
    let drawW = width;
    let drawH = height;
    let drawX = 0;
    let drawY = 0;

    if (imageRatio > canvasRatio) {
      drawH = width / imageRatio;
      drawY = (height - drawH) / 2;
    } else {
      drawW = height * imageRatio;
      drawX = (width - drawW) / 2;
    }

    ctx.drawImage(frameImage, drawX, drawY, drawW, drawH);
    return;
  }

  ctx.save();
  ctx.shadowColor = "rgba(66, 245, 245, 0.28)";
  ctx.shadowBlur = 26;
  ctx.fillStyle = "rgba(7, 12, 24, 0.9)";
  roundRect(ctx, frame.x, frame.y, frame.w, frame.h, radius);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.lineWidth = 8;
  ctx.strokeStyle = "rgba(66, 245, 245, 0.92)";
  roundRect(ctx, frame.x, frame.y, frame.w, frame.h, radius);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
  roundRect(ctx, frame.x + 10, frame.y + 10, frame.w - 20, frame.h - 20, radius - 10);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.font = '700 28px "Space Grotesk", sans-serif';
  ctx.textAlign = "left";
  ctx.fillText(template.title, 72, 92);
  ctx.fillStyle = "rgba(170, 179, 209, 0.9)";
  ctx.font = '500 22px "Space Grotesk", sans-serif';
  ctx.fillText(template.subtitle, 72, 126);
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = "rgba(255,79,216,0.8)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(58, height - 64);
  ctx.lineTo(width * 0.26, height - 64);
  ctx.stroke();

  ctx.strokeStyle = "rgba(66,245,245,0.8)";
  ctx.beginPath();
  ctx.moveTo(width * 0.74, height - 64);
  ctx.lineTo(width - 58, height - 64);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.fillStyle = "rgba(255,255,255,0.88)";
  ctx.font = '700 56px "Space Grotesk", sans-serif';
  ctx.textAlign = "left";
  ctx.fillText("ORGULHO DE SER", 72, height - 130);
  ctx.fillStyle = "#42f5f5";
  ctx.fillText("SPTECH", 72, height - 74);
  ctx.restore();
}

function drawImage(template) {
  if (!state.image) return;

  const { content } = template;
  const img = state.image;
  const scale = state.scale;
  const drawnW = img.width * scale;
  const drawnH = img.height * scale;
  const centerX = content.x + content.w / 2 + state.offsetX;
  const centerY = content.y + content.h / 2 + state.offsetY;
  const x = centerX - drawnW / 2;
  const y = centerY - drawnH / 2;

  ctx.save();
  roundRect(ctx, content.x, content.y, content.w, content.h, 0);
  ctx.clip();
  ctx.drawImage(img, x, y, drawnW, drawnH);
  ctx.restore();
}

function render() {
  const template = templates[state.template];
  drawBackground(template);
  drawImage(template);
  drawFrame(template);

  downloadBtn.disabled = !state.image;
  downloadBtn.classList.toggle("is-ready", Boolean(state.image));
}

function roundRect(context, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + w, y, x + w, y + h, radius);
  context.arcTo(x + w, y + h, x, y + h, radius);
  context.arcTo(x, y + h, x, y, radius);
  context.arcTo(x, y, x + w, y, radius);
  context.closePath();
}

function setTemplate(templateName) {
  state.template = templateName;
  frameButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.template === templateName);
  });
  fitImage();
  resizeCanvas();
}

function loadImage(file) {
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    const image = new Image();
    image.onload = () => {
      state.image = image;
      state.imageUrl = null;
      fitImage();
      render();
      if (window.matchMedia("(max-width: 640px)").matches) {
        window.requestAnimationFrame(() => {
          previewPanel.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      }
    };
    image.src = reader.result;
  };
  reader.readAsDataURL(file);
}

function loadFrameImage(templateName) {
  const template = templates[templateName];

  return new Promise((resolve) => {
    const frameUrl = new URL(template.frameSrc, window.location.href);
    frameUrl.searchParams.set("v", "20261214");

    fetch(frameUrl, { cache: "no-store" })
      .then((response) => response.blob())
      .then((blob) => {
        const url = URL.createObjectURL(blob);
        const image = new Image();

        image.onload = () => {
          state.frameImages[templateName] = image;
          URL.revokeObjectURL(url);
          resolve(true);
          render();
        };

        image.onerror = () => {
          state.frameImages[templateName] = null;
          URL.revokeObjectURL(url);
          resolve(false);
          render();
        };

        image.src = url;
      })
      .catch(() => {
        const fallback = new Image();
        fallback.onload = () => {
          state.frameImages[templateName] = fallback;
          resolve(true);
          render();
        };
        fallback.onerror = () => {
          state.frameImages[templateName] = null;
          resolve(false);
          render();
        };
        fallback.src = frameUrl.href;
      });
  });
}

function resetAdjustments() {
  fitImage();
  render();
}

function downloadImage() {
  if (!state.image) return;

  const template = templates[state.template];
  const exportCanvas = document.createElement("canvas");
  const exportCtx = exportCanvas.getContext("2d");
  const crop =
    state.template === "feed"
      ? { x: 0, y: 135, w: 1080, h: 1080 }
      : { x: 0, y: 0, w: template.width, h: template.height };

  exportCanvas.width = crop.w;
  exportCanvas.height = crop.h;
  exportCtx.drawImage(canvas, crop.x, crop.y, crop.w, crop.h, 0, 0, crop.w, crop.h);

  exportCanvas.toBlob((blob) => {
    if (!blob) return;

    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.download = `orgulho-sptech-${state.template}.png`;
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, "image/png");
}

frameButtons.forEach((button) => {
  button.addEventListener("click", () => setTemplate(button.dataset.template));
});

photoInput.addEventListener("change", (event) => {
  loadImage(event.target.files?.[0]);
});

zoomInput.addEventListener("input", (event) => {
  state.scale = Number(event.target.value);
  render();
});

resetBtn.addEventListener("click", resetAdjustments);
downloadBtn.addEventListener("click", downloadImage);
heroCta.addEventListener("click", () => {
  document.getElementById("editor").scrollIntoView({ behavior: "smooth", block: "start" });
});

canvas.addEventListener("pointerdown", (event) => {
  if (!state.image) return;
  canvas.setPointerCapture(event.pointerId);
  state.dragging = true;
  state.dragStartX = event.clientX;
  state.dragStartY = event.clientY;
});

canvas.addEventListener("pointermove", (event) => {
  if (!state.dragging || !state.image) return;
  const scale = canvas.width / canvas.getBoundingClientRect().width;
  const deltaX = (event.clientX - state.dragStartX) * scale;
  const deltaY = (event.clientY - state.dragStartY) * scale;
  state.offsetX += deltaX;
  state.offsetY += deltaY;
  state.dragStartX = event.clientX;
  state.dragStartY = event.clientY;
  render();
});

canvas.addEventListener("pointerup", () => {
  state.dragging = false;
});

canvas.addEventListener("pointercancel", () => {
  state.dragging = false;
});

window.addEventListener("resize", resizeCanvas);

if (document.fonts?.ready) {
  document.fonts.ready.then(() => render()).catch(() => {});
}

loadFrameImage("story");
loadFrameImage("feed");

setTemplate("story");
resizeCanvas();
