/** Authors deterministic synthetic PDF bytes; never used by runtime extraction. */
export const syntheticPdf = (pages: readonly string[][]) => {
  const objects: string[] = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [" +
      pages.map((_, index) => 4 + index * 2 + " 0 R").join(" ") +
      "] /Count " +
      pages.length +
      " >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];

  for (const [index, lines] of pages.entries()) {
    const stream = lines
      .map((line, row) => {
        const y = 760 - row * 14;
        const cells = line.split("\t");
        const rules =
          cells.length > 1
            ? "0.5 w 35 " +
              (y - 3) +
              " 480 14 re S 195 " +
              (y - 3) +
              " m 195 " +
              (y + 11) +
              " l S 355 " +
              (y - 3) +
              " m 355 " +
              (y + 11) +
              " l S\n"
            : "";

        return (
          rules +
          cells
            .map(
              (cell, column) =>
                "BT /F1 10 Tf " +
                (40 + column * 160) +
                " " +
                y +
                " Td (" +
                (cell + " ").replace(/[()\\]/g, (value) => "\\" + value) +
                ") Tj ET",
            )
            .join("\n")
        );
      })
      .join("\n");
    objects.push(
      "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents " +
        (5 + index * 2) +
        " 0 R >>",
      "<< /Length " +
        Buffer.byteLength(stream) +
        " >>\nstream\n" +
        stream +
        "\nendstream",
    );
  }

  let pdf = "%PDF-1.7\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(pdf));
    pdf += index + 1 + " 0 obj\n" + object + "\nendobj\n";
  });
  const xref = Buffer.byteLength(pdf);
  pdf += "xref\n0 " + (objects.length + 1) + "\n0000000000 65535 f \n";
  pdf += offsets
    .slice(1)
    .map((offset) => String(offset).padStart(10, "0") + " 00000 n \n")
    .join("");
  pdf +=
    "trailer\n<< /Size " +
    (objects.length + 1) +
    " /Root 1 0 R >>\nstartxref\n" +
    xref +
    "\n%%EOF\n";

  return Buffer.from(pdf);
};
