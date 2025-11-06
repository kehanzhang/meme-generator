"use client";

import { useRef, useEffect, useState } from "react";

interface TextBox {
  text: string;
  x: number;
  y: number;
  fontSize: number;
  textColor: string;
  borderColor: string;
}

interface MemeCanvasProps {
  onMemeCreated: (blob: Blob, caption: string) => void;
}

const HANDLE_RADIUS = 8;
const HANDLE_HIT_RADIUS = 12;
const DELETE_BUTTON_RADIUS = 11;
const DELETE_BUTTON_HIT_RADIUS = 14;
const DELETE_BUTTON_PADDING = 18;
const MIN_FONT_SIZE = 12;
const MAX_FONT_SIZE = 200;

const templateImages = [
  '/assets/2-choices.jpeg',
  '/assets/bell-curve.jpeg',
  '/assets/big-brain-wojak.jpeg',
  '/assets/expanding-brain.jpeg',
  '/assets/side-eye.jpeg',
  '/assets/WebP Image 2.jpeg',
  '/assets/WebP Image.jpeg'
];

export default function MemeCanvas({ onMemeCreated }: MemeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [textBoxes, setTextBoxes] = useState<TextBox[]>([]);
  const [selectedTextBoxIndex, setSelectedTextBoxIndex] = useState(-1);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [resizeStart, setResizeStart] = useState<{ pointerDistance: number; fontSize: number } | null>(null);
  const [activeResizeHandle, setActiveResizeHandle] = useState<string | null>(null);
  
  const [textInput, setTextInput] = useState("");
  const [fontSize, setFontSize] = useState(40);
  const [textColor, setTextColor] = useState("#ffffff");
  const [borderColor, setBorderColor] = useState("#000000");
  const [activeTemplate, setActiveTemplate] = useState<string | null>(null);

  const redrawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;
    
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

    textBoxes.forEach((textBox, index) => {
      drawMultilineText(ctx, textBox.text, textBox.x, textBox.y, textBox.fontSize, textBox.textColor, textBox.borderColor);
      
      if (index === selectedTextBoxIndex) {
        drawSelectionOutline(ctx, textBox);
      }
    });
  };

  useEffect(() => {
    redrawCanvas();
  }, [image, textBoxes, selectedTextBoxIndex]);

  const loadImageToCanvas = (imgSrc: string) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      setImage(img);
      
      const canvas = canvasRef.current;
      if (!canvas) return;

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
      
      setTextBoxes([]);
      setSelectedTextBoxIndex(-1);
      setTextInput("");
    };
    img.src = imgSrc;
  };

  const handleTemplateClick = (templatePath: string) => {
    loadImageToCanvas(templatePath);
    setActiveTemplate(templatePath);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setActiveTemplate(null);
        loadImageToCanvas(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const createTextBoxAtPosition = (x: number, y: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const clampedX = Math.max(0, Math.min(canvas.width, x));
    const clampedY = Math.max(0, Math.min(canvas.height, y));

    const newTextBox: TextBox = {
      text: "New Text",
      x: clampedX,
      y: clampedY,
      fontSize: fontSize,
      textColor,
      borderColor,
    };

    setTextBoxes([...textBoxes, newTextBox]);
    setSelectedTextBoxIndex(textBoxes.length);
    setTextInput("New Text");
  };

  const handleAddTextBox = () => {
    const canvas = canvasRef.current;
    if (!image || !canvas) {
      alert("Please upload or select an image before adding text");
      return;
    }
    createTextBoxAtPosition(canvas.width / 2, canvas.height / 2);
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;

    const { x, y } = getCanvasPointerPosition(e);
    
    if (selectedTextBoxIndex >= 0) {
      const selectedBox = textBoxes[selectedTextBoxIndex];
      const geometry = getTextBoxGeometry(selectedBox);

      if (isPointInDeleteButton(x, y, geometry)) {
        deleteTextBox(selectedTextBoxIndex);
        return;
      }

      if (isPointInSelectionRect(x, y, geometry)) {
        return;
      }
    }

    const hitIndex = findTopmostTextBoxAtPosition(x, y);
    if (hitIndex !== -1) {
      selectTextBox(hitIndex);
      return;
    }

    if (selectedTextBoxIndex !== -1) {
      setSelectedTextBoxIndex(-1);
      setTextInput("");
      return;
    }

    createTextBoxAtPosition(x, y);
  };

  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;

    const { x, y } = getCanvasPointerPosition(e);

    if (selectedTextBoxIndex >= 0) {
      const selectedBox = textBoxes[selectedTextBoxIndex];
      const geometry = getTextBoxGeometry(selectedBox);

      const handle = getHandleUnderPointer(x, y, geometry);
      if (handle) {
        setIsResizing(true);
        setActiveResizeHandle(handle);
        const distance = Math.hypot(x - selectedBox.x, y - selectedBox.y) || 1;
        setResizeStart({
          pointerDistance: distance,
          fontSize: selectedBox.fontSize,
        });
        return;
      }

      if (isPointInSelectionRect(x, y, geometry)) {
        setIsDragging(true);
        setDragOffset({ x: x - selectedBox.x, y: y - selectedBox.y });
        return;
      }
    }
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;

    const { x, y } = getCanvasPointerPosition(e);

    if (isDragging && selectedTextBoxIndex >= 0) {
      const updatedBoxes = [...textBoxes];
      updatedBoxes[selectedTextBoxIndex].x = x - dragOffset.x;
      updatedBoxes[selectedTextBoxIndex].y = y - dragOffset.y;
      setTextBoxes(updatedBoxes);
      return;
    }

    if (isResizing && selectedTextBoxIndex >= 0 && resizeStart) {
      const textBox = textBoxes[selectedTextBoxIndex];
      const distance = Math.hypot(x - textBox.x, y - textBox.y) || 1;
      let ratio = distance / resizeStart.pointerDistance;
      if (!isFinite(ratio) || ratio <= 0) ratio = 0.1;
      
      const newSize = Math.max(MIN_FONT_SIZE, Math.min(MAX_FONT_SIZE, resizeStart.fontSize * ratio));
      const updatedBoxes = [...textBoxes];
      updatedBoxes[selectedTextBoxIndex].fontSize = newSize;
      setTextBoxes(updatedBoxes);
      setFontSize(Math.round(newSize));
      return;
    }
  };

  const handleCanvasMouseUp = () => {
    setIsDragging(false);
    setIsResizing(false);
    setActiveResizeHandle(null);
    setResizeStart(null);
  };

  const selectTextBox = (index: number) => {
    setSelectedTextBoxIndex(index);
    const box = textBoxes[index];
    setTextInput(box.text);
    setFontSize(Math.round(box.fontSize));
    setTextColor(box.textColor);
    setBorderColor(box.borderColor);
  };

  const deleteTextBox = (index: number) => {
    const newBoxes = textBoxes.filter((_, i) => i !== index);
    setTextBoxes(newBoxes);
    setSelectedTextBoxIndex(-1);
    setTextInput("");
  };

  const handleTextInputChange = (value: string) => {
    setTextInput(value);
    if (selectedTextBoxIndex >= 0) {
      const updatedBoxes = [...textBoxes];
      updatedBoxes[selectedTextBoxIndex].text = value;
      setTextBoxes(updatedBoxes);
    }
  };

  const handleFontSizeChange = (value: number) => {
    setFontSize(value);
    if (selectedTextBoxIndex >= 0) {
      const updatedBoxes = [...textBoxes];
      updatedBoxes[selectedTextBoxIndex].fontSize = value;
      setTextBoxes(updatedBoxes);
    }
  };

  const handleTextColorChange = (value: string) => {
    setTextColor(value);
    if (selectedTextBoxIndex >= 0) {
      const updatedBoxes = [...textBoxes];
      updatedBoxes[selectedTextBoxIndex].textColor = value;
      setTextBoxes(updatedBoxes);
    }
  };

  const handleBorderColorChange = (value: string) => {
    setBorderColor(value);
    if (selectedTextBoxIndex >= 0) {
      const updatedBoxes = [...textBoxes];
      updatedBoxes[selectedTextBoxIndex].borderColor = value;
      setTextBoxes(updatedBoxes);
    }
  };

  const handleDownload = () => {
    if (!image || textBoxes.length === 0) {
      alert("Please add at least one text box before downloading");
      return;
    }

    const downloadCanvas = document.createElement("canvas");
    const downloadCtx = downloadCanvas.getContext("2d");
    if (!downloadCtx) return;

    downloadCanvas.width = image.width;
    downloadCanvas.height = image.height;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const scaleX = image.width / canvas.width;
    const scaleY = image.height / canvas.height;

    downloadCtx.drawImage(image, 0, 0);

    textBoxes.forEach((textBox) => {
      const scaledFontSize = textBox.fontSize * scaleX;
      const scaledX = textBox.x * scaleX;
      const scaledY = textBox.y * scaleY;

      drawMultilineText(downloadCtx, textBox.text, scaledX, scaledY, scaledFontSize, textBox.textColor, textBox.borderColor);
    });

    downloadCanvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "meme.png";
        a.click();
        URL.revokeObjectURL(url);
      }
    });
  };

  const handlePost = async () => {
    if (!image) {
      alert("Please create a meme first");
      return;
    }

    const downloadCanvas = document.createElement("canvas");
    const downloadCtx = downloadCanvas.getContext("2d");
    if (!downloadCtx) return;

    downloadCanvas.width = image.width;
    downloadCanvas.height = image.height;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const scaleX = image.width / canvas.width;
    const scaleY = image.height / canvas.height;

    downloadCtx.drawImage(image, 0, 0);

    textBoxes.forEach((textBox) => {
      const scaledFontSize = textBox.fontSize * scaleX;
      const scaledX = textBox.x * scaleX;
      const scaledY = textBox.y * scaleY;

      drawMultilineText(downloadCtx, textBox.text, scaledX, scaledY, scaledFontSize, textBox.textColor, textBox.borderColor);
    });

    downloadCanvas.toBlob((blob) => {
      if (blob) {
        const caption = textBoxes.map(tb => tb.text).join(" | ");
        onMemeCreated(blob, caption);
      }
    });
  };

  // Helper functions
  const getCanvasPointerPosition = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const getMultilineTextBounds = (text: string, fontSize: number) => {
    const lines = (text || "").split("\n");
    const lineHeight = fontSize * 1.2;
    const totalHeight = Math.max(lineHeight, lines.length * lineHeight);

    const tempCanvas = document.createElement("canvas");
    const tempCtx = tempCanvas.getContext("2d");
    if (!tempCtx) return { width: fontSize, height: totalHeight };
    
    tempCtx.font = `${fontSize}px Arial`;

    let maxWidth = 0;
    lines.forEach((line) => {
      const metrics = tempCtx.measureText(line === "" ? " " : line);
      maxWidth = Math.max(maxWidth, metrics.width);
    });

    return {
      width: Math.max(maxWidth, fontSize),
      height: totalHeight,
    };
  };

  const getTextBoxGeometry = (textBox: TextBox) => {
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
  };

  const findTopmostTextBoxAtPosition = (x: number, y: number) => {
    for (let i = textBoxes.length - 1; i >= 0; i--) {
      const geometry = getTextBoxGeometry(textBoxes[i]);
      if (isPointInSelectionRect(x, y, geometry)) {
        return i;
      }
    }
    return -1;
  };

  const isPointInSelectionRect = (x: number, y: number, geometry: any) => {
    return (
      x >= geometry.rectX &&
      x <= geometry.rectX + geometry.rectWidth &&
      y >= geometry.rectY &&
      y <= geometry.rectY + geometry.rectHeight
    );
  };

  const isPointInDeleteButton = (x: number, y: number, geometry: any) => {
    const distance = Math.hypot(x - geometry.deleteButton.x, y - geometry.deleteButton.y);
    return distance <= DELETE_BUTTON_HIT_RADIUS;
  };

  const getHandleUnderPointer = (x: number, y: number, geometry: any) => {
    for (const [key, point] of Object.entries(geometry.handles) as [string, {x: number, y: number}][]) {
      const distance = Math.hypot(x - point.x, y - point.y);
      if (distance <= HANDLE_HIT_RADIUS) {
        return key;
      }
    }
    return null;
  };

  const drawMultilineText = (
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    fontSize: number,
    textColor: string,
    borderColor: string
  ) => {
    const lines = (text || "").split("\n");
    const lineHeight = fontSize * 1.2;
    const totalHeight = lines.length * lineHeight;
    const startY = y - totalHeight / 2 + lineHeight / 2;

    ctx.font = `${fontSize}px Arial`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.strokeStyle = borderColor || "#000000";
    ctx.fillStyle = textColor || "#ffffff";
    ctx.lineWidth = Math.max(2, fontSize / 20);
    ctx.lineJoin = "round";
    ctx.miterLimit = 2;

    lines.forEach((line, index) => {
      const lineY = startY + index * lineHeight;
      ctx.strokeText(line, x, lineY);
      ctx.fillText(line, x, lineY);
    });
  };

  const drawSelectionOutline = (ctx: CanvasRenderingContext2D, textBox: TextBox) => {
    const geometry = getTextBoxGeometry(textBox);
    const { rectX, rectY, rectWidth, rectHeight, handles, deleteButton } = geometry;

    ctx.save();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
    ctx.lineWidth = 1;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(rectX, rectY, rectWidth, rectHeight);
    ctx.setLineDash([]);

    Object.values(handles).forEach((handle: any) => {
      ctx.beginPath();
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = 2;
      ctx.arc(handle.x, handle.y, HANDLE_RADIUS, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    ctx.beginPath();
    ctx.fillStyle = "#ef4444";
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 1;
    ctx.arc(deleteButton.x, deleteButton.y, DELETE_BUTTON_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(deleteButton.x - 5, deleteButton.y - 5);
    ctx.lineTo(deleteButton.x + 5, deleteButton.y + 5);
    ctx.moveTo(deleteButton.x + 5, deleteButton.y - 5);
    ctx.lineTo(deleteButton.x - 5, deleteButton.y + 5);
    ctx.stroke();
    ctx.restore();
  };

  return (
    <div className="app-wrapper">
      <aside className="left-sidebar">
        <div className="sidebar-content">
          <section className="templates-section">
            <h2 className="section-title">Templates</h2>
            <div className="templates-grid">
              {templateImages.map((template) => (
                <div
                  key={template}
                  className={`template-item ${activeTemplate === template ? "active" : ""}`}
                  onClick={() => handleTemplateClick(template)}
                >
                  <img src={template} alt={template} className="template-image" />
                </div>
              ))}
            </div>
          </section>

          <section className="upload-area">
            <label htmlFor="image-upload" className="upload-label">
              <svg className="upload-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="17 8 12 3 7 8"></polyline>
                <line x1="12" y1="3" x2="12" y2="15"></line>
              </svg>
              <span className="upload-text">Upload</span>
              <input
                ref={fileInputRef}
                type="file"
                id="image-upload"
                accept="image/*"
                hidden
                onChange={handleFileUpload}
              />
            </label>
          </section>
        </div>
      </aside>

      <main className="canvas-area">
        <div className="canvas-wrapper">
          <canvas
            ref={canvasRef}
            className={`meme-canvas ${image ? "visible" : ""}`}
            onClick={handleCanvasClick}
            onMouseDown={handleCanvasMouseDown}
            onMouseMove={handleCanvasMouseMove}
            onMouseUp={handleCanvasMouseUp}
            onMouseLeave={handleCanvasMouseUp}
          />
          <div className={`canvas-placeholder ${image ? "hidden" : ""}`}>
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
              <circle cx="8.5" cy="8.5" r="1.5"></circle>
              <polyline points="21 15 16 10 5 21"></polyline>
            </svg>
            <p>Select a template or upload an image</p>
          </div>
        </div>
      </main>

      <div className="bottom-bar">
        <div className="bottom-bar-content">
          <div className="utility-group">
            <div className="form-group compact">
              <label htmlFor="text-input" className="form-label">Edit Text</label>
              <textarea
                id="text-input"
                className="form-input form-textarea compact"
                placeholder="Select a text box to edit..."
                rows={1}
                value={textInput}
                onChange={(e) => handleTextInputChange(e.target.value)}
                disabled={selectedTextBoxIndex < 0}
              />
            </div>

            <div className="form-group compact">
              <label htmlFor="font-size" className="form-label">
                Size
                <span className="value-display">{fontSize}</span>
              </label>
              <input
                type="range"
                id="font-size"
                className="slider compact"
                min="20"
                max="100"
                value={fontSize}
                onChange={(e) => handleFontSizeChange(parseInt(e.target.value))}
              />
            </div>

            <div className="color-group compact">
              <div className="form-group compact">
                <label htmlFor="text-color" className="form-label">Text</label>
                <input
                  type="color"
                  id="text-color"
                  value={textColor}
                  onChange={(e) => handleTextColorChange(e.target.value)}
                  className="color-input compact"
                />
              </div>
              <div className="form-group compact">
                <label htmlFor="border-color" className="form-label">Border</label>
                <input
                  type="color"
                  id="border-color"
                  value={borderColor}
                  onChange={(e) => handleBorderColorChange(e.target.value)}
                  className="color-input compact"
                />
              </div>
            </div>

            <button onClick={handleAddTextBox} className="btn btn-primary compact">
              <span>Add Text Box</span>
            </button>
          </div>

          <div className="utility-group">
            <div className="text-boxes-container compact">
              <div className="text-boxes-header">
                <span className="text-boxes-title">Text Boxes</span>
              </div>
              <ul className={`text-boxes-list compact ${textBoxes.length === 0 ? "empty" : ""}`}>
                {textBoxes.map((box, index) => (
                  <li
                    key={index}
                    className={`text-box-item ${index === selectedTextBoxIndex ? "active" : ""}`}
                    onClick={() => selectTextBox(index)}
                  >
                    <span className="text-box-content">{box.text || "New Text"}</span>
                    <button
                      className="btn btn-delete"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteTextBox(index);
                      }}
                    >
                      Delete
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="utility-group">
            <button
              onClick={handleDownload}
              className="btn btn-download compact"
              disabled={!image || textBoxes.length === 0}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="7 10 12 15 17 10"></polyline>
                <line x1="12" y1="15" x2="12" y2="3"></line>
              </svg>
              <span>Download</span>
            </button>
            <button
              onClick={handlePost}
              className="btn btn-primary compact"
              disabled={!image}
            >
              <span>Post to Feed</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

