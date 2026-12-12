import { drawTemplate1 } from "./templates/template1.js";
import { drawTemplate2 } from "./templates/template2.js";
import { drawTemplate3 } from "./templates/template3.js";

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const backgroundUpload = document.getElementById("backgroundUpload");
const quoteInput = document.getElementById("quoteText");
const nameInput = document.getElementById("nameText");
const quoteSizeInput = document.getElementById("quoteSize");
const nameSizeInput = document.getElementById("nameSize");
const downloadButton = document.getElementById("downloadButton");
const emptyTemplate = document.getElementById("emptyTemplate");
const status = document.getElementById("status");

const templateFiles = {
    1: "QUOTE TEMPLATE.png",
    2: "QUOTE TEMPLATE 2.png"
};

let currentTemplate = 1;
let templateImage = new Image();
let backgroundImage = null;
let renderVersion = 0;

function getLines(context, text, font, maxWidth) {
    context.font = font;
    const lines = [];

    text.split("\n").forEach(paragraph => {
        if (!paragraph.trim()) {
            lines.push("");
            return;
        }

        const words = paragraph.trim().split(/\s+/);
        let line = "";

        words.forEach(word => {
            let remaining = word;

            while (remaining.length > 0) {
                const candidate = line ? `${line} ${remaining}` : remaining;

                if (context.measureText(candidate).width <= maxWidth) {
                    line = candidate;
                    remaining = "";
                } else if (line) {
                    lines.push(line);
                    line = "";
                } else {
                    let part = "";

                    for (const character of remaining) {
                        const testPart = part + character;
                        if (context.measureText(testPart).width > maxWidth && part) break;
                        part = testPart;
                    }

                    lines.push(part);
                    remaining = remaining.slice(part.length);
                }
            }
        });

        if (line) lines.push(line);
    });

    return lines;
}

function getCurrentValues() {
    return {
        ctx,
        canvas,
        templateImage,
        backgroundImage,
        quote: quoteInput.value,
        name: nameInput.value,
        quoteSize: Number(quoteSizeInput.value),
        nameSize: Number(nameSizeInput.value),
        getLines
    };
}

async function renderCanvas() {
    const version = ++renderVersion;

    if (currentTemplate === 3 || !templateImage.complete || !templateImage.naturalWidth) {
        return;
    }

    await document.fonts.ready;
    if (version !== renderVersion) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    
    const values = getCurrentValues();
    await document.fonts.load(`700 ${quoteSizeInput.value}px "Montserrat"`);
    await document.fonts.load(`400 ${nameSizeInput.value}px "Glacial Indifference"`);

    if (currentTemplate === 1) {
        drawTemplate1(values);
    } else if (currentTemplate === 2) {
        drawTemplate2(values);
    }
}

function selectTemplate(number) {
    currentTemplate = number;

    document.querySelectorAll(".template-button").forEach(button => {
        button.classList.toggle("active", Number(button.dataset.template) === number);
    });

    status.textContent = "";

    if (number === 3) {
        renderVersion++;
        canvas.hidden = true;
        emptyTemplate.hidden = false;
        downloadButton.disabled = true;
        drawTemplate3();
        return;
    }

    canvas.hidden = false;
    emptyTemplate.hidden = true;
    downloadButton.disabled = false;

    templateImage = new Image();

    templateImage.onload = () => {
        status.textContent = "";
        renderCanvas();
    };

    templateImage.onerror = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        status.textContent = `Could not load ${templateFiles[number]}. Check the filename and folder.`;
        downloadButton.disabled = true;
    };

    templateImage.src = templateFiles[number];
}

document.querySelectorAll(".template-button").forEach(button => {
    button.addEventListener("click", () => {
        selectTemplate(Number(button.dataset.template));
    });
});

backgroundUpload.addEventListener("change", event => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = loadEvent => {
        const image = new Image();

        image.onload = () => {
            backgroundImage = image;
            renderCanvas();
        };

        image.onerror = () => {
            status.textContent = "The selected background image could not be opened.";
        };

        image.src = loadEvent.target.result;
    };

    reader.readAsDataURL(file);
});

quoteInput.addEventListener("input", renderCanvas);
nameInput.addEventListener("input", renderCanvas);

quoteSizeInput.addEventListener("input", () => {
    document.getElementById("quoteSizeValue").textContent = `${quoteSizeInput.value}px`;
    renderCanvas();
});

nameSizeInput.addEventListener("input", () => {
    document.getElementById("nameSizeValue").textContent = `${nameSizeInput.value}px`;
    renderCanvas();
});

downloadButton.addEventListener("click", async () => {
    if (currentTemplate === 3) return;

    try {
        downloadButton.disabled = true;
        downloadButton.textContent = "Preparing PNG...";

        await document.fonts.load('400 38px "Merriweather"');
        await document.fonts.load('700 22px "Merriweather"');
        await renderCanvas();

        canvas.toBlob(blob => {
            if (!blob) {
                alert("PNG export failed. Please try again.");
                downloadButton.disabled = false;
                downloadButton.textContent = "Download PNG";
                return;
            }

            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `quote-template-${currentTemplate}.png`;

            document.body.appendChild(link);
            link.click();
            link.remove();

            setTimeout(() => URL.revokeObjectURL(url), 1000);

            downloadButton.disabled = false;
            downloadButton.textContent = "Download PNG";
        }, "image/png");
    } catch (error) {
        console.error("PNG export error:", error);
        alert("Could not export PNG. Check the browser console for details.");
        downloadButton.disabled = false;
        downloadButton.textContent = "Download PNG";
    }
});

document.fonts.ready.then(() => selectTemplate(1));
