import type { QRCode } from "qrcode";

const WIDTH = 1080;
const HEIGHT = 1350;
const PANEL_SIZE = 780;
const PANEL_TOP = 290;
const QUIET_ZONE = 4;
const FINDER_SIZE = 7;
const LOGO_SHARE = 0.22;

const COLORS = { brand: "#49265c", tint: "#eedff3", white: "#ffffff" };

const TIP_PATHS = [
  "M20 8C20 9.93293 18.433 11.5 16.5 11.5C14.567 11.5 13 9.93293 13 8C13 6.067 14.567 4.5 16.5 4.5C18.433 4.5 20 6.067 20 8Z",
  "M14.8311 4.92276C14.3768 3.51685 13.0571 2.5 11.5 2.5C9.567 2.5 8 4.067 8 6C8 7.93293 9.567 9.5 11.5 9.5C12.1043 9.5 12.6728 9.34684 13.1689 9.07723",
  "M4 13.5H6.39482C6.68897 13.5 6.97908 13.5663 7.24217 13.6936L9.28415 14.6816C9.54724 14.8089 9.83735 14.8751 10.1315 14.8751H11.1741C12.1825 14.8751 13 15.6662 13 16.642C13 16.6814 12.973 16.7161 12.9338 16.7269L10.3929 17.4295C9.93707 17.5555 9.449 17.5116 9.025 17.3064L6.84211 16.2503M13 16L17.5928 14.5889C18.407 14.3352 19.2871 14.636 19.7971 15.3423C20.1659 15.8529 20.0157 16.5842 19.4785 16.8942L11.9629 21.2305C11.4849 21.5063 10.9209 21.5736 10.3952 21.4176L4 19.5199",
];

type QrCard = {
  url: string;
  tipUrl: string;
  name: string;
};

type Context = CanvasRenderingContext2D;

function fillRoundRect(
  context: Context,
  color: string,
  x: number,
  y: number,
  size: number,
  radius: number,
) {
  context.fillStyle = color;
  context.beginPath();
  context.roundRect(x, y, size, size, radius);
  context.fill();
}

function drawTipIcon(
  context: Context,
  color: string,
  x: number,
  y: number,
  size: number,
) {
  context.save();
  context.translate(x, y);
  context.scale(size / 24, size / 24);
  context.strokeStyle = color;
  context.lineWidth = 1.5;
  context.lineCap = "round";
  context.lineJoin = "round";
  for (const path of TIP_PATHS) context.stroke(new Path2D(path));
  context.restore();
}

function drawFittedText(
  context: Context,
  text: string,
  y: number,
  { size, minSize, font }: { size: number; minSize: number; font: string },
) {
  const maxWidth = WIDTH - 160;
  let fontSize = size;
  context.font = `500 ${fontSize}px ${font}`;

  while (context.measureText(text).width > maxWidth && fontSize > minSize) {
    fontSize -= 2;
    context.font = `500 ${fontSize}px ${font}`;
  }

  const letters = Array.from(text);
  let fitted = text;
  while (context.measureText(fitted).width > maxWidth && letters.length > 1) {
    letters.pop();
    fitted = `${letters.join("").trimEnd()}…`;
  }

  context.fillText(fitted, WIDTH / 2, y);
}

function drawBackground(context: Context) {
  context.fillStyle = COLORS.brand;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  context.fillStyle = "rgba(255, 255, 255, 0.05)";
  for (let x = 54; x < WIDTH; x += 54) context.fillRect(x, 0, 2, HEIGHT);
  for (let y = 54; y < HEIGHT; y += 54) context.fillRect(0, y, WIDTH, 2);
}

function drawCode(context: Context, modules: QRCode["modules"]) {
  const count = modules.size;
  const cell = Math.floor(PANEL_SIZE / (count + QUIET_ZONE * 2));
  const codeSize = cell * count;
  const left = Math.round((WIDTH - codeSize) / 2);
  const top = PANEL_TOP + Math.round((PANEL_SIZE - codeSize) / 2);

  fillRoundRect(
    context,
    COLORS.white,
    (WIDTH - PANEL_SIZE) / 2,
    PANEL_TOP,
    PANEL_SIZE,
    64,
  );

  const finders = [
    [0, 0],
    [0, count - FINDER_SIZE],
    [count - FINDER_SIZE, 0],
  ];
  const insideFinder = (row: number, column: number) =>
    finders.some(
      ([finderRow, finderColumn]) =>
        row >= finderRow &&
        row < finderRow + FINDER_SIZE &&
        column >= finderColumn &&
        column < finderColumn + FINDER_SIZE,
    );

  for (let row = 0; row < count; row += 1) {
    for (let column = 0; column < count; column += 1) {
      if (!modules.get(row, column) || insideFinder(row, column)) continue;
      fillRoundRect(
        context,
        COLORS.brand,
        left + column * cell + 1,
        top + row * cell + 1,
        cell - 2,
        cell / 2,
      );
    }
  }

  for (const [row, column] of finders) {
    const x = left + column * cell;
    const y = top + row * cell;
    fillRoundRect(context, COLORS.brand, x, y, cell * 7, cell * 2);
    fillRoundRect(context, COLORS.white, x + cell, y + cell, cell * 5, cell * 1.3);
    fillRoundRect(context, COLORS.brand, x + cell * 2, y + cell * 2, cell * 3, cell * 0.9);
  }

  const logoSize = codeSize * LOGO_SHARE;
  const logoLeft = (WIDTH - logoSize) / 2;
  const logoTop = top + (codeSize - logoSize) / 2;
  const iconSize = logoSize * 0.74;
  const iconInset = (logoSize - iconSize) / 2;
  fillRoundRect(context, COLORS.white, logoLeft, logoTop, logoSize, logoSize * 0.3);
  drawTipIcon(
    context,
    COLORS.brand,
    logoLeft + iconInset,
    logoTop + iconInset,
    iconSize,
  );
}

export async function drawQrCard(
  canvas: HTMLCanvasElement,
  { url, tipUrl, name }: QrCard,
) {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser can't draw the QR code.");

  const font = getComputedStyle(document.body).fontFamily;
  const [{ default: qrCode }] = await Promise.all([
    import("qrcode"),
    document.fonts.load(`500 72px ${font}`),
  ]);
  const { modules } = qrCode.create(url, { errorCorrectionLevel: "H" });

  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  context.textAlign = "center";
  context.textBaseline = "alphabetic";

  drawBackground(context);
  drawCode(context, modules);

  context.fillStyle = COLORS.white;
  drawFittedText(context, `Tip ${name}`, 156, { size: 76, minSize: 48, font });
  drawFittedText(context, tipUrl, 1176, { size: 56, minSize: 34, font });

  context.fillStyle = "rgba(255, 255, 255, 0.72)";
  drawFittedText(context, "Scan with your phone camera", 228, {
    size: 42,
    minSize: 42,
    font,
  });

  context.fillStyle = COLORS.tint;
  context.textAlign = "left";
  context.font = `500 44px ${font}`;
  const iconSize = 50;
  const gap = 10;
  const wordWidth = context.measureText("tippy").width;
  const logoLeft = (WIDTH - iconSize - gap - wordWidth) / 2;
  drawTipIcon(context, COLORS.tint, logoLeft, 1235, iconSize);
  context.fillText("tippy", logoLeft + iconSize + gap, 1274);
}