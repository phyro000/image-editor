'use strict';

// Canvas and context
const canvas = document.getElementById("visibleCanvas");
const context = canvas.getContext("2d");

// File input
const fileBrowser = document.getElementById("fileBrowser");

// Buttons
const btnOriginal = document.getElementById("btnOriginal");
const btnGrayscale = document.getElementById("btnGrayscale");
const btnSepia = document.getElementById("btnSepia");
const btnNegative = document.getElementById("btnNegative");
const btnPixelate = document.getElementById("btnPixelate");
const btnDownload = document.getElementById("btnDownload");

// Brightness slider
const brightnessSlider = document.getElementById("brightnessSlider");
const brightnessValue = document.getElementById("brightnessValue");

// Color picker
const colorDisplay = document.getElementById("colorDisplay");
const colorValue = document.getElementById("colorValue");

// Store original image data and base before brightness
let originalImageData = null;
let currentImage = null;
let baseBeforeBrightness = null;
let currentBrightness = 0;

// Load image from file
fileBrowser.addEventListener("change", function (e) {
    const reader = new FileReader();

    reader.addEventListener("load", function (e) {
        const dataUrl = e.target.result;
        const img = document.createElement("img");

        img.addEventListener("load", function () {
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;
            
            context.drawImage(img, 0, 0);
            
            originalImageData = context.getImageData(0, 0, canvas.width, canvas.height);
            baseBeforeBrightness = context.getImageData(0, 0, canvas.width, canvas.height);
            
            currentImage = img;
            currentBrightness = 0;
            
            enableControls();
        });

        img.src = dataUrl;
    });

    reader.readAsDataURL(e.target.files[0]);
});

function enableControls() {
    btnOriginal.disabled = false;
    btnGrayscale.disabled = false;
    btnSepia.disabled = false;
    btnNegative.disabled = false;
    btnPixelate.disabled = false;
    btnDownload.disabled = false;
    brightnessSlider.disabled = false;
}

// Save current state before brightness is applied
function saveBaseBeforeBrightness() {
    baseBeforeBrightness = context.getImageData(0, 0, canvas.width, canvas.height);
}

// Apply brightness to base image
function applyBrightness(brightness) {
    const imageData = new ImageData(
        new Uint8ClampedArray(baseBeforeBrightness.data),
        baseBeforeBrightness.width,
        baseBeforeBrightness.height
    );
    const data = imageData.data;
    
    for (let i = 0; i < data.length; i += 4) {
        data[i] += brightness;
        data[i + 1] += brightness;
        data[i + 2] += brightness;
    }
    
    context.putImageData(imageData, 0, 0);
}

// Restore original image (Requirement #1)
btnOriginal.addEventListener("click", function () {
    if (originalImageData) {
        context.putImageData(originalImageData, 0, 0);
        brightnessSlider.value = 0;
        brightnessValue.textContent = "0";
        currentBrightness = 0;
        saveBaseBeforeBrightness();
    }
});

// Grayscale effect (Requirement #2)
btnGrayscale.addEventListener("click", function () {
    if (!originalImageData) return;
    
    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    
    for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        
        const gray = 0.299 * r + 0.587 * g + 0.114 * b;
        
        data[i] = gray;
        data[i + 1] = gray;
        data[i + 2] = gray;
    }
    
    context.putImageData(imageData, 0, 0);
    saveBaseBeforeBrightness();
    
    // Reapply current brightness
    if (currentBrightness !== 0) {
        applyBrightness(currentBrightness);
    }
});

// Sepia effect (Requirement #3)
btnSepia.addEventListener("click", function () {
    if (!originalImageData) return;
    
    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    
    for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        
        const tr = 0.393 * r + 0.769 * g + 0.189 * b;
        const tg = 0.349 * r + 0.686 * g + 0.168 * b;
        const tb = 0.272 * r + 0.534 * g + 0.131 * b;
        
        data[i] = Math.min(255, tr);
        data[i + 1] = Math.min(255, tg);
        data[i + 2] = Math.min(255, tb);
    }
    
    context.putImageData(imageData, 0, 0);
    saveBaseBeforeBrightness();
    
    // Reapply current brightness
    if (currentBrightness !== 0) {
        applyBrightness(currentBrightness);
    }
});

// Negative effect (Requirement #4)
btnNegative.addEventListener("click", function () {
    if (!originalImageData) return;
    
    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    
    for (let i = 0; i < data.length; i += 4) {
        data[i] = 255 - data[i];
        data[i + 1] = 255 - data[i + 1];
        data[i + 2] = 255 - data[i + 2];
    }
    
    context.putImageData(imageData, 0, 0);
    saveBaseBeforeBrightness();
    
    // Reapply current brightness
    if (currentBrightness !== 0) {
        applyBrightness(currentBrightness);
    }
});

// Pixelate effect (Requirement #7)
btnPixelate.addEventListener("click", function () {
    if (!originalImageData) return;
    
    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    
    const pixelSize = 10; // Size of each pixelated block
    
    // Loop through image in blocks
    for (let y = 0; y < canvas.height; y += pixelSize) {
        for (let x = 0; x < canvas.width; x += pixelSize) {
            
            // Calculate average color of the block
            let r = 0, g = 0, b = 0, count = 0;
            
            for (let dy = 0; dy < pixelSize; dy++) {
                for (let dx = 0; dx < pixelSize; dx++) {
                    const py = y + dy;
                    const px = x + dx;
                    
                    // Check if pixel is within canvas bounds
                    if (px < canvas.width && py < canvas.height) {
                        const index = (py * canvas.width + px) * 4;
                        r += data[index];
                        g += data[index + 1];
                        b += data[index + 2];
                        count++;
                    }
                }
            }
            
            // Calculate average
            r = Math.floor(r / count);
            g = Math.floor(g / count);
            b = Math.floor(b / count);
            
            // Fill the entire block with the average color
            for (let dy = 0; dy < pixelSize; dy++) {
                for (let dx = 0; dx < pixelSize; dx++) {
                    const py = y + dy;
                    const px = x + dx;
                    
                    if (px < canvas.width && py < canvas.height) {
                        const index = (py * canvas.width + px) * 4;
                        data[index] = r;
                        data[index + 1] = g;
                        data[index + 2] = b;
                    }
                }
            }
        }
    }
    
    context.putImageData(imageData, 0, 0);
    saveBaseBeforeBrightness();
    
    // Reapply current brightness
    if (currentBrightness !== 0) {
        applyBrightness(currentBrightness);
    }
});

// Download filtered image (Requirement #5)
btnDownload.addEventListener("click", function () {
    if (!originalImageData) return;
    
    const dataURL = canvas.toDataURL("image/png");
    const downloadLink = document.createElement("a");
    downloadLink.href = dataURL;
    downloadLink.download = "filtered-image.png";
    downloadLink.click();
});

// Brightness slider (Requirement #6)
brightnessSlider.addEventListener("input", function () {
    if (!originalImageData) return;
    
    const brightness = parseInt(brightnessSlider.value);
    brightnessValue.textContent = brightness;
    currentBrightness = brightness;
    
    applyBrightness(brightness);
});

// Color Picker (Requirement #9) with click-to-lock
let colorLocked = false;
let lockedColor = { r: 0, g: 0, b: 0 };

canvas.addEventListener("mousemove", function (e) {
    if (!originalImageData || colorLocked) return;
    
    // Get mouse position relative to canvas
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor(e.clientX - rect.left);
    const y = Math.floor(e.clientY - rect.top);
    
    // Make sure we're within canvas bounds
    if (x >= 0 && x < canvas.width && y >= 0 && y < canvas.height) {
        // Get pixel data at mouse position
        const imageData = context.getImageData(x, y, 1, 1);
        const data = imageData.data;
        
        const r = data[0];
        const g = data[1];
        const b = data[2];
        
        // Update color display box
        colorDisplay.style.backgroundColor = `rgb(${r}, ${g}, ${b})`;
        
        // Update color value text
        colorValue.textContent = `RGB(${r}, ${g}, ${b}) | HEX: ${rgbToHex(r, g, b)}`;
    }
});

// Click to lock color
canvas.addEventListener("click", function (e) {
    if (!originalImageData) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor(e.clientX - rect.left);
    const y = Math.floor(e.clientY - rect.top);
    
    if (x >= 0 && x < canvas.width && y >= 0 && y < canvas.height) {
        const imageData = context.getImageData(x, y, 1, 1);
        const data = imageData.data;
        
        lockedColor.r = data[0];
        lockedColor.g = data[1];
        lockedColor.b = data[2];
        
        colorLocked = true;
        
        // Update display
        colorDisplay.style.backgroundColor = `rgb(${lockedColor.r}, ${lockedColor.g}, ${lockedColor.b})`;
        colorDisplay.style.border = '3px solid #F4B342';
        colorValue.textContent = `🔒 LOCKED: RGB(${lockedColor.r}, ${lockedColor.g}, ${lockedColor.b}) | HEX: ${rgbToHex(lockedColor.r, lockedColor.g, lockedColor.b)} (Double click on the image to unlock)`;
    }
});

// Helper function to convert RGB to HEX
function rgbToHex(r, g, b) {
    const toHex = (n) => {
        const hex = n.toString(16);
        return hex.length === 1 ? '0' + hex : hex;
    };
    return '#' + toHex(r) + toHex(g) + toHex(b);
}

// Reset color picker when mouse leaves canvas (only if not locked)
canvas.addEventListener("mouseleave", function () {
    if (!colorLocked) {
        colorDisplay.style.backgroundColor = '#fff';
        colorDisplay.style.border = '3px solid #360185';
        colorValue.textContent = 'Hover over image';
    }
});

// Double-click or right-click to unlock
canvas.addEventListener("dblclick", function () {
    colorLocked = false;
    colorDisplay.style.border = '3px solid #360185';
    colorValue.textContent = 'Hover over image';
});