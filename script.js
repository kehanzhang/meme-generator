// Canvas and context
const canvas = document.getElementById('meme-canvas');
const ctx = canvas.getContext('2d');

// State
let image = null;
let textBoxes = [];
let selectedTextBoxIndex = -1;
let isDragging = false;
let dragOffset = { x: 0, y: 0 };

// DOM elements
const imageUpload = document.getElementById('image-upload');
const textInput = document.getElementById('text-input');
const fontSizeInput = document.getElementById('font-size');
const fontSizeValue = document.getElementById('font-size-value');
const textColorInput = document.getElementById('text-color');
const textColorValue = document.getElementById('text-color-value');
const borderColorInput = document.getElementById('border-color');
const borderColorValue = document.getElementById('border-color-value');
const addTextBtn = document.getElementById('add-text-btn');
const textBoxesList = document.getElementById('text-boxes-list');
const downloadBtn = document.getElementById('download-btn');
const canvasPlaceholder = document.getElementById('canvas-placeholder');
const templatesGrid = document.getElementById('templates-grid');

// Template images list
const templateImages = [
    'assets/2-choices.jpeg',
    'assets/bell-curve.jpeg',
    'assets/big-brain-wojak.jpeg',
    'assets/expanding-brain.jpeg',
    'assets/side-eye.jpeg',
    'assets/WebP Image 2.jpeg',
    'assets/WebP Image.jpeg'
];

// Initialize
fontSizeInput.addEventListener('input', (e) => {
    fontSizeValue.textContent = e.target.value;
    if (selectedTextBoxIndex >= 0) {
        textBoxes[selectedTextBoxIndex].fontSize = parseInt(e.target.value);
        redrawCanvas();
    }
});

textColorInput.addEventListener('input', (e) => {
    const color = e.target.value;
    textColorValue.textContent = color.toUpperCase();
    if (selectedTextBoxIndex >= 0) {
        textBoxes[selectedTextBoxIndex].textColor = color;
        redrawCanvas();
    }
});

borderColorInput.addEventListener('input', (e) => {
    const color = e.target.value;
    borderColorValue.textContent = color.toUpperCase();
    if (selectedTextBoxIndex >= 0) {
        textBoxes[selectedTextBoxIndex].borderColor = color;
        redrawCanvas();
    }
});

// Initialize color value displays
textColorValue.textContent = textColorInput.value.toUpperCase();
borderColorValue.textContent = borderColorInput.value.toUpperCase();

// Function to load image onto canvas
function loadImageToCanvas(imgSrc) {
    const img = new Image();
    img.onload = () => {
        image = img;
        // Set canvas size with max dimensions
        const maxWidth = 800;
        const maxHeight = 600;
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
        }
        if (height > maxHeight) {
            width = (width * maxHeight) / height;
            height = maxHeight;
        }

        canvas.width = width;
        canvas.height = height;
        textBoxes = [];
        selectedTextBoxIndex = -1;
        updateTextBoxesList();
        canvas.classList.add('visible');
        canvasPlaceholder.classList.add('hidden');
        redrawCanvas();
        downloadBtn.disabled = false;
    };
    img.onerror = () => {
        alert('Failed to load image. Please try again.');
    };
    img.src = imgSrc;
}

// Load template images
function loadTemplates() {
    templateImages.forEach((templatePath) => {
        const templateItem = document.createElement('div');
        templateItem.className = 'template-item';
        
        const templateImg = document.createElement('img');
        templateImg.src = templatePath;
        templateImg.alt = templatePath.split('/').pop();
        templateImg.className = 'template-image';
        
        templateItem.appendChild(templateImg);
        
        templateItem.addEventListener('click', () => {
            loadImageToCanvas(templatePath);
            // Update active state
            document.querySelectorAll('.template-item').forEach(item => {
                item.classList.remove('active');
            });
            templateItem.classList.add('active');
        });
        
        templatesGrid.appendChild(templateItem);
    });
}

// Initialize templates
loadTemplates();

// Image upload handler
imageUpload.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            // Remove active state from templates when uploading custom image
            document.querySelectorAll('.template-item').forEach(item => {
                item.classList.remove('active');
            });
            loadImageToCanvas(event.target.result);
        };
        reader.readAsDataURL(file);
    }
});

// Add text box
addTextBtn.addEventListener('click', () => {
    const text = textInput.value.trim();
    if (!text) {
        alert('Please enter some text');
        return;
    }
    if (!image) {
        alert('Please upload an image first');
        return;
    }

    const fontSize = parseInt(fontSizeInput.value);
    const textColor = textColorInput.value;
    const borderColor = borderColorInput.value;
    const textBox = {
        text: text,
        x: canvas.width / 2,
        y: canvas.height / 2,
        fontSize: fontSize,
        textColor: textColor,
        borderColor: borderColor
    };

    textBoxes.push(textBox);
    selectedTextBoxIndex = textBoxes.length - 1;
    textInput.value = '';
    updateTextBoxesList();
    redrawCanvas();
});

// Update text boxes list UI
function updateTextBoxesList() {
    textBoxesList.innerHTML = '';
    if (textBoxes.length === 0) {
        textBoxesList.classList.add('empty');
        return;
    }
    
    textBoxesList.classList.remove('empty');

    textBoxes.forEach((textBox, index) => {
        const li = document.createElement('li');
        li.className = 'text-box-item';
        if (index === selectedTextBoxIndex) {
            li.classList.add('active');
        }

        const content = document.createElement('span');
        content.className = 'text-box-content';
        content.textContent = textBox.text;
        content.title = textBox.text;

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'btn btn-delete';
        deleteBtn.textContent = 'Delete';
        deleteBtn.onclick = (e) => {
            e.stopPropagation();
            textBoxes.splice(index, 1);
            if (selectedTextBoxIndex === index) {
                selectedTextBoxIndex = -1;
            } else if (selectedTextBoxIndex > index) {
                selectedTextBoxIndex--;
            }
            updateTextBoxesList();
            redrawCanvas();
        };

        li.appendChild(content);
        li.appendChild(deleteBtn);
        li.onclick = () => {
            selectedTextBoxIndex = index;
            textInput.value = textBox.text;
            fontSizeInput.value = textBox.fontSize;
            fontSizeValue.textContent = textBox.fontSize;
            const textColor = textBox.textColor || '#ffffff';
            const borderColor = textBox.borderColor || '#000000';
            textColorInput.value = textColor;
            textColorValue.textContent = textColor.toUpperCase();
            borderColorInput.value = borderColor;
            borderColorValue.textContent = borderColor.toUpperCase();
            updateTextBoxesList();
        };

        textBoxesList.appendChild(li);
    });
}

// Text input change handler
textInput.addEventListener('input', (e) => {
    if (selectedTextBoxIndex >= 0) {
        textBoxes[selectedTextBoxIndex].text = e.target.value;
        redrawCanvas();
        updateTextBoxesList();
    }
});

// Canvas mouse events for dragging
canvas.addEventListener('mousedown', (e) => {
    if (!image) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Check if clicking on a text box
    for (let i = textBoxes.length - 1; i >= 0; i--) {
        const textBox = textBoxes[i];
        const bounds = getMultilineTextBounds(textBox.text, textBox.fontSize);
        const textWidth = bounds.width;
        const textHeight = bounds.height;

        // Approximate text bounds
        const textX = textBox.x - textWidth / 2;
        const textY = textBox.y - textHeight / 2;

        if (x >= textX && x <= textX + textWidth &&
            y >= textY && y <= textY + textHeight) {
            selectedTextBoxIndex = i;
            isDragging = true;
            dragOffset.x = x - textBox.x;
            dragOffset.y = y - textBox.y;
            updateTextBoxesList();
            canvas.style.cursor = 'grabbing';
            return;
        }
    }

    // If not clicking on text, deselect
    selectedTextBoxIndex = -1;
    updateTextBoxesList();
});

canvas.addEventListener('mousemove', (e) => {
    if (!image) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (isDragging && selectedTextBoxIndex >= 0) {
        textBoxes[selectedTextBoxIndex].x = x - dragOffset.x;
        textBoxes[selectedTextBoxIndex].y = y - dragOffset.y;
        redrawCanvas();
    } else {
        // Check if hovering over text
        let hovering = false;
        for (let i = textBoxes.length - 1; i >= 0; i--) {
            const textBox = textBoxes[i];
            const bounds = getMultilineTextBounds(textBox.text, textBox.fontSize);
            const textWidth = bounds.width;
            const textHeight = bounds.height;

            const textX = textBox.x - textWidth / 2;
            const textY = textBox.y - textHeight / 2;

            if (x >= textX && x <= textX + textWidth &&
                y >= textY && y <= textY + textHeight) {
                hovering = true;
                break;
            }
        }
        canvas.style.cursor = hovering ? 'grab' : 'crosshair';
    }
});

canvas.addEventListener('mouseup', () => {
    isDragging = false;
    canvas.style.cursor = 'crosshair';
});

canvas.addEventListener('mouseleave', () => {
    isDragging = false;
    canvas.style.cursor = 'crosshair';
});

// Draw multi-line text
function drawMultilineText(ctx, text, x, y, fontSize, textColor, borderColor) {
    const lines = text.split('\n');
    const lineHeight = fontSize * 1.2;
    const totalHeight = lines.length * lineHeight;
    const startY = y - (totalHeight / 2) + (lineHeight / 2);

    ctx.font = `${fontSize}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = borderColor || '#000000';
    ctx.fillStyle = textColor || '#ffffff';
    ctx.lineWidth = Math.max(2, fontSize / 20);
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;

    lines.forEach((line, index) => {
        const lineY = startY + (index * lineHeight);
        ctx.strokeText(line, x, lineY);
        ctx.fillText(line, x, lineY);
    });
}

// Get multi-line text bounds
function getMultilineTextBounds(text, fontSize) {
    const lines = text.split('\n');
    const lineHeight = fontSize * 1.2;
    const totalHeight = lines.length * lineHeight;
    
    // Create a temporary canvas context to measure text width
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');
    tempCtx.font = `${fontSize}px Arial`;
    
    let maxWidth = 0;
    lines.forEach(line => {
        const metrics = tempCtx.measureText(line);
        maxWidth = Math.max(maxWidth, metrics.width);
    });
    
    return {
        width: maxWidth,
        height: totalHeight
    };
}

// Redraw canvas
function redrawCanvas() {
    if (!image) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw image
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

    // Draw all text boxes
    textBoxes.forEach((textBox) => {
        drawMultilineText(
            ctx,
            textBox.text,
            textBox.x,
            textBox.y,
            textBox.fontSize,
            textBox.textColor,
            textBox.borderColor
        );
    });
}

// Download functionality
downloadBtn.addEventListener('click', () => {
    if (!image || textBoxes.length === 0) {
        alert('Please add at least one text box before downloading');
        return;
    }

    // Create a temporary canvas with original image dimensions for better quality
    const downloadCanvas = document.createElement('canvas');
    const downloadCtx = downloadCanvas.getContext('2d');
    
    // Use original image dimensions
    downloadCanvas.width = image.width;
    downloadCanvas.height = image.height;

    // Scale factor
    const scaleX = image.width / canvas.width;
    const scaleY = image.height / canvas.height;

    // Draw image
    downloadCtx.drawImage(image, 0, 0);

    // Draw all text boxes scaled to original image size
    textBoxes.forEach((textBox) => {
        const scaledFontSize = textBox.fontSize * scaleX;
        const scaledX = textBox.x * scaleX;
        const scaledY = textBox.y * scaleY;

        drawMultilineText(
            downloadCtx,
            textBox.text,
            scaledX,
            scaledY,
            scaledFontSize,
            textBox.textColor,
            textBox.borderColor
        );
    });

    // Convert to blob and download
    downloadCanvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'meme.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });
});
