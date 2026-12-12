
export function drawTemplate2({
    ctx, canvas, templateImage, backgroundImage,
    quote, name, quoteSize, nameSize, getLines,
    imagePosition = { x: 0, y: 0 }
}) {
    // Draw Template 2 artwork.
    ctx.drawImage(templateImage, 0, 0, canvas.width, canvas.height);

    // Uploaded background on the left panel.
    if (backgroundImage) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, 532, 1350);
        ctx.clip();
        drawCover(
            ctx,
            backgroundImage,
            0, 0, 532, 1350,
            imagePosition.x,
            imagePosition.y
        );
        ctx.restore();
    }

    const panelLeft = 532;
    const panelWidth = 548;
    const centerX = panelLeft + panelWidth / 2;
    const quoteMaxWidth = 440;
    const quoteTop = 285;
    const quoteBottom = 930;
    const quoteAreaHeight = quoteBottom - quoteTop;

    const quoteText = quote.trim().toUpperCase();
    const sourceText = name.trim().toUpperCase();

    let fittedSize = Math.max(20, Math.min(quoteSize, 55));
    let lines = [];

    if (quoteText) {
        lines = getLines(
            ctx,
            quoteText,
            `700 ${fittedSize}px "Montserrat"`,
            quoteMaxWidth
        );

        while (
            fittedSize > 20 &&
            lines.length * fittedSize * 1.35 > quoteAreaHeight
        ) {
            fittedSize--;

            lines = getLines(
                ctx,
                quoteText,
                `700 ${fittedSize}px "Montserrat"`,
                quoteMaxWidth
            );
        }
    }

    const lineHeight = fittedSize * 1.35;
    const totalTextHeight = lines.length * lineHeight;
    let y = quoteTop + (quoteAreaHeight - totalTextHeight) / 2;

    // Draw quote inside its clipping area.
    ctx.save();
    ctx.beginPath();
    ctx.rect(
        panelLeft + 25,
        quoteTop - 10,
        panelWidth - 50,
        quoteAreaHeight + 20
    );
    ctx.clip();

    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.font = `700 ${fittedSize}px "Montserrat"`;

    lines.forEach(line => {
        ctx.fillText(line, centerX, y);
        y += lineHeight;
    });

    ctx.restore();

    // Draw name OUTSIDE the quote clipping area.
    if (sourceText) {
        const sourceSize = Math.max(13, Math.min(nameSize, 26));

        ctx.save();
        ctx.fillStyle = "#fff";
        ctx.font = `400 ${sourceSize}px "Glacial Indifference"`;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillText(sourceText, centerX, 1118, 470);
        ctx.restore();
    }
}

function drawCover(ctx, image, x, y, width, height, offsetX = 0, offsetY = 0) {
    const scale = Math.max(width / image.width, height / image.height);
    const drawWidth = image.width * scale;
    const drawHeight = image.height * scale;

    const maxOffsetX = (drawWidth - width) / 2;
    const maxOffsetY = (drawHeight - height) / 2;

    const drawX = x + (width - drawWidth) / 2 +
        Math.max(-maxOffsetX, Math.min(maxOffsetX, offsetX));

    const drawY = y + (height - drawHeight) / 2 +
        Math.max(-maxOffsetY, Math.min(maxOffsetY, offsetY));

    ctx.drawImage(image, drawX, drawY, drawWidth, drawHeight);
}