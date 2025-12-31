let img;

function preload() {
    img = loadImage('loveless.png');
}

function setup() {
    const canvasSize = 1080;
    const canvas = createCanvas(canvasSize, canvasSize);
    canvas.parent('sketch-container');
}

function draw() {
    if (img) {
        image(img, 0, 0, width, height);
    }
}

// Function to update the image from file input
function updateSketchImage(imageData) {
    img = loadImage(imageData);
}

