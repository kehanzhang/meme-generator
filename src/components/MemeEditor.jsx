import { useState, useEffect, useRef } from 'react';
import db from '../instant';
import './MemeEditor.css';

const templateImages = [
  '/assets/2-choices.jpeg',
  '/assets/bell-curve.jpeg',
  '/assets/big-brain-wojak.jpeg',
  '/assets/expanding-brain.jpeg',
  '/assets/side-eye.jpeg',
  '/assets/WebP Image 2.jpeg',
  '/assets/WebP Image.jpeg'
];

function MemeEditor({ user, onPublish }) {
  const canvasRef = useRef(null);
  const [image, setImage] = useState(null);
  const [textBoxes, setTextBoxes] = useState([]);
  const [selectedTextBoxIndex, setSelectedTextBoxIndex] = useState(-1);
  const [title, setTitle] = useState('');
  const [uploading, setUploading] = useState(false);

  // Canvas interaction states
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (image && canvasRef.current) {
      redrawCanvas();
    }
  }, [image, textBoxes, selectedTextBoxIndex]);

  const loadImageToCanvas = (imgSrc) => {
    const img = new Image();
    img.onload = () => {
      const canvas = canvasRef.current;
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
      setImage(img);
      setTextBoxes([]);
      setSelectedTextBoxIndex(-1);
    };
    img.crossOrigin = 'anonymous';
    img.src = imgSrc;
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      loadImageToCanvas(event.target.result);
    };
    reader.readAsDataURL(file);
  };

  const addTextBox = () => {
    if (!image) return;
    const canvas = canvasRef.current;
    const newTextBox = {
      text: 'New Text',
      x: canvas.width / 2,
      y: canvas.height / 2,
      fontSize: 40,
      textColor: '#ffffff',
      borderColor: '#000000',
    };
    setTextBoxes([...textBoxes, newTextBox]);
    setSelectedTextBoxIndex(textBoxes.length);
  };

  const updateSelectedTextBox = (updates) => {
    if (selectedTextBoxIndex < 0) return;
    const updated = [...textBoxes];
    updated[selectedTextBoxIndex] = { ...updated[selectedTextBoxIndex], ...updates };
    setTextBoxes(updated);
  };

  const deleteTextBox = (index) => {
    const updated = textBoxes.filter((_, i) => i !== index);
    setTextBoxes(updated);
    if (selectedTextBoxIndex === index) {
      setSelectedTextBoxIndex(-1);
    } else if (selectedTextBoxIndex > index) {
      setSelectedTextBoxIndex(selectedTextBoxIndex - 1);
    }
  };

  const redrawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

    textBoxes.forEach((textBox, index) => {
      drawText(ctx, textBox);
      if (index === selectedTextBoxIndex) {
        drawSelection(ctx, textBox);
      }
    });
  };

  const drawText = (ctx, textBox) => {
    const lines = textBox.text.split('\n');
    const lineHeight = textBox.fontSize * 1.2;
    const totalHeight = lines.length * lineHeight;
    const startY = textBox.y - totalHeight / 2 + lineHeight / 2;

    ctx.font = `${textBox.fontSize}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = textBox.borderColor;
    ctx.fillStyle = textBox.textColor;
    ctx.lineWidth = Math.max(2, textBox.fontSize / 20);
    ctx.lineJoin = 'round';

    lines.forEach((line, index) => {
      const lineY = startY + index * lineHeight;
      ctx.strokeText(line, textBox.x, lineY);
      ctx.fillText(line, textBox.x, lineY);
    });
  };

  const drawSelection = (ctx, textBox) => {
    const bounds = getTextBounds(textBox);
    const padding = 20;
    const rectX = bounds.x - padding;
    const rectY = bounds.y - padding;
    const rectWidth = bounds.width + padding * 2;
    const rectHeight = bounds.height + padding * 2;

    ctx.strokeStyle = 'rgba(255, 107, 53, 0.8)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(rectX, rectY, rectWidth, rectHeight);
    ctx.setLineDash([]);
  };

  const getTextBounds = (textBox) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.font = `${textBox.fontSize}px Arial`;
    
    const lines = textBox.text.split('\n');
    const lineHeight = textBox.fontSize * 1.2;
    const totalHeight = lines.length * lineHeight;
    
    let maxWidth = 0;
    lines.forEach(line => {
      const metrics = ctx.measureText(line);
      maxWidth = Math.max(maxWidth, metrics.width);
    });

    return {
      x: textBox.x - maxWidth / 2,
      y: textBox.y - totalHeight / 2,
      width: maxWidth,
      height: totalHeight,
    };
  };

  const handleCanvasMouseDown = (e) => {
    if (!image) return;
    const { x, y } = getCanvasPosition(e);
    
    // Check if clicking on existing text box
    for (let i = textBoxes.length - 1; i >= 0; i--) {
      const bounds = getTextBounds(textBoxes[i]);
      const padding = 20;
      if (
        x >= bounds.x - padding &&
        x <= bounds.x + bounds.width + padding &&
        y >= bounds.y - padding &&
        y <= bounds.y + bounds.height + padding
      ) {
        setSelectedTextBoxIndex(i);
        setIsDragging(true);
        setDragOffset({ x: x - textBoxes[i].x, y: y - textBoxes[i].y });
        return;
      }
    }

    setSelectedTextBoxIndex(-1);
  };

  const handleCanvasMouseMove = (e) => {
    if (!isDragging || selectedTextBoxIndex < 0) return;
    const { x, y } = getCanvasPosition(e);
    updateSelectedTextBox({ x: x - dragOffset.x, y: y - dragOffset.y });
  };

  const handleCanvasMouseUp = () => {
    setIsDragging(false);
  };

  const getCanvasPosition = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePublish = async () => {
    if (!image || !title.trim()) {
      alert('Please add a title to your meme');
      return;
    }

    setUploading(true);

    try {
      // Create final canvas without selection overlay
      const finalCanvas = document.createElement('canvas');
      finalCanvas.width = image.width;
      finalCanvas.height = image.height;
      const finalCtx = finalCanvas.getContext('2d');

      const scaleX = image.width / canvasRef.current.width;
      const scaleY = image.height / canvasRef.current.height;

      finalCtx.drawImage(image, 0, 0);

      textBoxes.forEach((textBox) => {
        const scaledTextBox = {
          ...textBox,
          x: textBox.x * scaleX,
          y: textBox.y * scaleY,
          fontSize: textBox.fontSize * scaleX,
        };
        drawText(finalCtx, scaledTextBox);
      });

      // Convert to blob
      const blob = await new Promise(resolve => finalCanvas.toBlob(resolve, 'image/png'));
      
      // Upload to InstantDB Storage
      const filename = `meme-${Date.now()}.png`;
      const { url } = await db.storage.upload(filename, blob);

      // Create meme record in database
      await db.transact([
        db.tx.memes[db.id()].update({
          title: title.trim(),
          imageUrl: url,
          userId: user.id,
          createdAt: Date.now(),
          voteCount: 0,
        })
      ]);

      alert('Meme published successfully!');
      onPublish();
    } catch (err) {
      console.error('Upload error:', err);
      alert('Failed to publish meme: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const selectedTextBox = selectedTextBoxIndex >= 0 ? textBoxes[selectedTextBoxIndex] : null;

  return (
    <div className="meme-editor">
      <div className="editor-sidebar">
        <section className="templates-section">
          <h2 className="section-title">Templates</h2>
          <div className="templates-grid">
            {templateImages.map((src, index) => (
              <div
                key={index}
                className="template-item"
                onClick={() => loadImageToCanvas(src)}
              >
                <img src={src} alt={`Template ${index + 1}`} className="template-image" />
              </div>
            ))}
          </div>
        </section>

        <section className="upload-section">
          <label htmlFor="image-upload" className="upload-label">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="17 8 12 3 7 8"></polyline>
              <line x1="12" y1="3" x2="12" y2="15"></line>
            </svg>
            <span>Upload Image</span>
            <input type="file" id="image-upload" accept="image/*" onChange={handleImageUpload} hidden />
          </label>
        </section>
      </div>

      <div className="editor-main">
        <div className="canvas-container">
          {!image ? (
            <div className="canvas-placeholder">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <circle cx="8.5" cy="8.5" r="1.5"></circle>
                <polyline points="21 15 16 10 5 21"></polyline>
              </svg>
              <p>Select a template or upload an image</p>
            </div>
          ) : (
            <canvas
              ref={canvasRef}
              className="meme-canvas"
              onMouseDown={handleCanvasMouseDown}
              onMouseMove={handleCanvasMouseMove}
              onMouseUp={handleCanvasMouseUp}
              onMouseLeave={handleCanvasMouseUp}
            />
          )}
        </div>
      </div>

      <div className="editor-controls">
        <div className="controls-section">
          <div className="form-group">
            <label>Meme Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Give your meme a title..."
              className="form-input"
            />
          </div>
        </div>

        <div className="controls-section">
          <button onClick={addTextBox} className="btn btn-secondary" disabled={!image}>
            Add Text
          </button>

          {selectedTextBox && (
            <>
              <div className="form-group">
                <label>Text</label>
                <textarea
                  value={selectedTextBox.text}
                  onChange={(e) => updateSelectedTextBox({ text: e.target.value })}
                  className="form-input"
                  rows="2"
                />
              </div>

              <div className="form-group">
                <label>Font Size: {selectedTextBox.fontSize}</label>
                <input
                  type="range"
                  min="20"
                  max="100"
                  value={selectedTextBox.fontSize}
                  onChange={(e) => updateSelectedTextBox({ fontSize: parseInt(e.target.value) })}
                  className="slider"
                />
              </div>

              <div className="color-controls">
                <div className="form-group">
                  <label>Text Color</label>
                  <input
                    type="color"
                    value={selectedTextBox.textColor}
                    onChange={(e) => updateSelectedTextBox({ textColor: e.target.value })}
                    className="color-input"
                  />
                </div>
                <div className="form-group">
                  <label>Border</label>
                  <input
                    type="color"
                    value={selectedTextBox.borderColor}
                    onChange={(e) => updateSelectedTextBox({ borderColor: e.target.value })}
                    className="color-input"
                  />
                </div>
              </div>

              <button 
                onClick={() => deleteTextBox(selectedTextBoxIndex)} 
                className="btn btn-danger"
              >
                Delete Text
              </button>
            </>
          )}
        </div>

        <div className="controls-section">
          <button 
            onClick={handlePublish} 
            className="btn btn-primary btn-large"
            disabled={!image || !title.trim() || uploading}
          >
            {uploading ? 'Publishing...' : 'Publish Meme'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default MemeEditor;

