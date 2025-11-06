// Canvas and context
const canvas = document.getElementById('meme-canvas');
const ctx = canvas.getContext('2d');

// State
let image = null;
let textBoxes = [];
let selectedTextBoxIndex = -1;
let isDragging = false;
let dragOffset = { x: 0, y: 0 };
let isResizing = false;
let activeResizeHandle = null;
let resizeStart = null;

// Constants
const HANDLE_RADIUS = 8;
const HANDLE_HIT_RADIUS = 12;
const DELETE_BUTTON_RADIUS = 11;
const DELETE_BUTTON_HIT_RADIUS = 14;
const DELETE_BUTTON_PADDING = 18;
const MIN_FONT_SIZE = 12;
const MAX_FONT_SIZE = 200;

// DOM elements
const imageUpload = document.getElementById('image-upload');
const textInput = document.getElementById('text-input');
const fontSizeInput = document.getElementById('font-size');
const fontSizeValue = document.getElementById('font-size-value');
const textColorInput = document.getElementById('text-color');
const borderColorInput = document.getElementById('border-color');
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

textInput.disabled = true;

// Initialize controls
fontSizeInput.addEventListener('input', (e) => {
    const value = parseInt(e.target.value, 10);
    fontSizeValue.textContent = value;
    if (selectedTextBoxIndex >= 0) {
        textBoxes[selectedTextBoxIndex].fontSize = value;
        redrawCanvas();
    }
});

textColorInput.addEventListener('input', (e) => {
    if (selectedTextBoxIndex >= 0) {
        textBoxes[selectedTextBoxIndex].textColor = e.target.value;
        redrawCanvas();
    }
});

borderColorInput.addEventListener('input', (e) => {
    if (selectedTextBoxIndex >= 0) {
        textBoxes[selectedTextBoxIndex].borderColor = e.target.value;
        redrawCanvas();
    }
});

textInput.addEventListener('input', (e) => {
    if (selectedTextBoxIndex < 0) return;
    textBoxes[selectedTextBoxIndex].text = e.target.value;
    updateTextBoxesList();
    redrawCanvas();
});

addTextBtn.addEventListener('click', () => {
    if (!image) {
        alert('Please upload or select an image before adding text');
        return;
    }
    createTextBoxAtPosition(canvas.width / 2, canvas.height / 2);
});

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
            document.querySelectorAll('.template-item').forEach(item => item.classList.remove('active'));
            templateItem.classList.add('active');
        });

        templatesGrid.appendChild(templateItem);
    });
}

loadTemplates();

// Image upload handler
imageUpload.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        document.querySelectorAll('.template-item').forEach(item => item.classList.remove('active'));
        loadImageToCanvas(event.target.result);
    };
    reader.readAsDataURL(file);
});

// Canvas interactions
canvas.addEventListener('mousedown', handleCanvasMouseDown);
canvas.addEventListener('mousemove', handleCanvasMouseMove);
canvas.addEventListener('mouseup', endCanvasInteraction);
canvas.addEventListener('mouseleave', endCanvasInteraction);
window.addEventListener('mouseup', endCanvasInteraction);

// Function to load image onto canvas
function loadImageToCanvas(imgSrc) {
    const img = new Image();
    img.onload = () => {
        image = img;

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
        canvas.classList.add('visible');
        canvasPlaceholder.classList.add('hidden');

        textBoxes = [];
        selectedTextBoxIndex = -1;
        isDragging = false;
        isResizing = false;
        activeResizeHandle = null;
        resizeStart = null;

        textInput.value = '';
        textInput.disabled = true;
        updateTextBoxesList();
        redrawCanvas();
        downloadBtn.disabled = false;
        canvas.style.cursor = 'crosshair';
    };
    img.onerror = () => {
        alert('Failed to load image. Please try again.');
    };
    img.src = imgSrc;
}

function createTextBoxAtPosition(x, y) {
    const fontSize = parseInt(fontSizeInput.value, 10) || 40;
    const textColor = textColorInput.value || '#ffffff';
    const borderColor = borderColorInput.value || '#000000';

    const clampedX = Math.max(0, Math.min(canvas.width, x));
    const clampedY = Math.max(0, Math.min(canvas.height, y));

    const textBox = {
        text: 'New Text',
        x: clampedX,
        y: clampedY,
        fontSize: fontSize,
        textColor,
        borderColor,
    };

    textBoxes.push(textBox);
    selectTextBox(textBoxes.length - 1);
    if (document.activeElement !== textInput) {
        textInput.focus();
        textInput.select();
    }
}

function selectTextBox(index) {
    if (index < 0 || index >= textBoxes.length) {
        deselectTextBox();
        return;
    }
    selectedTextBoxIndex = index;
    syncControlsWithSelection();
    updateTextBoxesList();
    redrawCanvas();
}

function deselectTextBox() {
    selectedTextBoxIndex = -1;
    textInput.value = '';
    textInput.disabled = true;
    updateTextBoxesList();
    redrawCanvas();
}

function syncControlsWithSelection() {
    if (selectedTextBoxIndex < 0) return;
    const textBox = textBoxes[selectedTextBoxIndex];
    textInput.disabled = false;
    textInput.value = textBox.text;
    fontSizeInput.value = Math.round(textBox.fontSize);
    fontSizeValue.textContent = Math.round(textBox.fontSize);
    textColorInput.value = textBox.textColor || '#ffffff';
    borderColorInput.value = textBox.borderColor || '#000000';
}

function deleteTextBox(index) {
    if (index < 0 || index >= textBoxes.length) return;

    textBoxes.splice(index, 1);

    if (textBoxes.length === 0) {
        selectedTextBoxIndex = -1;
        textInput.value = '';
        textInput.disabled = true;
    } else {
        if (selectedTextBoxIndex === index) {
            selectedTextBoxIndex = Math.min(index, textBoxes.length - 1);
        } else if (selectedTextBoxIndex > index) {
            selectedTextBoxIndex -= 1;
        }
    }

    if (selectedTextBoxIndex >= 0) {
        syncControlsWithSelection();
    }

    updateTextBoxesList();
    redrawCanvas();
}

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
        content.textContent = textBox.text || 'New Text';
        content.title = textBox.text || 'New Text';

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'btn btn-delete';
        deleteBtn.textContent = 'Delete';
        deleteBtn.addEventListener('click', (event) => {
            event.stopPropagation();
            deleteTextBox(index);
        });

        li.appendChild(content);
        li.appendChild(deleteBtn);
        li.addEventListener('click', () => {
            selectTextBox(index);
            if (selectedTextBoxIndex >= 0) {
                textInput.focus();
            }
        });

        textBoxesList.appendChild(li);
    });
}

function handleCanvasMouseDown(event) {
    if (!image) return;

    const { x, y } = getCanvasPointerPosition(event);

    if (selectedTextBoxIndex >= 0) {
        const selectedBox = textBoxes[selectedTextBoxIndex];
        const geometry = getTextBoxGeometry(selectedBox);

        if (isPointInDeleteButton(x, y, geometry)) {
            deleteTextBox(selectedTextBoxIndex);
            return;
        }

        const handle = getHandleUnderPointer(x, y, geometry);
        if (handle) {
            isResizing = true;
            activeResizeHandle = handle;
            const distance = Math.hypot(x - selectedBox.x, y - selectedBox.y) || 1;
            resizeStart = {
                pointerDistance: distance,
                fontSize: selectedBox.fontSize,
            };
            canvas.style.cursor = getHandleCursor(handle);
            return;
        }

        if (isPointInSelectionRect(x, y, geometry)) {
            isDragging = true;
            dragOffset.x = x - selectedBox.x;
            dragOffset.y = y - selectedBox.y;
            canvas.style.cursor = 'grabbing';
            return;
        }
    }

    const hitIndex = findTopmostTextBoxAtPosition(x, y);
    if (hitIndex !== -1) {
        selectTextBox(hitIndex);
        const textBox = textBoxes[hitIndex];
        const geometry = getTextBoxGeometry(textBox);
        if (isPointInSelectionRect(x, y, geometry)) {
            isDragging = true;
            dragOffset.x = x - textBox.x;
            dragOffset.y = y - textBox.y;
            canvas.style.cursor = 'grabbing';
        }
        return;
    }

    if (selectedTextBoxIndex !== -1) {
        deselectTextBox();
        canvas.style.cursor = 'crosshair';
        return;
    }

    createTextBoxAtPosition(x, y);
}

function handleCanvasMouseMove(event) {
    if (!image) return;

    const { x, y } = getCanvasPointerPosition(event);

    if (isDragging && selectedTextBoxIndex >= 0) {
        const textBox = textBoxes[selectedTextBoxIndex];
        textBox.x = x - dragOffset.x;
        textBox.y = y - dragOffset.y;
        clampTextBoxToCanvas(textBox);
        redrawCanvas();
        return;
    }

    if (isResizing && selectedTextBoxIndex >= 0 && resizeStart) {
        const textBox = textBoxes[selectedTextBoxIndex];
        const distance = Math.hypot(x - textBox.x, y - textBox.y) || 1;
        let ratio = distance / resizeStart.pointerDistance;
        if (!isFinite(ratio) || ratio <= 0) {
            ratio = 0.1;
        }
        const newSize = Math.max(MIN_FONT_SIZE, Math.min(MAX_FONT_SIZE, resizeStart.fontSize * ratio));
        textBox.fontSize = newSize;
        fontSizeInput.value = Math.round(newSize);
        fontSizeValue.textContent = Math.round(newSize);
        redrawCanvas();
        return;
    }

    updateCanvasCursor(x, y);
}

function endCanvasInteraction() {
    if (!image) return;
    if (isDragging || isResizing) {
        isDragging = false;
        isResizing = false;
        activeResizeHandle = null;
        resizeStart = null;
    }
    canvas.style.cursor = 'crosshair';
}

function getCanvasPointerPosition(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
        x: (event.clientX - rect.left) * scaleX,
        y: (event.clientY - rect.top) * scaleY,
    };
}

function findTopmostTextBoxAtPosition(x, y) {
    for (let i = textBoxes.length - 1; i >= 0; i--) {
        const geometry = getTextBoxGeometry(textBoxes[i]);
        if (isPointInSelectionRect(x, y, geometry)) {
            return i;
        }
    }
    return -1;
}

function getTextBoxGeometry(textBox) {
    const bounds = getMultilineTextBounds(textBox.text, textBox.fontSize);
    const padding = Math.max(12, textBox.fontSize * 0.35);
    const rectX = textBox.x - bounds.width / 2 - padding;
    const rectY = textBox.y - bounds.height / 2 - padding;
    const rectWidth = bounds.width + padding * 2;
    const rectHeight = bounds.height + padding * 2;

    return {
        bounds,
        padding,
        rectX,
        rectY,
        rectWidth,
        rectHeight,
        handles: {
            nw: { x: rectX, y: rectY },
            ne: { x: rectX + rectWidth, y: rectY },
            sw: { x: rectX, y: rectY + rectHeight },
            se: { x: rectX + rectWidth, y: rectY + rectHeight },
        },
        deleteButton: {
            x: rectX + rectWidth + DELETE_BUTTON_PADDING,
            y: rectY - DELETE_BUTTON_PADDING,
        },
    };
}

function drawSelectionOutline(textBox) {
    const geometry = getTextBoxGeometry(textBox);
    const { rectX, rectY, rectWidth, rectHeight, handles, deleteButton } = geometry;

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(rectX, rectY, rectWidth, rectHeight);
    ctx.setLineDash([]);

    Object.values(handles).forEach((handle) => {
        ctx.beginPath();
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        ctx.arc(handle.x, handle.y, HANDLE_RADIUS, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    });

    ctx.beginPath();
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1;
    ctx.arc(deleteButton.x, deleteButton.y, DELETE_BUTTON_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(deleteButton.x - 5, deleteButton.y - 5);
    ctx.lineTo(deleteButton.x + 5, deleteButton.y + 5);
    ctx.moveTo(deleteButton.x + 5, deleteButton.y - 5);
    ctx.lineTo(deleteButton.x - 5, deleteButton.y + 5);
    ctx.stroke();
    ctx.restore();
}

function getHandleUnderPointer(x, y, geometry) {
    if (!geometry || !geometry.handles) return null;
    for (const [key, point] of Object.entries(geometry.handles)) {
        const distance = Math.hypot(x - point.x, y - point.y);
        if (distance <= HANDLE_HIT_RADIUS) {
            return key;
        }
    }
    return null;
}

function isPointInSelectionRect(x, y, geometry) {
    if (!geometry) return false;
    return (
        x >= geometry.rectX &&
        x <= geometry.rectX + geometry.rectWidth &&
        y >= geometry.rectY &&
        y <= geometry.rectY + geometry.rectHeight
    );
}

function isPointInDeleteButton(x, y, geometry) {
    if (!geometry || !geometry.deleteButton) return false;
    const distance = Math.hypot(x - geometry.deleteButton.x, y - geometry.deleteButton.y);
    return distance <= DELETE_BUTTON_HIT_RADIUS;
}

function getHandleCursor(handle) {
    if (handle === 'nw' || handle === 'se') return 'nwse-resize';
    if (handle === 'ne' || handle === 'sw') return 'nesw-resize';
    return 'pointer';
}

function updateCanvasCursor(x, y) {
    if (selectedTextBoxIndex >= 0) {
        const geometry = getTextBoxGeometry(textBoxes[selectedTextBoxIndex]);
        if (isPointInDeleteButton(x, y, geometry)) {
            canvas.style.cursor = 'pointer';
            return;
        }
        const handle = getHandleUnderPointer(x, y, geometry);
        if (handle) {
            canvas.style.cursor = getHandleCursor(handle);
            return;
        }
        if (isPointInSelectionRect(x, y, geometry)) {
            canvas.style.cursor = 'grab';
            return;
        }
    }

    const hoveringIndex = findTopmostTextBoxAtPosition(x, y);
    canvas.style.cursor = hoveringIndex === -1 ? 'crosshair' : 'grab';
}

function clampTextBoxToCanvas(textBox) {
    textBox.x = Math.max(0, Math.min(canvas.width, textBox.x));
    textBox.y = Math.max(0, Math.min(canvas.height, textBox.y));
}

// Draw multi-line text
function drawMultilineText(ctx, text, x, y, fontSize, textColor, borderColor) {
    const lines = (text || '').split('\n');
    const lineHeight = fontSize * 1.2;
    const totalHeight = lines.length * lineHeight;
    const startY = y - totalHeight / 2 + lineHeight / 2;

    ctx.font = `${fontSize}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = borderColor || '#000000';
    ctx.fillStyle = textColor || '#ffffff';
    ctx.lineWidth = Math.max(2, fontSize / 20);
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;

    lines.forEach((line, index) => {
        const lineY = startY + index * lineHeight;
        ctx.strokeText(line, x, lineY);
        ctx.fillText(line, x, lineY);
    });
}

// Get multi-line text bounds
function getMultilineTextBounds(text, fontSize) {
    const content = text == null ? '' : text;
    const lines = content.split('\n');
    const lineHeight = fontSize * 1.2;
    const totalHeight = Math.max(lineHeight, lines.length * lineHeight);

    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');
    tempCtx.font = `${fontSize}px Arial`;

    let maxWidth = 0;
    lines.forEach(line => {
        const metrics = tempCtx.measureText(line === '' ? ' ' : line);
        maxWidth = Math.max(maxWidth, metrics.width);
    });

    const minimumWidth = fontSize;

    return {
        width: Math.max(maxWidth, minimumWidth),
        height: totalHeight,
    };
}

// Redraw canvas
function redrawCanvas() {
    if (!image) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

    textBoxes.forEach((textBox, index) => {
        drawMultilineText(
            ctx,
            textBox.text,
            textBox.x,
            textBox.y,
            textBox.fontSize,
            textBox.textColor,
            textBox.borderColor
        );

        if (index === selectedTextBoxIndex) {
            drawSelectionOutline(textBox);
        }
    });
}

// Download functionality
downloadBtn.addEventListener('click', () => {
    if (!image || textBoxes.length === 0) {
        alert('Please add at least one text box before downloading');
        return;
    }

    const downloadCanvas = document.createElement('canvas');
    const downloadCtx = downloadCanvas.getContext('2d');

    downloadCanvas.width = image.width;
    downloadCanvas.height = image.height;

    const scaleX = image.width / canvas.width;
    const scaleY = image.height / canvas.height;

    downloadCtx.drawImage(image, 0, 0);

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
