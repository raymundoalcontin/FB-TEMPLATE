
export function drawTemplate1({
    ctx, canvas, templateImage, backgroundImage,
    quote, name, quoteSize, nameSize, getLines,
    imagePosition = { x: 0, y: 0 }
}) {
    const box = { x: 108, y: 930, width: 864, height: 342 };

    if (backgroundImage) {
        drawCover(
            ctx, backgroundImage,
            0, 0, canvas.width, canvas.height,
            imagePosition.x, imagePosition.y
        );
    }

    ctx.drawImage(templateImage, 0, 0, canvas.width, canvas.height);

    const leftPadding = 55;
    const rightPadding = 55;
    const topPadding = 70;
    const bottomPadding = 55;
    const gap = 25;

    const left = box.x + leftPadding;
    const maxWidth = box.width - leftPadding - rightPadding;

    const nameFont = `700 ${nameSize}px "Merriweather"`;
    const nameLineHeight = nameSize * 1.4;

    const quoteTop = box.y + topPadding;
    const bottomLimit = box.y + box.height - bottomPadding;

    const nameLines = name ? getLines(ctx, name, nameFont, maxWidth) : [];
    const nameHeight = nameLines.length * nameLineHeight;
    const nameStart = bottomLimit - nameHeight;

    const quoteBottom = name ? nameStart - gap : bottomLimit;
    const availableQuoteHeight = quoteBottom - quoteTop;

    let fittedQuoteSize = quoteSize;
    let quoteFont = `400 ${fittedQuoteSize}px "Merriweather"`;
    let quoteLines = quote ? getLines(ctx, quote, quoteFont, maxWidth) : [];
    let quoteLineHeight = fittedQuoteSize * 1.4;

    while (
        quote &&
        fittedQuoteSize > 14 &&
        quoteLines.length * quoteLineHeight > availableQuoteHeight
    ) {
        fittedQuoteSize--;
        quoteFont = `400 ${fittedQuoteSize}px "Merriweather"`;
        quoteLines = getLines(ctx, quote, quoteFont, maxWidth);
        quoteLineHeight = fittedQuoteSize * 1.4;
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(box.x, box.y, box.width, box.height);
    ctx.clip();

    ctx.textAlign = "left";
    ctx.textBaseline = "top";

    if (quote) {
        ctx.font = quoteFont;
        ctx.fillStyle = "#000";
        let y = quoteTop;

        quoteLines.forEach(line => {
            ctx.fillText(line, left, y);
            y += quoteLineHeight;
        });
    }

    if (name) {
        ctx.font = nameFont;
        ctx.fillStyle = "#d90018";
        nameLines.forEach((line, index) => {
            ctx.fillText(line, left, nameStart + index * nameLineHeight);
        });
    }

    ctx.restore();
}

function drawCover(ctx, image, x, y, width, height, offsetX = 0, offsetY = 0) {
    const scale = Math.max(width / image.width, height / image.height);
    const drawWidth = image.width * scale;
    const drawHeight = image.height * scale;

    const minX = width - drawWidth;
    const minY = height - drawHeight;

    const drawX = x + Math.max(minX, Math.min(0, offsetX)) - minX / 2;
    const drawY = y + Math.max(minY, Math.min(0, offsetY)) - minY / 2;

    ctx.drawImage(image, drawX, drawY, drawWidth, drawHeight);
}
