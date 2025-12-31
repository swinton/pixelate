let img;
let pixelatedImg;
let gridSize = 256; // Number of squares horizontally and vertically

function preload() {
    img = loadImage('loveless.png');
}

function setup() {
    const canvasSize = 1024; // Use 1024x1024 for easier division
    const canvas = createCanvas(canvasSize, canvasSize);
    canvas.parent('sketch-container');
    noLoop(); // Only draw when needed
    
    // Resize image to canvas size if needed (preload ensures img is loaded)
    if (img && img.width > 0) {
        img.resize(1024, 1024);
    }
    
    // Initialize resolution display
    updateResolutionDisplay();
}

function draw() {
    if (img && img.width > 0) {
        pixelatedImg = createPixelatedImage(img);
        image(pixelatedImg, 0, 0, width, height);
        updateResolutionDisplay();
    }
}

// Function to update the resolution display
function updateResolutionDisplay() {
    const display = document.getElementById('resolution-display');
    if (display) {
        display.textContent = `Resolution: ${gridSize}×${gridSize}`;
    }
}

function createPixelatedImage(sourceImg) {
    const squareSize = sourceImg.width / gridSize;
    const pixelated = createImage(sourceImg.width, sourceImg.height);
    pixelated.loadPixels();
    
    sourceImg.loadPixels();
    
    // Process each square in the grid
    for (let gridY = 0; gridY < gridSize; gridY++) {
        for (let gridX = 0; gridX < gridSize; gridX++) {
            // Calculate the dominant color for this square
            const dominantColor = getDominantColor(
                sourceImg,
                gridX * squareSize,
                gridY * squareSize,
                squareSize
            );
            
            // Fill the entire square with the dominant color
            for (let y = 0; y < squareSize; y++) {
                for (let x = 0; x < squareSize; x++) {
                    const px = Math.floor(gridX * squareSize + x);
                    const py = Math.floor(gridY * squareSize + y);
                    
                    if (px < pixelated.width && py < pixelated.height) {
                        const index = (py * pixelated.width + px) * 4;
                        pixelated.pixels[index] = red(dominantColor);
                        pixelated.pixels[index + 1] = green(dominantColor);
                        pixelated.pixels[index + 2] = blue(dominantColor);
                        pixelated.pixels[index + 3] = alpha(dominantColor);
                    }
                }
            }
        }
    }
    
    pixelated.updatePixels();
    return pixelated;
}

function getDominantColor(sourceImg, startX, startY, size) {
    const colorCounts = {};
    let maxCount = 0;
    let dominantColor = null;
    
    // Sample pixels in the square region
    const sampleStep = Math.max(1, Math.floor(size / 10)); // Sample every Nth pixel for performance
    
    for (let y = startY; y < startY + size && y < sourceImg.height; y += sampleStep) {
        for (let x = startX; x < startX + size && x < sourceImg.width; x += sampleStep) {
            const index = (Math.floor(y) * sourceImg.width + Math.floor(x)) * 4;
            const r = sourceImg.pixels[index];
            const g = sourceImg.pixels[index + 1];
            const b = sourceImg.pixels[index + 2];
            
            // Quantize colors to reduce unique values (for better dominant color detection)
            const quantizedR = Math.floor(r / 8) * 8;
            const quantizedG = Math.floor(g / 8) * 8;
            const quantizedB = Math.floor(b / 8) * 8;
            const colorKey = `${quantizedR},${quantizedG},${quantizedB}`;
            
            colorCounts[colorKey] = (colorCounts[colorKey] || 0) + 1;
            
            if (colorCounts[colorKey] > maxCount) {
                maxCount = colorCounts[colorKey];
                dominantColor = color(r, g, b);
            }
        }
    }
    
    // If no dominant color found, use average color as fallback
    if (!dominantColor) {
        let totalR = 0, totalG = 0, totalB = 0, count = 0;
        
        for (let y = startY; y < startY + size && y < sourceImg.height; y += sampleStep) {
            for (let x = startX; x < startX + size && x < sourceImg.width; x += sampleStep) {
                const index = (Math.floor(y) * sourceImg.width + Math.floor(x)) * 4;
                totalR += sourceImg.pixels[index];
                totalG += sourceImg.pixels[index + 1];
                totalB += sourceImg.pixels[index + 2];
                count++;
            }
        }
        
        if (count > 0) {
            dominantColor = color(
                totalR / count,
                totalG / count,
                totalB / count
            );
        } else {
            dominantColor = color(128, 128, 128); // Gray fallback
        }
    }
    
    return dominantColor;
}

// Function to decrease resolution by powers of 2
function decreaseResolution() {
    if (gridSize > 1) {
        gridSize = Math.floor(gridSize / 2);
        redraw();
    }
}

// Function to increase resolution by powers of 2
function increaseResolution() {
    const maxGridSize = 1024; // Maximum grid size
    if (gridSize < maxGridSize) {
        gridSize = gridSize * 2;
        redraw();
    }
}

// Function to save canvas as 1080x1080 PNG
function saveCanvasAsPNG() {
    if (!pixelatedImg) {
        return; // No image to save
    }
    
    // Create a temporary graphics buffer at 1080x1080
    const saveBuffer = createGraphics(1080, 1080);
    
    // Draw the pixelated image scaled to 1080x1080
    saveBuffer.image(pixelatedImg, 0, 0, 1080, 1080);
    
    // Get the canvas element from the graphics buffer and save it
    const tempCanvas = saveBuffer.canvas;
    tempCanvas.toBlob(function(blob) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'pixelated-image.png';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }, 'image/png');
}

// Function to update the image from file input
function updateSketchImage(imageData) {
    img = loadImage(imageData, function(loadedImg) {
        loadedImg.resize(1024, 1024);
        redraw(); // Redraw when image is loaded
    });
}

