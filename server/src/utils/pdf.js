function sanitize(text) {
  return String(text || "")
    .replace(/[^\x09\x0A\x0D\x20-\xFF]/g, "?")
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "");
}

function escapePdf(text) {
  return sanitize(text).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function wrapLine(line, max = 95) {
  const words = line.split(/\s+/);
  const lines = [];
  let current = "";
  for (const word of words) {
    if (!word) continue;
    if (`${current} ${word}`.trim().length > max) {
      if (current) lines.push(current);
      current = word;
    } else {
      current = `${current} ${word}`.trim();
    }
  }
  lines.push(current);
  return lines;
}

function buildLines(text) {
  return sanitize(text)
    .split(/\r?\n/)
    .flatMap((line) => (line.trim() ? wrapLine(line.trim()) : [""]));
}

export function textToPdf(text, options = {}) {
  const width = 595.28;
  const height = 841.89;
  const fontSize = options.fontSize || 10;
  const leading = options.leading || 14;
  const top = 792;
  const left = 54;
  const linesPerPage = 48;
  const lines = buildLines(text);
  const pages = [];
  for (let index = 0; index < lines.length || index === 0; index += linesPerPage) {
    pages.push(lines.slice(index, index + linesPerPage));
  }

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"
  ];

  const pageRefs = [];
  for (const pageLines of pages) {
    const stream = `BT /F1 ${fontSize} Tf ${left} ${top} Td ${leading} TL\n${pageLines
      .map((line) => `(${escapePdf(line)}) Tj T*`)
      .join("\n")}\nET`;
    const streamObject = `<< /Length ${Buffer.byteLength(stream, "latin1")} >>\nstream\n${stream}\nendstream`;
    objects.push(streamObject);
    const contentId = objects.length;
    const pageObject = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contentId} 0 R >>`;
    objects.push(pageObject);
    pageRefs.push(`${objects.length} 0 R`);
  }

  objects[1] = `<< /Type /Pages /Kids [${pageRefs.join(" ")}] /Count ${pageRefs.length} >>`;

  let body = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets[index + 1] = Buffer.byteLength(body, "latin1");
    body += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xrefOffset = Buffer.byteLength(body, "latin1");
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let index = 1; index <= objects.length; index += 1) {
    body += `${String(offsets[index]).padStart(10, "0")} 00000 n \n`;
  }
  body += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return Buffer.from(body, "latin1");
}
